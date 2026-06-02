import ElectrobunEasyDialogs from '../src/bun/index';
import { join } from 'path';

const easydialogs = new ElectrobunEasyDialogs();

try {
  console.log("=== Server Configuration Settings Form Demo ===");

  const result = await easydialogs.forms(
    [
      { type: 'entry', label: 'Server Host IP/URL', value: '127.0.0.1', required: true },
      { type: 'number', label: 'Port Number', value: '8080', required: true },
      { type: 'combo', label: 'Database Provider', values: ['PostgreSQL', 'SQLite', 'MongoDB', 'MySQL'] },
      { type: 'toggle', label: 'Enable TLS/SSL Protection', value: true }
    ],
    {
      title: "Network Connectivity Setup",
      text: "Configure connectivity parameters for the microservice host:",
      okLabel: "Save Configuration",
      cancelLabel: "Discard Setup",
      icon: join(process.cwd(), "icons/network.png")
    }
  );

  if (result.button === 'ok' && result.values) {
    const [host, port, dbType, useSSL] = result.values;
    console.log("\nApplied Configuration:");
    console.log(` -> Host: ${host}`);
    console.log(` -> Port: ${port}`);
    console.log(` -> DB Provider: ${dbType}`);
    console.log(` -> SSL Secured: ${useSSL === 'true' || useSSL === '1' ? 'Yes' : 'No'}`);

    await easydialogs.info(`Successfully stored database config for ${dbType} on ${host}:${port}!`, {
      title: "Settings Saved",
      icon: join(process.cwd(), "icons/success.png")
    });
  } else {
    console.log("Configuration Setup Cancelled");
  }
} catch (err) {
  console.error("Error:", err);
}
