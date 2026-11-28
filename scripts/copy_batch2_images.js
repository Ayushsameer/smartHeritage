// scripts/copy_batch2_images.js
const fs = require('fs');
const path = require('path');

const uploadDir = 'C:/Users/ayush/.gemini/antigravity/brain/3a8ec637-1895-4e80-bed8-dee0896d402b/.user_uploaded';
const targets = [
  path.join(__dirname, '../frontend/public/images/destinations'),
  path.join(__dirname, '../public/images/destinations')
];

// Exact User-Specified Mapping for Batch 2:
// | Group of Monuments at Hampi | 9dp.png |
// | Tomb of I'timad-ud-Daulah | 10dp.png |
// | Taj Mahal | 11dp.png |
// | Red Fort | 12dp.png |
// | Qutub Minar | 13dp.png |
// | Konark Sun Temple | 14dp.png |
// | Jallianwala Bagh Memorial | 15dp.png |
// | Hawa Mahal | 16dp.png |

const batch2Files = [
  { src: 'media_1795605059318_70fac531.jpg', destPng: '9dp.png', destJpg: 'hampi.jpg', name: 'Group of Monuments at Hampi' },
  { src: 'media_1795605058948_44abd9ca.jpg', destPng: '10dp.png', destJpg: 'itimad-ud-daulah.jpg', name: "Tomb of I'timad-ud-Daulah" },
  { src: 'media_1795605059738_f7ded8e6.jpg', destPng: '11dp.png', destJpg: 'taj-mahal.jpg', name: 'Taj Mahal' },
  { src: 'media_1795605060050_a5823f65.jpg', destPng: '12dp.png', destJpg: 'red-fort.jpg', name: 'Red Fort' },
  { src: 'media_1795605059624_f6f1ea8d.jpg', destPng: '13dp.png', destJpg: 'qutub-minar.jpg', name: 'Qutub Minar' },
  { src: 'media_1795605060316_233f086b.jpg', destPng: '14dp.png', destJpg: 'konark-sun-temple.jpg', name: 'Konark Sun Temple' },
  { src: 'media_1795605059154_89a43e7e.jpg', destPng: '15dp.png', destJpg: 'jallianwala-bagh.jpg', name: 'Jallianwala Bagh Memorial' },
  { src: 'media_1795605059472_9427d10b.jpg', destPng: '16dp.png', destJpg: 'hawa-mahal.jpg', name: 'Hawa Mahal' },
];

targets.forEach(targetDir => {
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  
  batch2Files.forEach(item => {
    const srcPath = path.join(uploadDir, item.src);
    const pngPath = path.join(targetDir, item.destPng);
    const jpgPath = path.join(targetDir, item.destJpg);
    
    fs.copyFileSync(srcPath, pngPath);
    fs.copyFileSync(srcPath, jpgPath);
    const stat = fs.statSync(pngPath);
    console.log('[COPIED]', item.name, '->', item.destPng, '&', item.destJpg, 'in', targetDir, '(' + stat.size + ' bytes)');
  });
});
