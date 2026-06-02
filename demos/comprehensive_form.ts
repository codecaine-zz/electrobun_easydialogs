import ElectrobunEasyDialogs from '../src/bun/index';

const easydialogs = new ElectrobunEasyDialogs();

try {
  console.log("Comprehensive form — every supported field type.");

  const result = await easydialogs.forms(
    [
      // ── Custom / Legacy ─────────────────────────────────────────────
      { type: 'entry',         label: 'Entry (text)',          value: 'Hello' },
      { type: 'password',      label: 'Password' },
      { type: 'multiline',     label: 'Multiline (textarea)',  value: 'Line 1\nLine 2' },
      { type: 'calendar',      label: 'Calendar' },
      { type: 'combo',         label: 'Combo (dropdown)',      values: ['Option A', 'Option B', 'Option C'] },
      { type: 'radio',         label: 'Radio Group',          values: ['Red', 'Green', 'Blue'] },
      { type: 'rating',        label: 'Star Rating',          value: 3 },
      { type: 'slider',        label: 'Slider (range)' },
      { type: 'toggle',        label: 'Toggle (checkbox)' },
      { type: 'checkbox',      label: 'Accept Terms',         value: false },

      // ── Standard HTML5 ────────────────────────────────────────────────────
      { type: 'text',          label: 'Text',                 value: 'Plain text' },
      { type: 'email',         label: 'Email',                value: 'user@example.com' },
      { type: 'number',        label: 'Number',               value: 42 },
      { type: 'search',        label: 'Search' },
      { type: 'tel',           label: 'Tel (phone)',          value: '+1 555-0100' },
      { type: 'url',           label: 'URL',                  value: 'https://example.com' },
      { type: 'date',          label: 'Date',                 value: '2026-01-01' },
      { type: 'datetime-local',label: 'Datetime-local',       value: '2026-01-01T09:00' },
      { type: 'month',         label: 'Month',                value: '2026-06' },
      { type: 'week',          label: 'Week',                 value: '2026-W22' },
      { type: 'time',          label: 'Time',                 value: '14:30' },
      { type: 'color',         label: 'Color',                value: '#ff6600' },
      { type: 'range',         label: 'Range (HTML5)',        value: 75 },

    ],
    {
      title: 'Comprehensive Form — All Field Types',
      text: 'Every supported FormField type is represented below.',
      separator: '|',
      width: 620,
      height: 800,
    }
  );

  console.log('\nForm Results:');
  console.log('Button clicked:', result.button);

  if (result.values) {
    const labels = [
      'entry', 'password', 'multiline', 'calendar', 'combo',
      'radio', 'rating', 'slider', 'toggle', 'checkbox',
      'text', 'email', 'number', 'search', 'tel', 'url',
      'date', 'datetime-local', 'month', 'week', 'time',
      'color', 'range',
    ];
    result.values.forEach((val, i) => {
      console.log(`  [${labels[i] ?? i}]: ${val}`);
    });
  } else {
    console.log('  (no values — cancelled)');
  }
} catch (err) {
  console.error('Error:', err);
}
