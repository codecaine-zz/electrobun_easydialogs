import ElectrobunEasyDialogs from '../src/bun/index';

const easydialogs = new ElectrobunEasyDialogs();

try {
  const percentage = await easydialogs.scale("Select the battery saving threshold percentage:", {
    title: "Energy Optimizer",
    value: 30,
    minValue: 10,
    maxValue: 90
  });

  if (percentage !== null) {
    console.log(`✓ Target threshold: ${percentage}%`);
    await easydialogs.info(`Threshold set to: ${percentage}%`);
  } else {
    console.log("Cancelled");
  }
} catch (err) {
  console.error("Error:", err);
}
