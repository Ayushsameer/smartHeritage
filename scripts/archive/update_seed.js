// scripts/update_seed.js
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '../backend/prisma/seed.js');
let content = fs.readFileSync(file, 'utf8');

// Batch 2 exact mappings:
// Hampi -> 9dp.png
// Itimad-ud-Daulah -> 10dp.png
// Taj Mahal -> 11dp.png
// Red Fort -> 12dp.png
// Qutub Minar -> 13dp.png
// Konark Sun Temple -> 14dp.png
// Jallianwala Bagh -> 15dp.png
// Hawa Mahal -> 16dp.png

const replacements = [
  { target: /imageUrl:\s*"\/images\/destinations\/9dp\.png"/, replace: 'imageUrl: "/images/destinations/11dp.png"' }, // taj-mahal -> 11dp
  { target: /imageUrl:\s*"\/images\/destinations\/10dp\.png"/, replace: 'imageUrl: "/images/destinations/12dp.png"' }, // red-fort -> 12dp
  { target: /imageUrl:\s*"\/images\/destinations\/11dp\.png"/, replace: 'imageUrl: "/images/destinations/13dp.png"' }, // qutub-minar -> 13dp
  { target: /imageUrl:\s*"\/images\/destinations\/12dp\.png"/, replace: 'imageUrl: "/images/destinations/15dp.png"' }, // jallianwala-bagh -> 15dp
  { target: /imageUrl:\s*"\/images\/destinations\/13dp\.png"/, replace: 'imageUrl: "/images/destinations/9dp.png"' }, // hampi -> 9dp
  { target: /imageUrl:\s*"\/images\/destinations\/15dp\.png"/, replace: 'imageUrl: "/images/destinations/10dp.png"' }, // itimad-ud-daulah -> 10dp
];

// Let's do a more robust site-by-site replacement based on slug to avoid any order collisions
const siteImageMap = {
  'agra-fort': '/images/destinations/1dp.png',
  'sanchi-stupa': '/images/destinations/2dp.png',
  'golden-temple': '/images/destinations/3dp.png',
  'fatehpur-sikri': '/images/destinations/4dp.png',
  'ellora-caves': '/images/destinations/5dp.png',
  'amer-fort': '/images/destinations/6dp.png',
  'ajanta-caves': '/images/destinations/7dp.png',
  'akbars-tomb': '/images/destinations/8dp.png',
  'hampi': '/images/destinations/9dp.png',
  'itimad-ud-daulah': '/images/destinations/10dp.png',
  'taj-mahal': '/images/destinations/11dp.png',
  'red-fort': '/images/destinations/12dp.png',
  'qutub-minar': '/images/destinations/13dp.png',
  'konark-sun-temple': '/images/destinations/14dp.png',
  'jallianwala-bagh': '/images/destinations/15dp.png',
  'hawa-mahal': '/images/destinations/16dp.png',
};

Object.entries(siteImageMap).forEach(([slug, imgPath]) => {
  const regex = new RegExp(`(slug:\\s*"${slug}"[\\s\\S]*?imageUrl:\\s*")[^"]+(")`);
  content = content.replace(regex, `$1${imgPath}$2`);
});

fs.writeFileSync(file, content, 'utf8');
console.log('Successfully updated seed.js with exact 16-destination photography mappings.');
