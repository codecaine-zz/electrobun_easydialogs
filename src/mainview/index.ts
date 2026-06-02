import { Electroview } from "electrobun/view";
import DynamicDialog from "./dynamic-dialog.js";
import { createWrapper } from "./wrapper-module.js";
import { type EasyDialogsRPCSchema } from "../shared-types";

console.log("Webview loaded:", window.location.href, "Protocol:", window.location.protocol);

const isDialogMode = window.location.protocol === "views:";

// Always define RPC so it doesn't timeout if we misidentify the protocol
const rpc = Electroview.defineRPC<EasyDialogsRPCSchema>({
	handlers: {
		requests: {
			openDialog: async ({ config }) => {
				const theme = config.theme || 'system';
				if (theme === 'light' || theme === 'dark') {
					document.documentElement.setAttribute('data-theme', theme);
				} else {
					const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
					document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
				}

				if (config.colors && typeof config.colors === 'object') {
					for (const [key, val] of Object.entries(config.colors)) {
						const cleanKey = key.replace(/^--/, '').replace(/[^a-zA-Z0-9-]/g, '');
						if (cleanKey && typeof val === 'string') {
							const cleanVal = val.replace(/[;{}]/g, '');
							document.documentElement.style.setProperty('--' + cleanKey, cleanVal);
						}
					}
				}

				document.body.classList.add("mode-dialog");
				const dialog = new DynamicDialog();
				
				// Wait for DOM layout to stabilize, then measure and send resize message
				setTimeout(() => {
					const inner = document.querySelector('.dialog-shell-inner');
					if (inner) {
						const header = inner.querySelector('.dialog-header');
						const body = inner.querySelector('.dialog-body');
						const footer = inner.querySelector('.dialog-footer');
						
						let height = 0;
						if (header && body && footer) {
							const headerHeight = header.getBoundingClientRect().height;
							const bodyHeight = body.scrollHeight;
							const footerHeight = footer.getBoundingClientRect().height;
							
							// Calculate responsive height:
							// - 40px: dialog container padding (1.25rem = 20px top/bottom)
							// - 16px: vertical margin on dialog-body (0.5rem = 8px top/bottom)
							// - 12px: safety buffer for borders, gaps, and browser rounding
							height = Math.ceil(headerHeight + bodyHeight + footerHeight + 40 + 16 + 12);
						} else {
							const rect = inner.getBoundingClientRect();
							height = Math.ceil(rect.height + 40);
						}

						// Enforce the user-specified height as a minimum limit to prevent accidental shrinking
						const finalHeight = Math.max(height, config.height || 0);
						const width = config.width || 540;
						rpc.send['resizeWindow']({ width, height: finalHeight });
					}
				}, 100);

				const result = await dialog.open(config);
				return result;
			}
		},
		messages: {}
	}
});
new Electroview({ rpc });

if (isDialogMode) {
	// Apply dialog layout styling
	document.body.classList.add("mode-dialog");
} else {
	// Load the browser-based RAD simulation tool
	document.addEventListener("DOMContentLoaded", () => {
		createWrapper(document.body);
	});
}
