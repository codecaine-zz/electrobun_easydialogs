import type { ElectrobunConfig } from "electrobun";

export default {
	app: {
		name: "electrobun-easydialogs",
		identifier: "easydialogs.electrobun.dev",
		version: "1.0.0",
	},
	scripts: {
		preBuild: "scripts/generate-iconset.ts",
	},
	build: {
		views: {
			mainview: {
				entrypoint: "src/mainview/index.ts",
			},
		},
		copy: {
			"src/mainview/index.html": "views/mainview/index.html",
			"src/mainview/index.css": "views/mainview/index.css",
		},
		mac: {
			bundleCEF: false,
			icons: "AppIcon.iconset",
		},
		linux: {
			bundleCEF: false,
		},
		win: {
			bundleCEF: false,
		},
	},
} satisfies ElectrobunConfig;
