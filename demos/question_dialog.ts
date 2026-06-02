import ElectrobunEasyDialogs from '../src/bun/index';

const easydialogs = new ElectrobunEasyDialogs();

try {
  const wantsUpdates = await easydialogs.question("Would you like to search for and download updates now?", {
    title: "Software Updates",
    okLabel: "Yes, Update",
    cancelLabel: "Skip"
  });

  console.log("User wants updates:", wantsUpdates);
  if (wantsUpdates) {
    await easydialogs.info("Checking for updates in the background...");
  }
} catch (err) {
  console.error("Error:", err);
}

