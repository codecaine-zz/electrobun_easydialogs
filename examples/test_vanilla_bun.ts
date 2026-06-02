import ElectrobunEasyDialogs from "../src/bun/electrobun_easydialogs";

const easydialogs = new ElectrobunEasyDialogs();

console.log("Starting vanilla Bun test script...");
console.log("This script is running directly via 'bun run' (outside of Electrobun's launcher).");
console.log("It will automatically delegate dialog creation to the compiled Electrobun helper app in the background...");

try {
  // Test a simple info dialog with a 3-second timeout
  console.log("Launching warning dialog...");
  await easydialogs.warning("This is a vanilla Bun script fallback test. It should close automatically in 3 seconds.", {
    title: "Vanilla Bun Test",
    timeout: 3
  });
  
  console.log("✓ Dialog closed successfully!");
} catch (err) {
  console.error("Vanilla Bun test failed:", err);
}
