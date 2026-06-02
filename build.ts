import { spawn } from "bun";
import { join } from "path";
import { mkdir, rm, copyFile } from "fs/promises";

console.log("Starting Electrobun EasyDialogs build process...");

// 1. Clean dist directory
console.log("Cleaning previous builds...");
try {
  await rm(join(process.cwd(), "dist"), { recursive: true, force: true });
} catch (e) {}

await mkdir(join(process.cwd(), "dist"), { recursive: true });

// 2. Compile the Electrobun Desktop Application
console.log("Compiling Electrobun desktop application...");
const electrobunBuild = spawn(["npx", "electrobun", "build"], {
  stdout: "inherit",
  stderr: "inherit"
});
const buildCode = await electrobunBuild.exited;
if (buildCode !== 0) {
  console.error("Electrobun compilation failed!");
  process.exit(buildCode);
}
console.log("✓ Electrobun desktop application compiled.");

// 3. Create the single TS file in dist/
console.log("Creating self-contained TS module in dist/electrobun_easydialogs.ts...");
await copyFile(
  join(process.cwd(), "src/bun/electrobun_easydialogs.ts"),
  join(process.cwd(), "dist/electrobun_easydialogs.ts")
);
console.log("✓ dist/electrobun_easydialogs.ts created successfully.");

// 4. Copy compiled Electrobun view assets so imported/compiled dist bundles keep the UI shell
console.log("Copying compiled view assets to dist/views/mainview...");
await mkdir(join(process.cwd(), "dist/views/mainview"), { recursive: true });
const compiledViewRoot = join(
  process.cwd(),
  "build/dev-macos-arm64/electrobun-easydialogs-dev.app/Contents/Resources/app/views/mainview"
);
for (const fileName of ["index.html", "index.css", "index.js"]) {
  await copyFile(join(compiledViewRoot, fileName), join(process.cwd(), "dist/views/mainview", fileName));
}
console.log("✓ compiled view assets copied successfully.");

// 5. Copy the complete compiled Electrobun app bundle to dist for standalone imports
console.log("Copying compiled Electrobun app bundle to dist...");
const appBundleSource = join(process.cwd(), "build/dev-macos-arm64/electrobun-easydialogs-dev.app");
const appBundleTarget = join(process.cwd(), "dist/electrobun-easydialogs-dev.app");
const bundleCopy = spawn(["cp", "-R", appBundleSource, appBundleTarget], {
  stdout: "inherit",
  stderr: "inherit"
});
const bundleCopyCode = await bundleCopy.exited;
if (bundleCopyCode !== 0) {
  console.error("Failed to copy Electrobun app bundle to dist.");
  process.exit(bundleCopyCode);
}
console.log("✓ compiled Electrobun app bundle copied to dist successfully.");

// 6. Copy icons directory to dist
console.log("Copying icons directory to dist/icons...");
const iconsCopy = spawn(["cp", "-R", join(process.cwd(), "icons"), join(process.cwd(), "dist/icons")], {
  stdout: "inherit",
  stderr: "inherit"
});
const iconsCopyCode = await iconsCopy.exited;
if (iconsCopyCode !== 0) {
  console.error("Failed to copy icons directory to dist.");
  process.exit(iconsCopyCode);
}
console.log("✓ icons directory copied to dist successfully.");

// 7. Copy screenshots directory to dist
console.log("Copying screenshots directory to dist/screenshots...");
const screenshotsCopy = spawn(["cp", "-R", join(process.cwd(), "screenshots"), join(process.cwd(), "dist/screenshots")], {
  stdout: "inherit",
  stderr: "inherit"
});
const screenshotsCopyCode = await screenshotsCopy.exited;
if (screenshotsCopyCode !== 0) {
  console.error("Failed to copy screenshots directory to dist.");
  process.exit(screenshotsCopyCode);
}
console.log("✓ screenshots directory copied to dist successfully.");

// 8. Copy app_icon.png to dist
console.log("Copying app_icon.png to dist/app_icon.png...");
await copyFile(
  join(process.cwd(), "app_icon.png"),
  join(process.cwd(), "dist/app_icon.png")
);
console.log("✓ app_icon.png copied to dist successfully.");

// 9. Copy to root electrobun_easydialogs.ts for easy import
console.log("Copying to root electrobun_easydialogs.ts...");
await copyFile(
  join(process.cwd(), "src/bun/electrobun_easydialogs.ts"),
  join(process.cwd(), "electrobun_easydialogs.ts")
);
console.log("✓ root electrobun_easydialogs.ts created successfully.");

console.log("\nBuild completed successfully! You can now import the library from:");
console.log(" - Local package import: import ElectrobunEasyDialogs from './electrobun_easydialogs';");
console.log(" - Bundle export path:   dist/electrobun_easydialogs.ts");
