import ElectrobunEasyDialogs from '../src/bun/index';

const easydialogs = new ElectrobunEasyDialogs();

try {
  const result = await easydialogs.forms(
    [
      { type: 'entry', label: 'First Name' },
      { type: 'entry', label: 'Last Name' },
      { type: 'entry', label: 'Email' }
    ],
    {
      title: "Contact Information",
      text: "Please enter your contact details:",
      separator: "|"
    }
  );

  if (result.button === 'ok' && result.values) {
    const [firstName, lastName, email] = result.values;
    console.log(`✓ First Name: ${firstName}`);
    console.log(`✓ Last Name: ${lastName}`);
    console.log(`✓ Email: ${email}`);
    await easydialogs.info(`Contact Saved:\nName: ${firstName} ${lastName}\nEmail: ${email}`);
  } else {
    console.log("Cancelled");
  }
} catch (err) {
  console.error("Error:", err);
}
