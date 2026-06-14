// Self-contained Electrobun EasyDialogs file with zero internal imports

// Common options for all dialogs
export interface CommonOptions {
  title?: string;
  width?: number;
  height?: number;
  timeout?: number;
  okLabel?: string;
  cancelLabel?: string;
  extraButton?: string;
  modalHint?: boolean;
  attachParent?: number;
  icon?: 'info' | 'warning' | 'error' | 'danger' | 'question' | 'none' | string;
  theme?: 'light' | 'dark' | 'system';
  colors?: Record<string, string>;
  x?: number;
  y?: number;
  center?: boolean;
}

// Message dialog options
export interface InfoOptions extends CommonOptions {
  noWrap?: boolean;
  noMarkup?: boolean;
  ellipsize?: boolean;
  iconName?: string;
}

export interface WarningOptions extends InfoOptions {}
export interface ErrorOptions extends InfoOptions {}

export interface QuestionOptions extends CommonOptions {
  defaultCancel?: boolean;
  noWrap?: boolean;
  noMarkup?: boolean;
  ellipsize?: boolean;
}

// Input dialog options
export interface EntryOptions extends CommonOptions {
  entryText?: string;
  hideText?: boolean;
}

export interface PasswordOptions extends CommonOptions {
  username?: boolean;
}

export interface ScaleOptions extends CommonOptions {
  value?: number;
  minValue?: number;
  maxValue?: number;
  step?: number;
  printPartial?: boolean;
  hideValue?: boolean;
}

export interface CalendarOptions extends CommonOptions {
  day?: number;
  month?: number;
  year?: number;
  dateFormat?: string;
}

export interface HTMLOptions extends CommonOptions {}

// Forms dialog
export type FormField = 
  // Custom & Zenity Legacy Types
  | { type: 'entry'; label: string; value?: string; required?: boolean }
  | { type: 'password'; label: string; value?: string; required?: boolean }
  | { type: 'multiline'; label: string; value?: string; required?: boolean }
  | { type: 'calendar'; label: string; value?: string; required?: boolean }
  | { type: 'list'; label: string; header?: string; values?: string[]; columnValues?: string[]; required?: boolean }
  | { type: 'combo'; label: string; values?: string[]; value?: string; required?: boolean }
  | { type: 'rating'; label: string; value?: number | string; required?: boolean }
  | { type: 'slider'; label: string; value?: number | string; required?: boolean }
  | { type: 'toggle'; label: string; value?: boolean | string; required?: boolean }
  
  // Standard HTML5 Input Types
  | { type: 'text'; label: string; value?: string; required?: boolean }
  | { type: 'email'; label: string; value?: string; required?: boolean }
  | { type: 'number'; label: string; value?: number | string; required?: boolean }
  | { type: 'search'; label: string; value?: string; required?: boolean }
  | { type: 'tel'; label: string; value?: string; required?: boolean }
  | { type: 'url'; label: string; value?: string; required?: boolean }
  | { type: 'date'; label: string; value?: string; required?: boolean }
  | { type: 'datetime-local'; label: string; value?: string; required?: boolean }
  | { type: 'month'; label: string; value?: string; required?: boolean }
  | { type: 'week'; label: string; value?: string; required?: boolean }
  | { type: 'time'; label: string; value?: string; required?: boolean }
  | { type: 'color'; label: string; value?: string; required?: boolean }
  | { type: 'range'; label: string; value?: number | string; required?: boolean }
  | { type: 'file'; label: string; required?: boolean }
  | { type: 'checkbox'; label: string; value?: boolean | string; required?: boolean }
  | { type: 'radio'; label: string; values?: string[]; value?: string; required?: boolean }
  | { type: 'hidden'; label: string; value?: string; required?: boolean };

export interface FormsOptions extends CommonOptions {
  text?: string;
  separator?: string;
  formsDateFormat?: string;
  showHeader?: boolean;
}

export interface FormsResult {
  button: 'ok' | 'cancel' | 'extra';
  values: string[] | null;
}

// Checks if we are running within the compiled Electrobun worker thread bundle
const isElectrobunWorker = import.meta.url.includes('/Contents/Resources/');

export default class ElectrobunEasyDialogs {
  constructor() {}

  private escapeASString(str: string): string {
    return str.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  }

  private async runOSAScript(script: string): Promise<{ success: boolean; stdout: string; stderr: string }> {
    const proc = Bun.spawn(["osascript", "-e", script], {
      stdout: "pipe",
      stderr: "pipe"
    });
    const stdout = await new Response(proc.stdout).text();
    const stderr = await new Response(proc.stderr).text();
    const exitCode = await proc.exited;
    return {
      success: exitCode === 0,
      stdout: stdout.trim(),
      stderr: stderr.trim()
    };
  }

  private async runOSAScriptFallback(action: string, text: string, options: any = {}): Promise<any> {
    const timeoutPart = options.timeout && options.timeout > 0 ? ` giving up after ${options.timeout}` : "";
    const title = this.escapeASString(options.title || action.toUpperCase());
    
    switch (action.toLowerCase()) {
      case 'info':
      case 'warning':
      case 'error': {
        let iconPart = "";
        const iconVal = options.icon ? String(options.icon).toLowerCase() : "";
        if (iconVal === 'none') {
          iconPart = "";
        } else if (iconVal === 'info') {
          iconPart = "with icon note";
        } else if (iconVal === 'warning') {
          iconPart = "with icon caution";
        } else if (iconVal === 'error' || iconVal === 'danger') {
          iconPart = "with icon stop";
        } else if (options.icon) {
          const resolvedPath = require("path").resolve(process.cwd(), options.icon);
          iconPart = `with icon POSIX file "${this.escapeASString(resolvedPath)}"`;
        } else {
          const defaultIcon = action === 'info' ? 'note' : (action === 'warning' ? 'caution' : 'stop');
          iconPart = `with icon ${defaultIcon}`;
        }
        const okBtn = this.escapeASString(options.okLabel || "OK");
        const script = `display dialog "${this.escapeASString(text)}" with title "${title}" buttons {"${okBtn}"} default button "${okBtn}" ${iconPart}${timeoutPart}`;
        await this.runOSAScript(script);
        return null;
      }
      case 'question': {
        let iconPart = "";
        const iconVal = options.icon ? String(options.icon).toLowerCase() : "";
        if (iconVal === 'none') {
          iconPart = "";
        } else if (iconVal === 'info') {
          iconPart = "with icon note";
        } else if (iconVal === 'warning') {
          iconPart = "with icon caution";
        } else if (iconVal === 'error' || iconVal === 'danger') {
          iconPart = "with icon stop";
        } else if (options.icon) {
          const resolvedPath = require("path").resolve(process.cwd(), options.icon);
          iconPart = `with icon POSIX file "${this.escapeASString(resolvedPath)}"`;
        } else {
          iconPart = "with icon note";
        }
        const okBtn = this.escapeASString(options.okLabel || "Yes");
        const cancelBtn = this.escapeASString(options.cancelLabel || "No");
        const script = `display dialog "${this.escapeASString(text)}" with title "${title}" buttons {"${cancelBtn}", "${okBtn}"} default button "${okBtn}" ${iconPart}${timeoutPart}`;
        const res = await this.runOSAScript(script);
        if (!res.success) return false;
        if (res.stdout.includes("gave up:true")) return false;
        return res.stdout.includes(`button returned:${okBtn}`);
      }
      case 'entry': {
        const okBtn = this.escapeASString(options.okLabel || "OK");
        const cancelBtn = this.escapeASString(options.cancelLabel || "Cancel");
        const defaultVal = this.escapeASString(options.entryText || "");
        const script = `display dialog "${this.escapeASString(text)}" with title "${title}" default answer "${defaultVal}" buttons {"${cancelBtn}", "${okBtn}"} default button "${okBtn}"${timeoutPart}`;
        const res = await this.runOSAScript(script);
        if (!res.success) return null;
        if (res.stdout.includes("gave up:true")) return null;
        const match = res.stdout.match(/text returned:(.*)/);
        return match ? match[1] : null;
      }
      case 'password': {
        const okBtn = this.escapeASString(options.okLabel || "OK");
        const cancelBtn = this.escapeASString(options.cancelLabel || "Cancel");
        if (options.username) {
          // First prompt for Username
          const userScript = `display dialog "Enter Username:" with title "${title}" default answer "" buttons {"${cancelBtn}", "${okBtn}"} default button "${okBtn}"${timeoutPart}`;
          const userRes = await this.runOSAScript(userScript);
          if (!userRes.success || userRes.stdout.includes("gave up:true")) return null;
          const userMatch = userRes.stdout.match(/text returned:(.*)/);
          if (!userMatch) return null;
          const username = userMatch[1];

          // Then prompt for Password
          const passScript = `display dialog "Enter Password for ${this.escapeASString(username)}:" with title "${title}" default answer "" with hidden answer buttons {"${cancelBtn}", "${okBtn}"} default button "${okBtn}"${timeoutPart}`;
          const passRes = await this.runOSAScript(passScript);
          if (!passRes.success || passRes.stdout.includes("gave up:true")) return null;
          const passMatch = passRes.stdout.match(/text returned:(.*)/);
          if (!passMatch) return null;
          return [username, passMatch[1]];
        } else {
          const passScript = `display dialog "Enter Password:" with title "${title}" default answer "" with hidden answer buttons {"${cancelBtn}", "${okBtn}"} default button "${okBtn}"${timeoutPart}`;
          const passRes = await this.runOSAScript(passScript);
          if (!passRes.success || passRes.stdout.includes("gave up:true")) return null;
          const passMatch = passRes.stdout.match(/text returned:(.*)/);
          return passMatch ? passMatch[1] : null;
        }
      }
      case 'scale': {
        const safeText = `${text} (Min: ${options.minValue ?? 0}, Max: ${options.maxValue ?? 100})`;
        const okBtn = this.escapeASString(options.okLabel || "OK");
        const cancelBtn = this.escapeASString(options.cancelLabel || "Cancel");
        const defaultVal = options.value !== undefined ? String(options.value) : "";
        const script = `display dialog "${this.escapeASString(safeText)}" with title "${title}" default answer "${defaultVal}" buttons {"${cancelBtn}", "${okBtn}"} default button "${okBtn}"${timeoutPart}`;
        const res = await this.runOSAScript(script);
        if (!res.success || res.stdout.includes("gave up:true")) return null;
        const match = res.stdout.match(/text returned:(.*)/);
        if (!match) return null;
        const val = Number(match[1].trim());
        return isNaN(val) ? (options.value ?? null) : val;
      }
      case 'calendar': {
        const safeText = `${text} (YYYY-MM-DD)`;
        const okBtn = this.escapeASString(options.okLabel || "OK");
        const cancelBtn = this.escapeASString(options.cancelLabel || "Cancel");
        const today = new Date().toISOString().split('T')[0];
        const script = `display dialog "${this.escapeASString(safeText)}" with title "${title}" default answer "${today}" buttons {"${cancelBtn}", "${okBtn}"} default button "${okBtn}"${timeoutPart}`;
        const res = await this.runOSAScript(script);
        if (!res.success || res.stdout.includes("gave up:true")) return null;
        const match = res.stdout.match(/text returned:(.*)/);
        return match ? match[1].trim() : null;
      }
      case 'forms': {
        const fields = options.formFields || [];
        const results: string[] = [];
        const okBtn = this.escapeASString(options.okLabel || "Submit");
        const cancelBtn = this.escapeASString(options.cancelLabel || "Cancel");

        for (const field of fields) {
          const isPassword = field.type === 'password';
          const hiddenArg = isPassword ? "with hidden answer" : "";
          const defaultText = field.value !== undefined ? String(field.value) : "";
          
          let promptScript = "";
          if (field.type === 'dropdown' || field.type === 'list' || field.type === 'combo' || field.type === 'radio') {
            const vals = field.options || [];
            const optionsStr = vals.map((v: string) => `"${this.escapeASString(v)}"`).join(", ");
            promptScript = `choose from list {${optionsStr}} with title "${title}" with prompt "Select ${this.escapeASString(field.label)}:" default items {} OK button name "${okBtn}" cancel button name "${cancelBtn}"`;
            const res = await this.runOSAScript(promptScript);
            if (!res.success || res.stdout === "false" || res.stdout.includes("gave up:true")) {
              return { button: 'cancel', values: null };
            }
            results.push(res.stdout);
          } else {
            promptScript = `display dialog "${this.escapeASString(field.label)}:" with title "${title}" default answer "${this.escapeASString(defaultText)}" ${hiddenArg} buttons {"${cancelBtn}", "${okBtn}"} default button "${okBtn}"${timeoutPart}`;
            const res = await this.runOSAScript(promptScript);
            if (!res.success || res.stdout.includes("gave up:true")) {
              return { button: 'cancel', values: null };
            }
            const match = res.stdout.match(/text returned:(.*)/);
            results.push(match ? match[1] : "");
          }
        }
        return {
          button: 'ok',
          values: results
        };
      }
      default:
        throw new Error(`Unsupported fallback action: ${action}`);
    }
  }

  private getFallbackLauncher(): string {
    if (process.env['EASYDIALOGS_FORCE_OSASCRIPT'] === 'true') {
      return "";
    }

    const path = require("path");
    const fs = require("fs");

    // Search common package and project root layouts so the helper app can be found
    // from either the source tree or a built/dist copy imported into another project.
    const searchRoots = [
      __dirname,
      path.resolve(__dirname, ".."),
      path.resolve(__dirname, "..", ".."),
      path.resolve(__dirname, "..", "..", ".."),
      process.cwd(),
    ];

    const launcherRelativePaths = [
      "build/dev-macos-arm64/electrobun-easydialogs-dev.app/Contents/MacOS/launcher",
      "electrobun-easydialogs-dev.app/Contents/MacOS/launcher",
    ];

    for (const root of searchRoots) {
      for (const relPath of launcherRelativePaths) {
        const candidate = path.resolve(root, relPath);
        if (fs.existsSync(candidate)) {
          return candidate;
        }
      }
    }

    const possiblePaths = [
      path.resolve(__dirname, "electrobun_easydialogs"),
      path.resolve(__dirname, "..", "electrobun_easydialogs"),
      path.resolve(__dirname, "..", "..", "electrobun_easydialogs"),
      path.resolve(process.cwd(), "electrobun_easydialogs"),
      path.resolve(process.cwd(), "node_modules/electrobun-easydialogs/electrobun_easydialogs"),
    ];

    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        return p;
      }
    }

    // Return empty string to trigger osascript fallback instead of throwing error
    return "";
  }

  private async runCLIResult(action: string, text: string, options: any = {}): Promise<any> {
    const env: any = {
      ...process.env,
      EASYDIALOGS_ACTION: action,
      EASYDIALOGS_TITLE: options.title || "",
      EASYDIALOGS_TEXT: text,
      EASYDIALOGS_HTML: action === 'html' ? text : "",
      EASYDIALOGS_OK_LABEL: options.okLabel || "",
      EASYDIALOGS_CANCEL_LABEL: options.cancelLabel || "",
      EASYDIALOGS_TIMEOUT: options.timeout ? String(options.timeout) : "",
      EASYDIALOGS_VALUE: options.value !== undefined ? String(options.value) : (options.entryText !== undefined ? String(options.entryText) : ""),
      EASYDIALOGS_MIN: options.minValue !== undefined ? String(options.minValue) : "",
      EASYDIALOGS_MAX: options.maxValue !== undefined ? String(options.maxValue) : "",
      EASYDIALOGS_USERNAME: options.username ? "true" : "false",
      EASYDIALOGS_ICON: options.icon || "",
      EASYDIALOGS_THEME: options.theme || "",
      EASYDIALOGS_COLORS: options.colors ? JSON.stringify(options.colors) : "",
      EASYDIALOGS_X: options.x !== undefined ? String(options.x) : "",
      EASYDIALOGS_Y: options.y !== undefined ? String(options.y) : "",
      EASYDIALOGS_CENTER: options.center !== undefined ? String(options.center) : ""
    };

    if (action === 'forms') {
      env.EASYDIALOGS_FIELDS = JSON.stringify(options.formFields || []);
    }

    const scriptPath = this.getFallbackLauncher();
    if (!scriptPath) {
      if (process.platform === 'darwin') {
        return await this.runOSAScriptFallback(action, text, options);
      }
      throw new Error("Electrobun EasyDialogs CLI script 'electrobun_easydialogs' or launcher binary not found.");
    }
    
    const proc = Bun.spawn([scriptPath], {
      env,
      stdout: "pipe",
      stderr: "inherit"
    });

    let timeoutId: any = null;
    if (options.timeout && options.timeout > 0) {
      timeoutId = setTimeout(() => {
        try {
          proc.kill(9);
        } catch (e) {}
      }, options.timeout * 1000);
    }

    const output = await new Response(proc.stdout).text();
    const status = await proc.exited;
    if (timeoutId) clearTimeout(timeoutId);

    if (action === 'question') {
      return status === 0;
    }

    if (status !== 0 && status !== 2) {
      return null;
    }

    // Filter out internal Electrobun launcher and server logs from stdout
    const lines = output.split("\n").filter(line => {
      const trimmedLine = line.trim();
      return trimmedLine && 
             !trimmedLine.startsWith("Launcher starting") &&
             !trimmedLine.startsWith("Current directory") &&
             !trimmedLine.startsWith("Spawning:") &&
             !trimmedLine.startsWith("Dev build detected") &&
             !trimmedLine.startsWith("Child process spawned") &&
             !trimmedLine.startsWith("[LAUNCHER]") &&
             !trimmedLine.startsWith("Server started at") &&
             !trimmedLine.startsWith("Starting Electrobun") &&
             !trimmedLine.startsWith("Port ");
    });

    const trimmed = lines.join("\n").trim();
    if (action === 'entry' || action === 'calendar' || action === 'scale') {
      return trimmed;
    }

    if (action === 'password') {
      if (options.username) {
        const separator = "|";
        const parts = trimmed.split(separator);
        return [parts[0] || "", parts.slice(1).join(separator)];
      }
      return trimmed;
    }

    if (action === 'forms') {
      const separator = "|";
      const values = trimmed ? trimmed.split(separator) : [];
      return {
        button: status === 0 ? 'ok' : 'extra',
        values: values
      };
    }

    return null;
  }

  private getIconBase64(iconPath: string): string {
    const fs = require("fs");
    const path = require("path");
    try {
      const resolved = path.resolve(process.cwd(), iconPath);
      if (fs.existsSync(resolved)) {
        const ext = path.extname(resolved).toLowerCase().replace('.', '');
        const mime = ext === 'svg' ? 'image/svg+xml' : `image/${ext || 'png'}`;
        const buffer = fs.readFileSync(resolved);
        return `data:${mime};base64,${buffer.toString('base64')}`;
      }
    } catch (e) {}
    return iconPath;
  }

  private async openDialogWindow(config: any): Promise<any> {
    if (config.icon && !['info', 'warning', 'error', 'danger', 'question', 'none'].includes(config.icon.toLowerCase())) {
      config.icon = this.getIconBase64(config.icon);
    }
    // Dynamically import Electrobun only inside worker thread to avoid side effects in vanilla Bun scripts
    const { BrowserWindow, BrowserView, Screen } = await import("electrobun/bun");
    
    return new Promise((resolve) => {
      let win: any;

      const dialogRPC = BrowserView.defineRPC<any>({
        maxRequestTime: 86400000, // 24 hours to let user interact with the dialog
        handlers: {
          requests: {},
          messages: {
            resizeWindow: ({ width, height }) => {
              if (win) {
                // Compensation for macOS native titlebar height (~28px)
                const titleBarHeight = 28;
                // Ensure we don't resize larger than screen bounds (reasonable limit)
                const safeHeight = Math.min(height + titleBarHeight, 900);
                const safeWidth = Math.min(width, 1200);
                win.setSize(safeWidth, safeHeight);
              }
            }
          }
        }
      });

      const width = config.width || 540;
      const titleBarHeight = 28;
      const height = (config.height || 420) + titleBarHeight;

      let posX = config.x;
      let posY = config.y;
      const shouldCenter = config.center ?? (posX === undefined && posY === undefined);

      if (shouldCenter) {
        try {
          const display = Screen.getPrimaryDisplay();
          if (display && display.workArea) {
            posX = Math.floor(display.workArea.x + (display.workArea.width - width) / 2);
            posY = Math.floor(display.workArea.y + (display.workArea.height - height) / 2);
          }
        } catch (e) {
          console.error("Electrobun EasyDialogs: Failed to get primary display for centering", e);
        }
      }

      if (posX === undefined) posX = 200;
      if (posY === undefined) posY = 200;

      win = new BrowserWindow({
        title: config.title || "Dialog",
        url: "views://mainview/index.html",
        frame: {
          width: width,
          height: height,
          x: posX,
          y: posY
        },
        rpc: dialogRPC,
      });

      let timeoutId: any = null;
      if (config.timeout && config.timeout > 0) {
        timeoutId = setTimeout(() => {
          win.close();
          resolve({ action: 'dismiss', values: null });
        }, config.timeout * 1000);
      }

      win.webview.on("dom-ready", async () => {
        setTimeout(async () => {
          try {
            if (!win.webview.rpc) {
              throw new Error("Webview RPC not initialized");
            }
            const result = await win.webview.rpc.request['openDialog']({ config });
            if (timeoutId) clearTimeout(timeoutId);
            resolve(result);
          } catch (err) {
            console.error("Electrobun EasyDialogs RPC Error:", err);
            resolve({ action: 'dismiss', values: null });
          } finally {
            win.close();
          }
        }, 500);
      });
    });
  }

  // Info Dialog
  async info(message: string, options: InfoOptions = {}): Promise<void> {
    if (!isElectrobunWorker) {
      await this.runCLIResult('info', message, options);
      return;
    }
    await this.openDialogWindow({
      ...options,
      title: options.title || "Information",
      text: message,
      formFields: [],
      okLabel: options.okLabel || "OK",
      width: options.width || 460,
      height: options.height || 220,
      icon: options.icon || 'info'
    });
  }

  // Warning Dialog
  async warning(message: string, options: WarningOptions = {}): Promise<void> {
    if (!isElectrobunWorker) {
      await this.runCLIResult('warning', message, options);
      return;
    }
    await this.openDialogWindow({
      ...options,
      title: options.title || "Warning",
      text: message,
      formFields: [],
      okLabel: options.okLabel || "OK",
      width: options.width || 460,
      height: options.height || 220,
      icon: options.icon || 'warning'
    });
  }

  // Error Dialog
  async error(message: string, options: ErrorOptions = {}): Promise<void> {
    if (!isElectrobunWorker) {
      await this.runCLIResult('error', message, options);
      return;
    }
    await this.openDialogWindow({
      ...options,
      title: options.title || "Error",
      text: message,
      formFields: [],
      okLabel: options.okLabel || "OK",
      width: options.width || 460,
      height: options.height || 220,
      icon: options.icon || 'error'
    });
  }

  // Question Dialog
  async question(message: string, options: QuestionOptions = {}): Promise<boolean> {
    if (!isElectrobunWorker) {
      return await this.runCLIResult('question', message, options);
    }
    const result = await this.openDialogWindow({
      ...options,
      title: options.title || "Question",
      text: message,
      formFields: [],
      okLabel: options.okLabel || "Yes",
      cancelLabel: options.cancelLabel || "No",
      width: options.width || 460,
      height: options.height || 220,
      icon: options.icon || 'question'
    });
    return result.action === 'ok';
  }

  // Entry Dialog
  async entry(message: string, options: EntryOptions = {}): Promise<string | null> {
    if (!isElectrobunWorker) {
      return await this.runCLIResult('entry', message, options);
    }
    const result = await this.openDialogWindow({
      ...options,
      title: options.title || "Input",
      text: message,
      formFields: [
        {
          type: 'entry',
          id: 'value',
          label: options.entryText || "",
          required: true
        }
      ],
      okLabel: options.okLabel || "OK",
      cancelLabel: options.cancelLabel || "Cancel",
      width: options.width || 460,
      height: options.height || 240
    });
    return result.action === 'ok' ? result.values.value : null;
  }

  // Password Dialog
  async password(options: PasswordOptions = {}): Promise<[string, string] | string | null> {
    if (!isElectrobunWorker) {
      return await this.runCLIResult('password', "", options);
    }
    const fields = [];
    if (options.username) {
      fields.push({ type: 'entry', id: 'username', label: 'Username', required: true });
    }
    fields.push({ type: 'password', id: 'password', label: 'Password', required: true });

    const result = await this.openDialogWindow({
      ...options,
      title: options.title || "Password",
      text: "Enter authentication details.",
      formFields: fields,
      okLabel: options.okLabel || "OK",
      cancelLabel: options.cancelLabel || "Cancel",
      width: options.width || 460,
      height: options.height || (options.username ? 320 : 250)
    });

    if (result.action !== 'ok') return null;
    if (options.username) {
      return [result.values.username, result.values.password];
    }
    return result.values.password;
  }

  // Scale Dialog (Slider)
  async scale(message: string, options: ScaleOptions = {}): Promise<number | null> {
    if (!isElectrobunWorker) {
      const res = await this.runCLIResult('scale', message, options);
      return res !== null ? Number(res) : null;
    }
    const result = await this.openDialogWindow({
      ...options,
      title: options.title || "Scale",
      text: message,
      formFields: [
        {
          type: 'slider',
          id: 'value',
          label: '',
          required: false
        }
      ],
      okLabel: options.okLabel || "OK",
      cancelLabel: options.cancelLabel || "Cancel",
      width: options.width || 460,
      height: options.height || 240
    });
    return result.action === 'ok' ? Number(result.values.value) : null;
  }

  // Calendar Dialog
  async calendar(message: string, options: CalendarOptions = {}): Promise<string | null> {
    if (!isElectrobunWorker) {
      return await this.runCLIResult('calendar', message, options);
    }
    const result = await this.openDialogWindow({
      ...options,
      title: options.title || "Calendar",
      text: message,
      formFields: [
        {
          type: 'datetime-local',
          id: 'value',
          label: '',
          required: true
        }
      ],
      okLabel: options.okLabel || "OK",
      cancelLabel: options.cancelLabel || "Cancel",
      width: options.width || 460,
      height: options.height || 260
    });
    return result.action === 'ok' ? result.values.value : null;
  }

  // HTML Dialog
  async html(htmlContent: string, options: HTMLOptions = {}): Promise<boolean> {
    if (!isElectrobunWorker) {
      return await this.runCLIResult('html', htmlContent, options);
    }
    const result = await this.openDialogWindow({
      ...options,
      title: options.title || "HTML Dialog",
      htmlContent: htmlContent,
      formFields: [],
      okLabel: options.okLabel || "OK",
      cancelLabel: options.cancelLabel || "Cancel",
      width: options.width || 600,
      height: options.height || 400
    });
    return result.action === 'ok';
  }

  // Forms Dialog
  async forms(fields: FormField[], options: FormsOptions = {}): Promise<FormsResult> {
    const formFields = fields.map((field) => {
      let type: any = field.type;
      if (type === 'combo') type = 'dropdown';
      if (type === 'calendar') type = 'datetime-local';
      
      // Sanitize label → id: keep only alphanumeric + underscore, then reject
      // prototype-polluting key names to prevent object prototype access via bracket notation.
      const DISALLOWED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
      const rawId = field.label.toLowerCase().replace(/[^a-z0-9]/g, '_');
      const id = DISALLOWED_KEYS.has(rawId) ? `_field_${rawId}` : rawId;
      
      return {
        type: type,
        id: id,
        label: field.label,
        options: (field as any).values || (field as any).options || [],
        required: field.required || false
      };
    });

    if (!isElectrobunWorker) {
      return await this.runCLIResult('forms', options.text || "", {
        ...options,
        formFields: formFields
      });
    }

    const result = await this.openDialogWindow({
      ...options,
      title: options.title || "Form",
      text: options.text || "",
      formFields: formFields,
      okLabel: options.okLabel || "Submit",
      cancelLabel: options.cancelLabel || "Cancel",
      extraLabel: options.extraButton || "",
      width: options.width || 560,
      height: options.height || (formFields.length * 80 + 170)
    });

    let valuesArray: string[] | null = null;
    if (result.action === 'ok' || result.action === 'extra') {
      // Use Object.hasOwn() to guard bracket-notation access so that prototype-chain
      // properties (__proto__, constructor, prototype) cannot be read even if f.id
      // somehow bypasses the denylist above (CWE-94 / prototype-pollution mitigation).
      valuesArray = formFields.map((f) =>
        Object.hasOwn(result.values as object, f.id)
          ? String((result.values as Record<string, unknown>)[f.id] ?? "")
          : ""
      );
    }

    return {
      button: result.action === 'ok' ? 'ok' : (result.action === 'extra' ? 'extra' : 'cancel'),
      values: valuesArray
    };
  }
}
