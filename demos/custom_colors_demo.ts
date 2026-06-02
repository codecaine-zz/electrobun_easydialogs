import ElectrobunEasyDialogs from '../src/bun/index';
import { join } from 'path';

const easydialogs = new ElectrobunEasyDialogs();

try {
  console.log("=== Custom Colors support Demo ===");

  // 1. Synthwave / Cyberpunk Neon Theme Info Dialog
  console.log("Launching Neon Synthwave dialog...");
  await easydialogs.info(
    "This dialog showcases custom CSS color variables. We have customized the background, surface, text, and primary color elements for a Cyberpunk/Synthwave aesthetic.",
    {
      title: "Neon Synthwave Theme",
      okLabel: "Cool",
      icon: join(process.cwd(), "icons/settings.png"),
      colors: {
        bg: "#2b0f54",
        surface: "#3d1b6e",
        text: "#ff7edb",
        primary: "#39ff14",
        border: "#ff7edb"
      }
    }
  );

  // 2. Dark Slate & Gold Form Dialog
  console.log("Launching Slate & Gold Form dialog...");
  await easydialogs.forms([
    { type: 'entry', label: 'API Endpoint', value: 'https://api.custom.dev' },
    { type: 'password', label: 'Auth Token' },
    { type: 'toggle', label: 'Enable Sandbox Mode', value: true }
  ], {
    title: "Slate & Gold Configuration",
    text: "Review and update settings inside a custom Gold styled workspace.",
    okLabel: "Apply",
    cancelLabel: "Dismiss",
    colors: {
      bg: "#1e222b",
      surface: "#282c34",
      text: "#abb2bf",
      primary: "#e5c07b",
      border: "#4b5263"
    }
  });

  // 3. Crimson Alert Warning Dialog
  console.log("Launching Crimson Alert dialog...");
  await easydialogs.warning(
    "A custom warning dialog themed in deep crimson and bright red highlight colors.",
    {
      title: "Crimson Threat Notification",
      okLabel: "Understood",
      colors: {
        bg: "#3a0c0c",
        surface: "#541414",
        text: "#ffcccc",
        primary: "#ff3b30",
        border: "#9e2a2b"
      }
    }
  );

  console.log("=== Demo Finished ===");
} catch (err) {
  console.error("Error during custom colors demo:", err);
}
