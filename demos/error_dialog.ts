import ElectrobunEasyDialogs from '../src/bun/index';

const easydialogs = new ElectrobunEasyDialogs();

try {
  await easydialogs.error("An unexpected error occurred while executing the transaction.", {
    title: "System Failure",
    okLabel: "Acknowledge"
  });
  console.log("Error acknowledged");
} catch (err) {
  console.error("Error:", err);
}
