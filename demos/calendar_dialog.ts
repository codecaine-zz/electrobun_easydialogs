import ElectrobunEasyDialogs from '../src/bun/index';

const easydialogs = new ElectrobunEasyDialogs();

try {
  const date = await easydialogs.calendar(
    "Select your birth date:",
    {
      title: "Date Picker",
      day: 1,
      month: 1,
      year: 2000
    }
  );

  if (date) {
    console.log(`✓ Selected date: ${date}`);
    await easydialogs.info(`You selected: ${date}`);
  } else {
    console.log("Cancelled");
  }
} catch (err) {
  console.error("Error:", err);
}
