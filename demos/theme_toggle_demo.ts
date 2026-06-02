import ElectrobunEasyDialogs from '../src/bun/index';
import { join } from 'path';

const easydialogs = new ElectrobunEasyDialogs();

try {
  console.log("=== Theme Toggle support Demo ===");

  // 1. Explicit Light Mode Dialog
  console.log("Launching light mode dialog...");
  await easydialogs.info(
    "This dialog is explicitly forced to render in Light Mode, overriding any OS theme preferences.",
    {
      title: "Light Theme Notification",
      okLabel: "Acknowledge",
      theme: "light",
      icon: join(process.cwd(), "icons/settings.png"),
      timeout: 2
    }
  );

  // 2. Explicit Dark Mode Dialog
  console.log("Launching dark mode dialog...");
  await easydialogs.info(
    "This dialog is explicitly forced to render in Dark Mode, overriding any OS theme preferences.",
    {
      title: "Dark Theme Notification",
      okLabel: "Acknowledge",
      theme: "dark",
      icon: join(process.cwd(), "icons/security.png"),
      timeout: 2
    }
  );

  // 3. System Preferences (Auto-detect) Dialog
  console.log("Launching system preferences dialog...");
  await easydialogs.info(
    "This dialog dynamically matches your current system light or dark preferences (Auto-detect).",
    {
      title: "System Theme Detection",
      okLabel: "Finish Demo",
      theme: "system",
      icon: join(process.cwd(), "icons/success.png"),
      timeout: 2
    }
  );

  console.log("=== Demo Finished ===");
} catch (err) {
  console.error("Error during theme toggle demo:", err);
}
