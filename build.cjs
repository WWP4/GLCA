const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const template = fs.readFileSync(path.join(__dirname, 'homepage.html'), 'utf8');
const font = source.match(/@font-face\{[^}]+\}/)?.[0];
const photos = source.match(/<script>window\.CREST=[\s\S]*?<\/script>/)?.[0];

if (!font || !photos) throw new Error('The original homepage must contain the Anton font and school photography.');

const output = path.join(__dirname, 'dist');
fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(path.join(output, 'index.html'), template
  .replace('<!-- FONT -->', () => '<style>' + font + '</style>')
  .replace('<!-- PHOTOS -->', () => photos));
for (const file of ['homepage.css', 'homepage.js']) {
  fs.copyFileSync(path.join(__dirname, file), path.join(output, file));
}
