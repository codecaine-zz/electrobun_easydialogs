import ElectrobunEasyDialogs from '../src/bun/index';
import { join } from 'path';

const easydialogs = new ElectrobunEasyDialogs();

try {
  console.log("=== User Profile Form Demo ===");

  const result = await easydialogs.forms(
    [
      { type: 'entry', label: 'First Name', required: true },
      { type: 'entry', label: 'Last Name', required: true },
      { type: 'email', label: 'Email Address', required: true },
      { type: 'combo', label: 'Preferred Theme', values: ['System Default', 'Dark Mode', 'Light Mode'] },
      { type: 'toggle', label: 'Subscribe to newsletter' }
    ],
    {
      title: "Create User Profile",
      text: "Please supply registration details for your system account:",
      okLabel: "Register Profile",
      cancelLabel: "Discard Changes",
      icon: join(process.cwd(), "icons/user.png")
    }
  );

  if (result.button === 'ok' && result.values) {
    const [firstName, lastName, email, theme, newsletter] = result.values;
    console.log(`✓ First Name: ${firstName}`);
    console.log(`✓ Last Name: ${lastName}`);
    console.log(`✓ Email: ${email}`);
    console.log(`✓ Theme: ${theme}`);
    console.log(`✓ Newsletter: ${newsletter === 'true' || newsletter === '1' ? 'Subscribed' : 'Not Subscribed'}`);
    
    await easydialogs.info(`User profile successfully configured for ${firstName} ${lastName}!`, {
      title: "Profile Configured",
      icon: join(process.cwd(), "icons/success.png")
    });
  } else {
    console.log("Profile Creation Cancelled");
  }
} catch (err) {
  console.error("Error:", err);
}
