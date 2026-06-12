const fs = require('fs');
const path = require('path');

const pkgDir = path.join(__dirname, '..', 'node_modules', 'expo-router');
const internalDir = path.join(pkgDir, 'internal');
const targetFile = path.join(internalDir, 'routing.js');
const targetDtsFile = path.join(internalDir, 'routing.d.ts');
const sourcePath = '../build/global-state/routing';

if (!fs.existsSync(pkgDir)) {
  console.warn('expo-router is not installed. Skipping expo-router internal routing shim.');
  process.exit(0);
}

if (!fs.existsSync(internalDir)) {
  fs.mkdirSync(internalDir, { recursive: true });
}

const jsContent = `module.exports = require('${sourcePath}');\n`;
fs.writeFileSync(targetFile, jsContent, 'utf8');

const dtsContent = `export * from '${sourcePath}';\nexport { default } from '${sourcePath}';\n`;
fs.writeFileSync(targetDtsFile, dtsContent, 'utf8');

console.log('Wrote expo-router internal routing shim to', targetFile);
