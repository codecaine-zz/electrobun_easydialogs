import ElectrobunEasyDialogs from '../src/bun/index';

const easydialogs = new ElectrobunEasyDialogs();

try {
  await easydialogs.warning("Battery level is critically low. Connect to a power source.", {
    title: "Low Power Warning",
    okLabel: "I understand"
  });
  console.log("Warning dismissed");
} catch (err) {
  console.error("Error:", err);
}
