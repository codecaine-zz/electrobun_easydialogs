import ElectrobunEasyDialogs from "./electrobun_easydialogs";
import { resolve } from "path";
export { default } from "./electrobun_easydialogs";
export * from "./electrobun_easydialogs";

// Helper to determine if we are executing as the main entrypoint of the process or worker
const isMain = 
  import.meta.main || 
  (typeof self !== 'undefined' && 
   typeof self.location !== 'undefined' && 
   import.meta.url === self.location.href) ||
  process.env['EASYDIALOGS_DEMO'] === 'true' ||
  process.env['EASYDIALOGS_ACTION'] !== undefined;

if (isMain && !(globalThis as any).__easydialogs_cli_run) {
  (globalThis as any).__easydialogs_cli_run = true;
  const easydialogs = new ElectrobunEasyDialogs();

  const safeExit = (code: number) => {
    process.exit(code);
    // Fallback: Force kill the process if the native FFI event loop keeps it alive
    setTimeout(() => {
      try {
        process.kill(process.pid, 9);
      } catch (e) {}
    }, 100);
  };
  
  const runCLI = async () => {
    const demoFile = process.env['EASYDIALOGS_DEMO_FILE'];
    if (demoFile) {
      console.log(`Running dynamic demo file: ${demoFile}`);
      try {
        const originalCwd = process.env['PWD'] || process.cwd();
        const absolutePath = resolve(originalCwd, demoFile);
        await import(absolutePath);
      } catch (err) {
        console.error(`Failed to execute dynamic demo file '${demoFile}':`, err);
      }
      safeExit(0);
    }

    const action = process.env['EASYDIALOGS_ACTION'];
    
    // If EASYDIALOGS_ACTION is not set, run the standard demo
    if (!action) {
      await runDemo();
      return;
    }

    const title = process.env['EASYDIALOGS_TITLE'];
    const text = process.env['EASYDIALOGS_TEXT'] || "";
    const okLabel = process.env['EASYDIALOGS_OK_LABEL'];
    const cancelLabel = process.env['EASYDIALOGS_CANCEL_LABEL'];
    const timeout = process.env['EASYDIALOGS_TIMEOUT'] ? Number(process.env['EASYDIALOGS_TIMEOUT']) : undefined;
    const separator = process.env['EASYDIALOGS_SEPARATOR'] || "|";
    const icon = process.env['EASYDIALOGS_ICON'];
    const theme = process.env['EASYDIALOGS_THEME'] as 'light' | 'dark' | 'system' | undefined;
    const x = process.env['EASYDIALOGS_X'] ? Number(process.env['EASYDIALOGS_X']) : undefined;
    const y = process.env['EASYDIALOGS_Y'] ? Number(process.env['EASYDIALOGS_Y']) : undefined;
    const center = process.env['EASYDIALOGS_CENTER'] ? process.env['EASYDIALOGS_CENTER'] === 'true' : undefined;
    let colors: Record<string, string> | undefined;
    if (process.env['EASYDIALOGS_COLORS']) {
      try {
        colors = JSON.parse(process.env['EASYDIALOGS_COLORS']);
      } catch (e) {
        console.error("Failed to parse EASYDIALOGS_COLORS JSON. Using empty colors.");
      }
    }

    switch (action.toLowerCase()) {
      case 'info': {
        await easydialogs.info(text, { title, okLabel, timeout, icon, theme, colors, x, y, center });
        safeExit(0);
        break;
      }
      case 'warning': {
        await easydialogs.warning(text, { title, okLabel, timeout, icon, theme, colors, x, y, center });
        safeExit(0);
        break;
      }
      case 'error': {
        await easydialogs.error(text, { title, okLabel, timeout, icon, theme, colors, x, y, center });
        safeExit(0);
        break;
      }
      case 'question': {
        const result = await easydialogs.question(text, { title, okLabel, cancelLabel, timeout, icon, theme, colors, x, y, center });
        safeExit(result ? 0 : 1);
        break;
      }
      case 'entry': {
        const entryText = process.env['EASYDIALOGS_VALUE'] || "";
        const result = await easydialogs.entry(text, { title, okLabel, cancelLabel, entryText, timeout, theme, colors, x, y, center });
        if (result !== null) {
          process.stdout.write(result + "\n");
          safeExit(0);
        } else {
          safeExit(1);
        }
        break;
      }
      case 'password': {
        const username = process.env['EASYDIALOGS_USERNAME'] === 'true';
        const result = await easydialogs.password({ title, okLabel, cancelLabel, username, timeout, theme, colors, x, y, center });
        if (result !== null) {
          if (Array.isArray(result)) {
            process.stdout.write(`${result[0]}${separator}${result[1]}\n`);
          } else {
            process.stdout.write(result + "\n");
          }
          safeExit(0);
        } else {
          safeExit(1);
        }
        break;
      }
      case 'scale': {
        const value = process.env['EASYDIALOGS_VALUE'] ? Number(process.env['EASYDIALOGS_VALUE']) : undefined;
        const minValue = process.env['EASYDIALOGS_MIN'] ? Number(process.env['EASYDIALOGS_MIN']) : undefined;
        const maxValue = process.env['EASYDIALOGS_MAX'] ? Number(process.env['EASYDIALOGS_MAX']) : undefined;
        const result = await easydialogs.scale(text, { title, okLabel, cancelLabel, value, minValue, maxValue, timeout, theme, colors, x, y, center });
        if (result !== null) {
          process.stdout.write(result + "\n");
          safeExit(0);
        } else {
          safeExit(1);
        }
        break;
      }
      case 'calendar': {
        const result = await easydialogs.calendar(text, { title, okLabel, cancelLabel, timeout, theme, colors, x, y, center });
        if (result !== null) {
          process.stdout.write(result + "\n");
          safeExit(0);
        } else {
          safeExit(1);
        }
        break;
      }
      case 'html': {
        const htmlContent = process.env['EASYDIALOGS_HTML'] || text || "";
        const result = await easydialogs.html(htmlContent, { title, okLabel, cancelLabel, timeout, theme, colors, icon, x, y, center });
        safeExit(result ? 0 : 1);
        break;
      }
      case 'forms': {
        let fields = [];
        if (process.env['EASYDIALOGS_FIELDS']) {
          try {
            fields = JSON.parse(process.env['EASYDIALOGS_FIELDS']);
          } catch (e) {
            console.error("Failed to parse EASYDIALOGS_FIELDS JSON. Using empty fields.");
          }
        }
        const result = await easydialogs.forms(fields, { title, text, okLabel, cancelLabel, timeout, theme, colors, x, y, center });
        if (result.button === 'ok' || result.button === 'extra') {
          if (result.values) {
            process.stdout.write(result.values.join(separator) + "\n");
          }
          safeExit(result.button === 'ok' ? 0 : 2);
        } else {
          safeExit(1);
        }
        break;
      }
      default: {
        console.error(`Unknown EASYDIALOGS_ACTION: ${action}`);
        safeExit(1);
        break;
      }
    }
  };

  const runDemo = async () => {
    console.log("Starting Electrobun EasyDialogs Demo...");

    // 1. Info Dialog
    console.log("Showing Info Dialog...");
    await easydialogs.info("Welcome to the modernized Electrobun EasyDialogs environment!", {
      title: "Electrobun EasyDialogs Demo"
    });

    // 2. Question Dialog
    console.log("Asking Question...");
    const wantsToContinue = await easydialogs.question("Would you like to try some inputs?", {
      title: "Continue?"
    });
    console.log("User wants to continue:", wantsToContinue);

    if (!wantsToContinue) {
      console.log("Exiting demo.");
      process.exit(0);
    }

    // 3. Subprocess Spawn Demo
    console.log("Asking if user wants to run subprocess...");
    const runSubprocess = await easydialogs.question(
      "Would you like to run a system diagnostics subprocess ('uname -a') and show its output?",
      {
        title: "Subprocess Spawning Demo"
      }
    );

    if (runSubprocess) {
      console.log("Spawning subprocess: uname -a");
      try {
        const proc = Bun.spawn(["uname", "-a"]);
        const output = await new Response(proc.stdout).text();
        const trimmedOutput = output.trim();
        
        console.log("Subprocess Output:", trimmedOutput);
        
        await easydialogs.info(`System diagnostics output:\n\n${trimmedOutput}`, {
          title: "Subprocess Diagnostics Result"
        });
      } catch (err: any) {
        console.error("Failed to run subprocess:", err);
        await easydialogs.error(`Failed to run subprocess: ${err.message}`, {
          title: "Subprocess Error"
        });
      }
    }

    // 4. Entry Dialog
    console.log("Requesting Text Entry...");
    const name = await easydialogs.entry("Please enter your name:", {
      title: "Name Input",
      entryText: "John Doe"
    });
    console.log("Entered Name:", name);

    // 5. Password Dialog
    console.log("Requesting Password...");
    const credentials = await easydialogs.password({
      title: "Login Credentials",
      username: true
    });
    console.log("Credentials Entered:", credentials);

    // 6. Scale Dialog (Slider)
    console.log("Requesting Slider Scale...");
    const volume = await easydialogs.scale("Select volume level:", {
      title: "Volume Control",
      value: 50,
      minValue: 0,
      maxValue: 100
    });
    console.log("Selected Volume:", volume);

    // 7. Calendar Dialog
    console.log("Requesting Calendar Selection...");
    const selectedDate = await easydialogs.calendar("Choose a project deadline:", {
      title: "Deadline Picker"
    });
    console.log("Selected Date:", selectedDate);

    // 8. Forms Dialog
    console.log("Opening Forms Dialog...");
    const formResult = await easydialogs.forms([
      { type: 'entry', label: 'App Name', required: true },
      { type: 'combo', label: 'Environment', values: ['Development', 'Staging', 'Production'] },
      { type: 'rating', label: 'Overall Experience' },
      { type: 'slider', label: 'System Memory (GB)' },
      { type: 'toggle', label: 'Enable Metrics Reporting' },
      { type: 'color', label: 'Primary Theme Color' }
    ], {
      title: "Comprehensive Configuration Form",
      text: "Please set up your new application settings.",
      extraButton: "Skip"
    });

    console.log("Form Results:");
    console.log("Clicked Button:", formResult.button);
    console.log("Collected Values:", formResult.values);

    console.log("Demo Completed Successfully!");
    process.exit(0);
  };

  runCLI().catch((err) => {
    console.error("CLI/Demo failed:", err);
    process.exit(1);
  });
}
