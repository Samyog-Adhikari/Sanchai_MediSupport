const https = require('https');
const fs = require('fs');
const path = require('path');

async function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(fetchJson(res.headers.location));
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`Failed to fetch ${url}: ${res.statusCode}`));
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

async function installComponent(name) {
  const url = `https://beui.dev/r/${name}.json`;
  console.log(`Fetching ${name} from ${url}...`);
  try {
    const data = await fetchJson(url);
    if (!data.files || data.files.length === 0) {
      console.log(`No files for ${name}`);
      return;
    }

    const baseDir = path.resolve(__dirname, '..', 'apps', 'web', 'src');

    for (const file of data.files) {
      let relativePath = file.path;
      // normalize target path
      if (file.target) {
        relativePath = file.target.replace(/^@\/?/, '').replace(/^src\/?/, '');
      }
      
      const outPath = path.join(baseDir, relativePath);
      const dir = path.dirname(outPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      fs.writeFileSync(outPath, file.content, 'utf8');
      console.log(`  ✓ Wrote ${relativePath}`);
    }
    console.log(`Successfully installed ${name}\n`);
  } catch (err) {
    console.error(`Error installing ${name}:`, err.message);
  }
}

async function main() {
  const components = process.argv.slice(2);
  if (components.length === 0) {
    console.log('Usage: node install-beui.js <component-name> ...');
    return;
  }
  for (const c of components) {
    await installComponent(c);
  }
}

main();
