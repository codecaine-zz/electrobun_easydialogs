import ElectrobunEasyDialogs from '../src/bun/index';
import { join } from 'path';

const easydialogs = new ElectrobunEasyDialogs();

try {
  console.log("=== Dialog Icon Support Demo ===");

  // 1. Info Dialog (Using icons/info.png)
  console.log("Launching custom info dialog...");
  await easydialogs.info("This is an information dialog featuring the custom Sequoia blue info icon.", {
    title: "System Update",
    okLabel: "Acknowledge",
    icon: join(process.cwd(), "icons/info.png")
  });

  // 2. Warning Dialog (Using icons/warning.png)
  console.log("Launching custom warning dialog...");
  await easydialogs.warning("This is a warning dialog featuring the custom Sequoia orange warning icon.", {
    title: "Low Disk Space",
    icon: join(process.cwd(), "icons/warning.png")
  });

  // 3. Error Dialog (Using icons/error.png)
  console.log("Launching custom error dialog...");
  await easydialogs.error("This is an error dialog featuring the custom Sequoia red error icon.", {
    title: "Connection Failed",
    icon: join(process.cwd(), "icons/error.png")
  });

  // 4. Question Dialog (Using icons/question.png)
  console.log("Launching custom question dialog...");
  const wantsDemo = await easydialogs.question("Would you like to see the rest of the premium custom icons?", {
    title: "Continue Demo?",
    icon: join(process.cwd(), "icons/question.png")
  });

  if (wantsDemo) {
    // 5. Database Connection (Using icons/database.png)
    console.log("Launching database dialog...");
    await easydialogs.info(
      "Establishing database connection pool to postgresql://prod-db-server:5432...",
      {
        title: "Database Sync",
        icon: join(process.cwd(), "icons/database.png"),
        okLabel: "Continue"
      }
    );

    // 6. Security Authentication (Using icons/security.png)
    console.log("Launching security dialog...");
    await easydialogs.info(
      "This operation requires administrative authorization and TLS/SSL enforcement.",
      {
        title: "Security Verification",
        icon: join(process.cwd(), "icons/security.png"),
        okLabel: "Authorize"
      }
    );

    // 7. Settings Settings (Using icons/settings.png)
    console.log("Launching settings dialog...");
    await easydialogs.info(
      "Deploying updated configuration profiles to the production environment settings...",
      {
        title: "System Configuration",
        icon: join(process.cwd(), "icons/settings.png"),
        okLabel: "Apply"
      }
    );

    // 8. Success/Complete Dialog (Using icons/success.png)
    console.log("Launching success dialog...");
    await easydialogs.info(
      "Configuration updates applied! All administrative panels are now operational.",
      {
        title: "Deploy Complete",
        icon: join(process.cwd(), "icons/success.png"),
        okLabel: "Looks Great"
      }
    );

    // 9. Custom branded application icon (app_icon.png)
    console.log("Launching custom branded app icon dialog...");
    await easydialogs.info(
      "This is a custom-branded dialog displaying the main Electrobun EasyDialogs application icon!",
      {
        title: "Branded Notification",
        icon: join(process.cwd(), "app_icon.png"),
        okLabel: "Looks Great"
      }
    );

    // 10. No icon override ('none')
    console.log("Launching warning dialog with no icon...");
    await easydialogs.warning(
      "This warning dialog has no icon displayed in the header because 'none' was specified.",
      {
        title: "Clean Notification",
        icon: "none"
      }
    );
  }

  console.log("=== Demo Finished ===");
} catch (err) {
  console.error("Error during icon demo:", err);
}
