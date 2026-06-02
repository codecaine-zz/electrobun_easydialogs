import ElectrobunEasyDialogs from '../src/bun/index';
import { join } from 'path';

const easydialogs = new ElectrobunEasyDialogs();

try {
  console.log("=== Login Form Demo ===");

  const result = await easydialogs.forms(
    [
      { type: 'entry', label: 'Username', required: true },
      { type: 'password', label: 'Password', required: true }
    ],
    {
      title: "Authentication Required",
      text: "Please sign in to access your administrative panel:",
      okLabel: "Sign In",
      cancelLabel: "Cancel",
      icon: join(process.cwd(), "icons/user.png")
    }
  );

  if (result.button === 'ok' && result.values) {
    const [username, password] = result.values;
    console.log(`✓ Username: ${username}`);
    console.log(`✓ Password Length: ${password.length} characters`);
    
    await easydialogs.info(`Successfully logged in as: ${username}`, {
      title: "Login Successful",
      icon: join(process.cwd(), "icons/success.png")
    });
  } else {
    console.log("Login Cancelled");
  }
} catch (err) {
  console.error("Error:", err);
}
