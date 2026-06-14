import ElectrobunEasyDialogs from '../src/bun/index';

const easydialogs = new ElectrobunEasyDialogs();

try {
  console.log("1. Showing dialog with default centering...");
  await easydialogs.info("This dialog is centered on the screen by default.", {
    title: "Centering (Default)",
    okLabel: "Next: Custom Position"
  });

  console.log("2. Showing dialog at top-left corner (x: 100, y: 100)...");
  await easydialogs.info("This dialog is positioned at x: 100, y: 100.", {
    title: "Custom Position (100, 100)",
    x: 100,
    y: 100,
    okLabel: "Next: Explicit Center"
  });

  console.log("3. Showing dialog explicitly centered...");
  await easydialogs.info("This dialog is explicitly centered using { center: true } option.", {
    title: "Explicit Centering",
    center: true,
    okLabel: "Finish"
  });

  console.log("✓ Position demo completed!");
} catch (err) {
  console.error("Error running position demo:", err);
}
