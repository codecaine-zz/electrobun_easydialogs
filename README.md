# Electrobun EasyDialogs

A modern, high-performance desktop dialog library for **Bun** and **Electrobun** on macOS. Replace outdated system prompts and heavy UI toolkits with polished, animated HTML5 dialogs powered by a native macOS WebView.

<div align="center">
  <img src="screenshots/login_dialog.png" width="400" alt="Login Form Screenshot" />
  <img src="screenshots/server_settings.png" width="400" alt="Server Configuration Screenshot" />
</div>

---

## Table of Contents

- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Usage Guide](#usage-guide)
  - [TypeScript / Bun](#a-typescript--bun-usage)
  - [Shell (zsh)](#b-shell-zsh-usage)
- [Dialog API Reference](#dialog-api-reference)
- [Execution Modes](#execution-modes)
- [Examples](#examples)

---

## Architecture

Electrobun compiles and packages a Bun process alongside a native macOS Cocoa shell container.

| Layer                  | Role                                                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Bun Process (Main)** | Manages dialog lifecycle, collects values, executes subprocesses via `Bun.spawn`, and coordinates RPC transactions |
| **WebView (Renderer)** | Renders modernized HTML5 layouts via protocol resolution (`views://`) using low-overhead IPC                       |

---

## Project Structure

```
electrobun_easydialogs/
├── src/
│   ├── bun/
│   │   ├── index.ts                   # CLI entrypoint & demo runner (re-exports ElectrobunEasyDialogs)
│   │   └── electrobun_easydialogs.ts  # Core ElectrobunEasyDialogs class — the single-file distributable
│   ├── mainview/
│   │   ├── index.html                 # WebView shell
│   │   ├── index.css                  # WebView styles
│   │   ├── index.ts                   # WebView TypeScript entrypoint
│   │   ├── dynamic-dialog.js          # Runtime dialog renderer (compiled)
│   │   └── wrapper-module.js          # UI module (compiled)
│   ├── shared-types.ts                # Shared type definitions
│   └── types.d.ts                     # Ambient declarations
├── icons/                             # Premium Sequoia-style 3D dialog icons
│   ├── success.png
│   ├── warning.png
│   ├── error.png
│   ├── info.png
│   ├── question.png
│   ├── settings.png
│   ├── security.png
│   ├── database.png
│   ├── network.png
│   └── user.png
├── demos/                             # Individual dialog demo scripts
│   ├── calendar_dialog.ts
│   ├── comprehensive_form.ts
│   ├── custom_colors_demo.ts          # Custom color configurations demo
│   ├── entry_dialog.ts
│   ├── error_dialog.ts
│   ├── feedback_form.ts
│   ├── icon_dialog_demo.ts            # Custom and built-in icons demo
│   ├── info_dialog.ts
│   ├── login_form.ts
│   ├── password_dialog.ts
│   ├── profile_form.ts
│   ├── question_dialog.ts
│   ├── scale_dialog.ts
│   ├── secure_html_demo.ts            # Secure HTML dialog and XSS protection demo
│   ├── server_settings_form.ts
│   ├── simple_form.ts
│   ├── theme_toggle_demo.ts           # Light/Dark mode toggle demo
│   └── warning_dialog.ts
├── examples/                          # Integration examples
│   ├── test_vanilla_bun.ts            # Vanilla Bun (outside Electrobun) integration test
│   └── zsh_example.sh                 # Full zsh CLI integration showcase
├── screenshots/                       # Dialog layout screenshots for documentation
│   ├── login_dialog.png
│   └── server_settings.png
├── electrobun_easydialogs             # zsh CLI wrapper script (executable)
├── build.ts                           # Build script (compiles app + assembles dist/)
├── electrobun.config.ts               # Electrobun configuration
├── package.json
├── tsconfig.json
└── bun.lock
```

> **Note:** `build/`, `dist/`, `node_modules/`, and the root-level `electrobun_easydialogs.ts` (a build artifact) are excluded from version control via `.gitignore`.

---

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) ≥ 1.0
- macOS (arm64 or x86_64)

### 1. Install Dependencies

```bash
bun install
```

### 2. Start Development (with file-watcher)

```bash
bun run dev
```

This compiles the Electrobun app bundle into `./build` and starts a live-reload watcher.

### 3. Build for Distribution

```bash
bun run build
```

Outputs:

- `dist/electrobun_easydialogs.ts` — the self-contained, zero-dependency TypeScript module
- `dist/views/mainview/` — compiled WebView assets
- `dist/electrobun-easydialogs-dev.app` — the complete macOS app bundle

---

## Usage Guide

### A. TypeScript / Bun Usage

`src/bun/electrobun_easydialogs.ts` is a **self-contained single file with zero local imports** — copy it directly into any Bun project.

```typescript
import ElectrobunEasyDialogs from "./electrobun_easydialogs"; // copy electrobun_easydialogs.ts into your project

const easydialogs = new ElectrobunEasyDialogs();

// Ask a yes/no question
const runBackup = await easydialogs.question("Run a backup database scan?", {
  title: "Database Utility",
  okLabel: "Run Backup",
  cancelLabel: "Skip",
});

if (runBackup) {
  // Spawn a subprocess via Bun
  const proc = Bun.spawn(["tar", "-czf", "backup.tar.gz", "./src"]);
  const output = await new Response(proc.stdout).text();

  // Show output in an info dialog
  await easydialogs.info(`Backup completed!\n\n${output}`);
}
```

**Run the interactive full demo:**

```bash
bun run demo
```

**Run a specific dialog demo:**

```bash
EASYDIALOGS_DEMO_FILE=demos/calendar_dialog.ts bun run dev
EASYDIALOGS_DEMO_FILE=demos/comprehensive_form.ts bun run dev
EASYDIALOGS_DEMO_FILE=demos/entry_dialog.ts bun run dev
EASYDIALOGS_DEMO_FILE=demos/password_dialog.ts bun run dev
EASYDIALOGS_DEMO_FILE=demos/scale_dialog.ts bun run dev
```

**Run the vanilla Bun integration test:**

```bash
bun run test:vanilla
# or directly:
bun run examples/test_vanilla_bun.ts
```

**Force-test the AppleScript (`osascript`) serverless fallback:**

```bash
EASYDIALOGS_FORCE_OSASCRIPT=true bun run test:vanilla
```

---

### B. Shell (zsh) Usage

`electrobun_easydialogs` in the project root is a native `zsh` CLI wrapper. It reads dialog type and options from flags, delegates to the compiled Electrobun app, and returns output via `stdout` / exit codes.

**Run the full zsh showcase:**

```bash
bun run example:zsh
# or directly:
zsh examples/zsh_example.sh
```

**Manual terminal commands:**

```bash
# Info notification (auto-closes in 5s)
./electrobun_easydialogs --info --title="Build Warning" --text="Compile complete with 2 notices." --timeout=5

# Branching yes/no prompt
./electrobun_easydialogs --question --title="Restart Service?" --text="Apply configuration updates?"
if [ $? -eq 0 ]; then
  echo "Restarting service..."
fi

# Capture text input
USERNAME=$(./electrobun_easydialogs --entry --title="Create Account" --text="Choose a system username:")
echo "Registering: $USERNAME"

# Multi-field form (pipe-separated output)
CONFIG=$(./electrobun_easydialogs --forms --title="Microservice Setup" \
                      --add-entry="Service Name" \
                      --add-password="Admin Token" \
                      --add-combo="Cache Provider" --combo-values="Redis,Memcached,None")
# e.g. output: "my-api|secret_token|Redis"
```

---

## Dialog API Reference

| Dialog Flag  | TypeScript Method                 | Key Options                                                                   |
| ------------ | --------------------------------- | ----------------------------------------------------------------------------- |
| `--info`     | `easydialogs.info(msg, opts)`     | `title`, `okLabel`, `timeout`, `theme`, `colors`, `icon`                      |
| `--warning`  | `easydialogs.warning(msg, opts)`  | `title`, `okLabel`, `timeout`, `theme`, `colors`, `icon`                      |
| `--error`    | `easydialogs.error(msg, opts)`    | `title`, `okLabel`, `timeout`, `theme`, `colors`, `icon`                      |
| `--question` | `easydialogs.question(msg, opts)` | `title`, `okLabel`, `cancelLabel`, `timeout`, `theme`, `colors`, `icon`         |
| `--entry`    | `easydialogs.entry(msg, opts)`    | `title`, `okLabel`, `cancelLabel`, `entryText`, `timeout`, `theme`, `colors`  |
| `--password` | `easydialogs.password(opts)`      | `title`, `okLabel`, `cancelLabel`, `username` (bool), `timeout`, `theme`, `colors` |
| `--scale`    | `easydialogs.scale(msg, opts)`    | `title`, `okLabel`, `cancelLabel`, `value`, `minValue`, `maxValue`, `timeout`, `theme`, `colors` |
| `--calendar` | `easydialogs.calendar(msg, opts)` | `title`, `okLabel`, `cancelLabel`, `timeout`, `theme`, `colors`               |
| `--forms`    | `easydialogs.forms(fields, opts)` | `title`, `text`, `okLabel`, `cancelLabel`, `separator`, `fields`, `theme`, `colors` |
| `--html`     | `easydialogs.html(html, opts)`    | `title`, `okLabel`, `cancelLabel`, `timeout`, `theme`, `colors`, `icon` (Returns boolean) |

### Form Field Types

In addition to all standard HTML5 input types (`text`, `email`, `number`, `date`, `color`, `file`, `checkbox`, `radio`, etc.), the following enhanced types are supported:

| Type        | Description               |
| ----------- | ------------------------- |
| `entry`     | Single-line text input    |
| `password`  | Masked password input     |
| `multiline` | Multi-line textarea       |
| `combo`     | Dropdown/combobox         |
| `list`      | Scrollable list selection |
| `rating`    | Star rating widget        |
| `slider`    | Range slider              |
| `toggle`    | On/off toggle switch      |
| `calendar`  | Date/time picker          |

---

## Built-in Premium Icons

A collection of 10 macOS Sequoia-inspired, glassmorphic 3D icons are included in the [icons](file:///Users/codecaine/electrobun_easydialogs/icons/) folder for custom-branded dialogs:

| Icon File | Recommended Usage |
| --------- | ----------------- |
| [success.png](file:///Users/codecaine/electrobun_easydialogs/icons/success.png) | Task completion, successful saves, operation completed |
| [info.png](file:///Users/codecaine/electrobun_easydialogs/icons/info.png) | Standard notifications, hints, instructions |
| [warning.png](file:///Users/codecaine/electrobun_easydialogs/icons/warning.png) | Warnings, caution alerts, non-blocking errors |
| [error.png](file:///Users/codecaine/electrobun_easydialogs/icons/error.png) | Blocked operations, failures, exception states |
| [question.png](file:///Users/codecaine/electrobun_easydialogs/icons/question.png) | Confirmation dialogues, interactive help prompts |
| [settings.png](file:///Users/codecaine/electrobun_easydialogs/icons/settings.png) | Setup, configuration panels, preferences |
| [security.png](file:///Users/codecaine/electrobun_easydialogs/icons/security.png) | Authentication, permission requests, privacy settings |
| [database.png](file:///Users/codecaine/electrobun_easydialogs/icons/database.png) | Database updates, connection statuses, backups |
| [network.png](file:///Users/codecaine/electrobun_easydialogs/icons/network.png) | Web requests, sync status, network/API configurations |
| [user.png](file:///Users/codecaine/electrobun_easydialogs/icons/user.png) | User logins, profile setup, account registration |

To use any icon:
```typescript
import { join } from 'path';

await easydialogs.info("Configuration loaded!", {
  title: "Settings Utility",
  icon: join(process.cwd(), "icons/settings.png")
});
```

---

## Execution Modes

The library auto-detects its execution context and selects the best strategy:

| Mode                                | Triggered When                                                    | Behavior                                                                          |
| ----------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| **Electrobun Worker**               | Running inside compiled Electrobun app                            | Renders native HTML5 dialogs in a macOS WebView window                            |
| **Vanilla Bun + Helper App**        | Running via `bun run` with helper binary present                  | Spawns the compiled app in the background to present the HTML5 dialog             |
| **Serverless AppleScript Fallback** | No Electrobun binary found, or `EASYDIALOGS_FORCE_OSASCRIPT=true` | Falls back to native `osascript` dialogs — zero TCP ports, zero binaries required |

---

## Custom Styling & Themes

Electrobun EasyDialogs supports light/dark mode configuration and dynamic element color overrides.

### 1. Theme Configuration
Force any dialog to render in Light Mode, Dark Mode, or automatically detect OS theme preferences:

**TypeScript:**
```typescript
await easydialogs.info("Dark Mode Dialog", {
  theme: "dark"
});
```

**CLI:**
```bash
./electrobun_easydialogs --info --text="Force Light Mode" --theme="light"
```

### 2. Custom Colors Customize
Override CSS custom properties dynamically (with safety sanitization) to style dialog buttons, text, and background elements.

**TypeScript:**
```typescript
await easydialogs.info("Custom colored theme", {
  colors: {
    bg: "#2b0f54",       // Background
    surface: "#3d1b6e",  // Surface containers
    text: "#ff7edb",     // Text color
    primary: "#39ff14",  // Primary buttons/selection color
    border: "#ff7edb"    // Border highlights
  }
});
```

**CLI:**
```bash
./electrobun_easydialogs --info --text="Vibrant Accent Notification" --colors='{"primary":"#af52de","bg":"#1c1c1e","text":"#f2f2f7"}'
```

---

## Secure HTML Rendering

Easily display rich formatted HTML in the dialog body. The WebView performs strict recursive DOM sanitization at runtime before rendering to eliminate injection risks (XSS).

**TypeScript:**
```typescript
const wantsToProceed = await easydialogs.html(`
  <h2>System Update Available</h2>
  <p>Please review details below:</p>
  <ul>
    <li>Version: <strong>v2.1.0</strong></li>
    <li>Security updates applied</li>
  </ul>
`, {
  title: "Software Center",
  okLabel: "Install Now",
  cancelLabel: "Postpone"
});
```

**CLI:**
```bash
# Direct inline markup text
./electrobun_easydialogs --html --html-text="<h3>Safe Header</h3><p>Rendered via CLI</p>"

# Render from an HTML file
./electrobun_easydialogs --html --html-file="path/to/page.html"
```

> [!NOTE]
> **Active XSS Protection:** Unallowed tags like `<script>`, `<iframe>`, `<object>`, `<embed>`, or `<style>`, event handlers like `onerror` / `onload`, and javascript-protocol URLs (`href="javascript:..."`) are completely stripped and neutralized.

