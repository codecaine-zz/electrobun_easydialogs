import { spawn } from "bun";
import { join } from "path";
import { mkdir, rm } from "fs/promises";

console.log("Pre-build: Generating AppIcon.iconset folder...");
const pngPath = join(process.cwd(), "app_icon.png");
const tempDir = join(process.cwd(), "AppIcon.iconset");

try {
  await rm(tempDir, { recursive: true, force: true });
  await mkdir(tempDir, { recursive: true });

  // Sizes required for macOS icns files
  const sizes = [
    { size: 16, name: "icon_16x16.png" },
    { size: 32, name: "icon_16x16@2x.png" },
    { size: 32, name: "icon_32x32.png" },
    { size: 64, name: "icon_32x32@2x.png" },
    { size: 128, name: "icon_128x128.png" },
    { size: 256, name: "icon_128x128@2x.png" },
    { size: 256, name: "icon_256x256.png" },
    { size: 512, name: "icon_256x256@2x.png" },
    { size: 512, name: "icon_512x512.png" },
    { size: 1024, name: "icon_512x512@2x.png" }
  ];

  for (const { size, name } of sizes) {
    const outPng = join(tempDir, name);
    const sips = spawn(["sips", "-s", "format", "png", "-z", String(size), String(size), pngPath, "--out", outPng], {
      stdout: "ignore",
      stderr: "inherit"
    });
    const code = await sips.exited;
    if (code !== 0) {
      throw new Error(`sips failed to resize image to ${size}x${size}`);
    }
  }

  console.log("✓ AppIcon.iconset folder generated successfully.");
} catch (err) {
  console.error("Failed to generate AppIcon.iconset folder:", err);
  process.exit(1);
}
