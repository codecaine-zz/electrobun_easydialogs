import ElectrobunEasyDialogs from '../src/bun/index';

const easydialogs = new ElectrobunEasyDialogs();

try {
  const result = await easydialogs.entry("Please enter your email address:", {
    title: "Email Entry",
    entryText: "user@example.com"
  });

  if (result) {
    console.log(`✓ Entered Email: ${result}`);
    await easydialogs.info(`Successfully registered email: ${result}`);
  } else {
    console.log("Cancelled");
  }
} catch (err) {
  console.error("Error:", err);
}
