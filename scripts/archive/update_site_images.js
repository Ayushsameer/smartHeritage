// update_site_images.js
// Synchronizes database Site records with the centralized destination photography mapping.
// Applies the exact 16-destination photography mapping:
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

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const FULL_16_MAPPING = {
  // Batch 1
  'agra-fort': '/images/destinations/1dp.png',
  'sanchi-stupa': '/images/destinations/2dp.png',
  'golden-temple': '/images/destinations/3dp.png',
  'fatehpur-sikri': '/images/destinations/4dp.png',
  'ellora-caves': '/images/destinations/5dp.png',
  'amer-fort': '/images/destinations/6dp.png',
  'ajanta-caves': '/images/destinations/7dp.png',
  'akbars-tomb': '/images/destinations/8dp.png',

  // Batch 2 (Exact specification)
  'hampi': '/images/destinations/9dp.png',
  'itimad-ud-daulah': '/images/destinations/10dp.png',
  'taj-mahal': '/images/destinations/11dp.png',
  'red-fort': '/images/destinations/12dp.png',
  'qutub-minar': '/images/destinations/13dp.png',
  'konark-sun-temple': '/images/destinations/14dp.png',
  'jallianwala-bagh': '/images/destinations/15dp.png',
  'hawa-mahal': '/images/destinations/16dp.png',
};

async function main() {
  const sites = await prisma.site.findMany();
  console.log(`Found ${sites.length} sites in database.`);
  
  let updatedCount = 0;
  for (const site of sites) {
    const newImage = FULL_16_MAPPING[site.slug];
    if (newImage) {
      await prisma.site.update({
        where: { id: site.id },
        data: { imageUrl: newImage }
      });
      console.log(`Updated [${site.id}] ${site.slug} -> ${newImage}`);
      updatedCount++;
    } else {
      console.log(`Skipped [${site.id}] ${site.slug} (current: ${site.imageUrl})`);
    }
  }
  
  console.log(`Successfully updated ${updatedCount} destination image paths in database.`);
  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
