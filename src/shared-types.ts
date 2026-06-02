import { type RPCSchema } from "electrobun";

export type EasyDialogsRPCSchema = {
	bun: RPCSchema<{
		requests: {};
		messages: {
			resizeWindow: {
				width: number;
				height: number;
			};
		};
	}>;
	webview: RPCSchema<{
		requests: {
			openDialog: {
				params: {
					config: any;
				};
				response: {
					action: 'ok' | 'cancel' | 'extra' | 'dismiss';
					values: any;
				};
			};
		};
		messages: {};
	}>;
};
