import ElectrobunEasyDialogs from '../src/bun/index';

const easydialogs = new ElectrobunEasyDialogs();

try {
  const credentials = await easydialogs.password({
    title: "Database Login",
    username: true
  });

  if (credentials) {
    if (Array.isArray(credentials)) {
      console.log(`✓ Username: ${credentials[0]}`);
      console.log(`✓ Password: ${"*".repeat(credentials[1].length)}`);
      await easydialogs.info(`Logged in as: ${credentials[0]}`);
    } else {
      console.log(`✓ Password: ${"*".repeat(credentials.length)}`);
    }
  } else {
    console.log("Cancelled");
  }
} catch (err) {
  console.error("Error:", err);
}
