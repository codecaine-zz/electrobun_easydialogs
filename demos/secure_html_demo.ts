import ElectrobunEasyDialogs from '../src/bun/index';
import { join } from 'path';

const easydialogs = new ElectrobunEasyDialogs();

try {
  console.log("=== Secure HTML Dialog Support Demo ===");

  // 1. Safe Rich HTML presentation
  console.log("Launching safe HTML presentation dialog...");
  const safeHtml = `
    <h2>Welcome to Electrobun EasyDialogs HTML renderer</h2>
    <p>This dialog allows rendering rich HTML while keeping the application safe from XSS injections.</p>
    
    <div style="padding: 10px; background: var(--surface-2); border-radius: 8px; border: 1px solid var(--border); margin: 10px 0;">
      <strong>Supported Markup Elements:</strong>
      <ul>
        <li>Headers (H1 - H6)</li>
        <li>Formatters: <em>Emphasis</em>, <strong>Strong</strong>, <u>Underline</u>, <code>code blocks</code></li>
        <li>Custom tables and lists</li>
        <li>Anchors/links and images</li>
      </ul>
    </div>

    <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
      <thead>
        <tr style="border-bottom: 2px solid var(--border);">
          <th style="text-align: left; padding: 6px;">Feature</th>
          <th style="text-align: left; padding: 6px;">Status</th>
        </tr>
      </thead>
      <tbody>
        <tr style="border-bottom: 1px solid var(--border);">
          <td style="padding: 6px;">HTML Rendering</td>
          <td style="padding: 6px; color: var(--primary);">Fully Safe</td>
        </tr>
        <tr>
          <td style="padding: 6px;">XSS Protection</td>
          <td style="padding: 6px; color: var(--primary);">Active</td>
        </tr>
      </tbody>
    </table>
  `;

  await easydialogs.html(safeHtml, {
    title: "Safe Rich HTML Layout",
    okLabel: "Acknowledge",
    cancelLabel: "Dismiss",
    icon: join(process.cwd(), "icons/info.png")
  });

  // 2. XSS Injection attack demonstration
  console.log("Launching XSS injection attack simulation...");
  const maliciousHtml = `
    <h3>Security Test</h3>
    <p>This dialog attempts to inject various common XSS payloads. Notice that only safe HTML renders, and the injections are stripped:</p>
    
    <ul>
      <li><strong>Script Block Injection:</strong> <script>alert('XSS Script!'); document.body.style.background='red';</script> (Should be stripped)</li>
      <li><strong>Iframe Injection:</strong> <iframe src="https://evil.com" width="1" height="1"></iframe> (Should be stripped)</li>
      <li><strong>Event Handler Injection:</strong> <img src="invalid-image-xss" onerror="alert('XSS Image Error!')" alt="Neutralized Image tag" /> (Onerror should be stripped)</li>
      <li><strong>Javascript Protocol Link:</strong> <a href="javascript:alert('XSS Link!')" style="color: var(--danger); font-weight: bold;">Clicking this is safe (javascript: href stripped)</a></li>
    </ul>

    <p style="color: var(--muted); font-size: 0.85rem;">Inspect the console log or window to verify safety.</p>
  `;

  await easydialogs.html(maliciousHtml, {
    title: "XSS Injection Protection Verification",
    okLabel: "Looks Secure",
    cancelLabel: "Cancel",
    icon: join(process.cwd(), "icons/security.png")
  });

  console.log("=== Demo Finished ===");
} catch (err) {
  console.error("Error during secure HTML demo:", err);
}
