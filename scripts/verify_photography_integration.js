// scripts/verify_photography_integration.js
const fs = require('fs');
const path = require('path');
const http = require('http');
const { getMongoDb, closeMongoConnection } = require('../backend/lib/mongodb');

// Authoritative 16-Destination Mapping per User Specification:
// 1. Agra Fort -> 1dp.png
// 2. Great Stupa, Sanchi -> 2dp.png
// 3. Golden Temple -> 3dp.png
// 4. Fatehpur Sikri -> 4dp.png
// 5. Ellora Caves -> 5dp.png
// 6. Amer Fort -> 6dp.png
// 7. Ajanta Caves -> 7dp.png
// 8. Akbar's Tomb, Sikandra -> 8dp.png
// 9. Group of Monuments at Hampi -> 9dp.png
// 10. Tomb of I'timad-ud-Daulah -> 10dp.png
// 11. Taj Mahal -> 11dp.png
// 12. Red Fort -> 12dp.png
// 13. Qutub Minar -> 13dp.png
// 14. Konark Sun Temple -> 14dp.png
// 15. Jallianwala Bagh Memorial -> 15dp.png
// 16. Hawa Mahal -> 16dp.png

const EXPECTED_MAPPINGS = [
  { id: 76, slug: 'agra-fort', file: '1dp.png', name: 'Agra Fort', batch: 1 },
  { id: 83, slug: 'sanchi-stupa', file: '2dp.png', name: 'Great Stupa at Sanchi', batch: 1 },
  { id: 72, slug: 'golden-temple', file: '3dp.png', name: 'Golden Temple', batch: 1 },
  { id: 79, slug: 'fatehpur-sikri', file: '4dp.png', name: 'Fatehpur Sikri', batch: 1 },
  { id: 82, slug: 'ellora-caves', file: '5dp.png', name: 'Ellora Caves', batch: 1 },
  { id: 71, slug: 'amer-fort', file: '6dp.png', name: 'Amer Fort', batch: 1 },
  { id: 81, slug: 'ajanta-caves', file: '7dp.png', name: 'Ajanta Caves', batch: 1 },
  { id: 78, slug: 'akbars-tomb', file: '8dp.png', name: "Akbar's Tomb, Sikandra", batch: 1 },
  { id: 74, slug: 'hampi', file: '9dp.png', name: 'Group of Monuments at Hampi', batch: 2 },
  { id: 77, slug: 'itimad-ud-daulah', file: '10dp.png', name: "Tomb of I'timad-ud-Daulah", batch: 2 },
  { id: 68, slug: 'taj-mahal', file: '11dp.png', name: 'Taj Mahal', batch: 2 },
  { id: 69, slug: 'red-fort', file: '12dp.png', name: 'Red Fort', batch: 2 },
  { id: 70, slug: 'qutub-minar', file: '13dp.png', name: 'Qutub Minar', batch: 2 },
  { id: 75, slug: 'konark-sun-temple', file: '14dp.png', name: 'Konark Sun Temple', batch: 2 },
  { id: 73, slug: 'jallianwala-bagh', file: '15dp.png', name: 'Jallianwala Bagh Memorial', batch: 2 },
  { id: 80, slug: 'hawa-mahal', file: '16dp.png', name: 'Hawa Mahal', batch: 2 },
];

function checkHttp(url) {
  return new Promise((resolve) => {
    http.get(url, (res) => {
      resolve({ statusCode: res.statusCode, headers: res.headers });
    }).on('error', (err) => {
      resolve({ statusCode: 0, error: err.message });
    });
  });
}

async function verifyAll() {
  console.log('========================================================');
  console.log('HERITAGESMART — DESTINATION PHOTOGRAPHY FULL AUDIT (16 SITES)');
  console.log('========================================================\n');

  let passed = 0;
  let total = 0;

  // 1. Filesystem check
  console.log('--- 1. Filesystem Image Assets Check ---');
  for (const m of EXPECTED_MAPPINGS) {
    total++;
    const fePath = path.join(__dirname, '../frontend/public/images/destinations', m.file);
    const pubPath = path.join(__dirname, '../public/images/destinations', m.file);
    const feExists = fs.existsSync(fePath);
    const pubExists = fs.existsSync(pubPath);

    if (feExists && pubExists) {
      const size = fs.statSync(fePath).size;
      console.log(`[PASS] ${m.file} (${m.name}) exists in both public dirs (${size} bytes)`);
      passed++;
    } else {
      console.error(`[FAIL] ${m.file} missing! fe=${feExists}, pub=${pubExists}`);
    }
  }

  // 2. HTTP Static File Check
  console.log('\n--- 2. Next.js Static Asset HTTP Check (Port 3000) ---');
  for (const m of EXPECTED_MAPPINGS) {
    total++;
    const url = `http://localhost:3000/images/destinations/${m.file}`;
    const res = await checkHttp(url);
    if (res.statusCode === 200) {
      console.log(`[PASS] HTTP 200: /images/destinations/${m.file}`);
      passed++;
    } else {
      console.error(`[FAIL] HTTP ${res.statusCode} for ${url}`);
    }
  }

  // 3. Database Site Records Check
  console.log('\n--- 3. Database Site Records Check ---');
  const db = await getMongoDb();
  const dbSites = db ? await db.collection('destinations').find({}).toArray() : [];
  for (const m of EXPECTED_MAPPINGS) {
    total++;
    const site = dbSites.find(s => s.slug === m.slug);
    if (!site) {
      console.error(`[FAIL] Site ${m.slug} not found in database!`);
    } else if (site.imageUrl === `/images/destinations/${m.file}`) {
      console.log(`[PASS] DB Site [${site.id}] ${site.slug} -> ${site.imageUrl}`);
      passed++;
    } else {
      console.error(`[FAIL] DB Site [${site.id}] ${site.slug} has unexpected imageUrl: ${site.imageUrl} (expected: /images/destinations/${m.file})`);
    }
  }

  // 4. Next.js Key Web Routes
  console.log('\n--- 4. Key Web Routes Status Check ---');
  const testRoutes = [
    '/',
    '/sites',
    '/sites/taj-mahal',
    '/sites/agra-fort',
    '/sites/red-fort',
    '/sites/qutub-minar',
    '/sites/hawa-mahal',
    '/sites/hampi',
    '/compare',
    '/best-time',
    '/planner',
    '/my-bookings',
    '/booking/68'
  ];

  for (const r of testRoutes) {
    total++;
    const url = `http://localhost:3000${r}`;
    const res = await checkHttp(url);
    if (res.statusCode === 200) {
      console.log(`[PASS] Route HTTP 200: ${r}`);
      passed++;
    } else {
      console.error(`[FAIL] Route HTTP ${res.statusCode}: ${r}`);
    }
  }

  console.log('\n========================================================');
  console.log(`AUDIT RESULTS: ${passed} / ${total} tests passed (${Math.round((passed / total) * 100)}%)`);
  console.log('========================================================');

  await closeMongoConnection();
}

verifyAll().catch(err => {
  console.error(err);
  process.exit(1);
});
