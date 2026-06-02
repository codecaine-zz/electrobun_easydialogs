import ElectrobunEasyDialogs from '../src/bun/index';

const easydialogs = new ElectrobunEasyDialogs();

try {
  console.log("=== Feedback Form Demo ===");

  const result = await easydialogs.forms(
    [
      { type: 'rating', label: 'Overall Experience Rating', required: true },
      { type: 'multiline', label: 'Comments / Suggestions' }
    ],
    {
      title: "Send Feedback",
      text: "We value your input! Please rate our application and let us know what you think:",
      okLabel: "Submit Feedback",
      cancelLabel: "Dismiss"
    }
  );

  if (result.button === 'ok' && result.values) {
    const [rating, comments] = result.values;
    console.log(`✓ Star Rating: ${rating}/5`);
    console.log(`✓ Comments: ${comments ? comments.replace(/\n/g, ' \\ ') : '(None)'}`);
    
    await easydialogs.info(`Thank you for submitting feedback! You rated us ${rating} stars.`, {
      title: "Thank You"
    });
  } else {
    console.log("Feedback Dismissed");
  }
} catch (err) {
  console.error("Error:", err);
}
