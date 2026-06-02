import ElectrobunEasyDialogs from '../src/bun/index';

const easydialogs = new ElectrobunEasyDialogs();

try {
  await easydialogs.info("The application database was backed up successfully.", {
    title: "Success Status",
    okLabel: "Great!"
  });
  console.log("Info dismissed");
} catch (err) {
  console.error("Error:", err);
}
