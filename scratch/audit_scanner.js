const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      if (!file.includes('node_modules') && !file.includes('.next')) results = results.concat(walk(file));
    } else if (file.endsWith('.js') || file.endsWith('.jsx')) {
      results.push(file);
    }
  });
  return results;
}

const files = walk(path.resolve('frontend/src'));
const hrefs = new Set();
const templateHrefs = new Set();

files.forEach(f => {
  const content = fs.readFileSync(f, 'utf8');
  // Match string hrefs
  const matches = content.match(/href=["'](\/[^"']*)["']/g);
  if (matches) {
    matches.forEach(m => {
      const match = m.match(/href=["'](\/[^"']*)["']/);
      if (match) hrefs.add(match[1]);
    });
  }
  // Match template hrefs: href={`/...`}
  const tMatches = content.match(/href=\{`(\/[^`]*)`\}/g);
  if (tMatches) {
    tMatches.forEach(m => {
      const match = m.match(/href=\{`(\/[^`]*)`\}/);
      if (match) templateHrefs.add(match[1]);
    });
  }
});

console.log('--- STATIC HREFS ---');
console.log(Array.from(hrefs).sort());
console.log('\n--- TEMPLATE HREFS ---');
console.log(Array.from(templateHrefs).sort());

// Check all page.js files
const pageFiles = files.filter(f => f.endsWith('page.js') && !f.includes('api'));
console.log('\n--- PAGE ROUTES ON DISK ---');
const routesOnDisk = pageFiles.map(f => {
  let rel = path.relative(path.resolve('frontend/src/app'), f);
  rel = rel.replace(/\\/g, '/').replace(/\/page\.js$/, '');
  return rel === 'page.js' ? '/' : '/' + rel;
});
console.log(routesOnDisk.sort());
