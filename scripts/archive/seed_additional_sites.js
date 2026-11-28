// scripts/seed_additional_sites.js
// Adds 8 additional iconic Indian Heritage Destinations to expand HeritageSmart to 16 monuments.
// Generates full HistoryEvent, TicketType, TimeSlots, and 90-day CrowdHistory records.

const { PrismaClient } = require("@prisma/client");
const path = require("path");
const fs = require("fs");

const candidates = [
  path.resolve(__dirname, "../backend/prisma/dev.db"),
  path.resolve(__dirname, "../prisma/dev.db"),
];
const foundDb = candidates.find((c) => fs.existsSync(c));
const prisma = new PrismaClient({
  datasources: foundDb ? { db: { url: `file:${foundDb}` } } : undefined,
});

const additionalSites = [
  {
    slug: "fatehpur-sikri",
    name: "Fatehpur Sikri",
    city: "Agra",
    state: "Uttar Pradesh",
    latitude: 27.0945,
    longitude: 77.6679,
    category: "PALACE",
    shortDescription: "Majestic red sandstone fortified city founded in 1571 by Emperor Akbar, featuring the monumental Buland Darwaza.",
    history: "Fatehpur Sikri served as the capital of the Mughal Empire from 1571 to 1585. Constructed completely of red Sikri sandstone, Emperor Akbar founded the city in honour of Sufi saint Sheikh Salim Chishti. The complex showcases an extraordinary blend of Persian, Hindu, and Jain architectural elements, including the Panch Mahal, Diwan-i-Khas, and the colossal 54-meter Buland Darwaza (Gate of Magnificence) erected to commemorate Akbar's victory over Gujarat.",
    builtYear: "1571 AD",
    dynasty: "Mughal Empire (Emperor Akbar)",
    isUnesco: true,
    openingTime: "06:00 AM",
    closingTime: "06:30 PM",
    maxCapacity: 4000,
    imageUrl: "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1200&q=80",
    wheelchairAccess: true,
    rampAvailable: true,
    accessibleRestroom: true,
    parking: true,
    drinkingWater: true,
    seatingAreas: true,
    strollerFriendly: true,
    accessibilityNotes: "Paved courtyard pathways throughout Jama Masjid and palace courtyards with ramped entrances.",
    tickets: [
      { name: "Indian Adult", price: 50 },
      { name: "Foreign Tourist", price: 610 },
      { name: "SAARC / BIMSTEC Adult", price: 90 },
      { name: "Child (Under 15)", price: 0 },
    ],
    events: [
      { year: "1569 AD", title: "Blessing of Sheikh Salim Chishti", description: "Akbar visits the Sufi mystic at Sikri; birth of Prince Salim (Jahangir) prompts vow to construct imperial capital." },
      { year: "1571 AD", title: "Foundation of Imperial City", description: "Red sandstone quarries opened; layout combines imperial courtyards, harem, and congregational mosque." },
      { year: "1575 AD", title: "Ibadat Khana Debates", description: "Akbar initiates interfaith religious colloquiums between theologians, scholars, and philosophers." },
      { year: "1601 AD", title: "Buland Darwaza Dedication", description: "Colossal 54-meter triumphal victory arch completed celebrating the Mughal conquest of Gujarat." },
      { year: "1986 AD", title: "UNESCO World Heritage Inscription", description: "Recognized as a masterpiece of Mughal urban planning and architectural synthesis." },
    ],
  },
  {
    slug: "khajuraho",
    name: "Khajuraho Group of Monuments",
    city: "Chhatarpur",
    state: "Madhya Pradesh",
    latitude: 24.8318,
    longitude: 79.9199,
    category: "TEMPLE",
    shortDescription: "Breathtaking medieval Hindu and Jain temples renowned for exquisite Nagara-style architecture and sculptural mastery.",
    history: "Built between 950 and 1050 CE by the Chandela dynasty, the Khajuraho temples represent one of the crowning pinnacles of Indian temple architecture. Of the original 85 temples, 25 survive across Western, Eastern, and Southern clusters. The Kandariya Mahadeva Temple is the largest and most ornate, covered with thousands of sculptures celebrating human life, devotion, celestial nymphs (apsaras), and cosmic harmony.",
    builtYear: "950 AD",
    dynasty: "Chandela Dynasty",
    isUnesco: true,
    openingTime: "06:00 AM",
    closingTime: "06:00 PM",
    maxCapacity: 3500,
    imageUrl: "https://images.unsplash.com/photo-1606298855672-3efb63017be8?auto=format&fit=crop&w=1200&q=80",
    wheelchairAccess: true,
    rampAvailable: true,
    accessibleRestroom: true,
    parking: true,
    drinkingWater: true,
    seatingAreas: true,
    strollerFriendly: true,
    accessibilityNotes: "Western group has well-maintained landscaped walkways, gentle ramps, and battery-operated carts.",
    tickets: [
      { name: "Indian Adult", price: 40 },
      { name: "Foreign Tourist", price: 600 },
      { name: "Audio Guide Pass", price: 150 },
      { name: "Child (Under 15)", price: 0 },
    ],
    events: [
      { year: "954 AD", title: "Lakshmana Temple Consecration", description: "King Yasovarman consecrates Vaikuntha Vishnu sanctuary, establishing Chandela spiritual authority." },
      { year: "1030 AD", title: "Kandariya Mahadeva Completed", description: "King Vidyadhara completes the colossal 31-meter shikara tower featuring over 800 detailed stone statues." },
      { year: "1838 AD", title: "Rediscovery by T.S. Burt", description: "British army engineer T.S. Burt guided through dense jungle overgrowth to unearth the hidden temples." },
      { year: "1986 AD", title: "UNESCO Inscription", description: "Inscribed on UNESCO World Heritage list for extraordinary artistic sculptural expression." },
    ],
  },
  {
    slug: "ajanta-ellora",
    name: "Ajanta & Ellora Caves",
    city: "Chhatrapati Sambhaji Nagar",
    state: "Maharashtra",
    latitude: 20.0268,
    longitude: 75.1793,
    category: "MONUMENT",
    shortDescription: "Spectacular rock-cut cliff sanctuaries featuring ancient Buddhist murals and the monolithic multi-level Kailash Temple.",
    history: "The Ajanta Caves comprise 30 rock-cut Buddhist cave monuments dating from the 2nd century BCE to about 480 CE, celebrated for masterpieces of ancient Buddhist religious art and fresco paintings. Ellora, 100 km away, features 34 rock-cut monasteries and temples excavated out of the basalt Charanandri hills. Ellora Cave 16 houses the Kailash Temple—the largest monolithic rock excavation in the world, carved vertically downwards out of a single volcanic mountainside.",
    builtYear: "200 BC",
    dynasty: "Satavahana, Vakataka & Rashtrakuta Dynasties",
    isUnesco: true,
    openingTime: "06:00 AM",
    closingTime: "05:30 PM",
    maxCapacity: 4500,
    imageUrl: "https://images.unsplash.com/photo-1627894483216-2138af692e32?auto=format&fit=crop&w=1200&q=80",
    wheelchairAccess: false,
    rampAvailable: false,
    accessibleRestroom: true,
    parking: true,
    drinkingWater: true,
    seatingAreas: true,
    strollerFriendly: false,
    accessibilityNotes: "Rock-cut uneven stairs; palanquin (doli) porter services available for seniors and disabled visitors.",
    tickets: [
      { name: "Indian Citizen Entry", price: 40 },
      { name: "Foreign Tourist Pass", price: 600 },
      { name: "Cave Lighting Token", price: 25 },
      { name: "Child (Under 15)", price: 0 },
    ],
    events: [
      { year: "200 BC", title: "Hinayana Buddhist Excavations", description: "Early monastic chaityas and viharas carved along the horseshoe-shaped Waghur river gorge." },
      { year: "475 AD", title: "Mahayana Mural Golden Age", description: "Emperor Harisena of Vakataka dynasty sponsors rich Jataka tale wall paintings." },
      { year: "756 AD", title: "Kailash Temple Excavation", description: "Rashtrakuta King Krishna I carves monolithic Kailash temple vertically from 200,000 tons of rock." },
      { year: "1819 AD", title: "John Smith Sighting", description: "British cavalry officer John Smith spots Cave 10 while tiger hunting, leading to global rediscovery." },
      { year: "1983 AD", title: "UNESCO World Heritage Recognition", description: "Inscribed as pioneering masterpieces of classical Indian religious art and engineering." },
    ],
  },
  {
    slug: "meenakshi-temple",
    name: "Meenakshi Amman Temple",
    city: "Madurai",
    state: "Tamil Nadu",
    latitude: 9.9195,
    longitude: 78.1193,
    category: "TEMPLE",
    shortDescription: "Historic Dravidian temple complex dedicated to Goddess Meenakshi, dominated by 14 towering multi-tiered gopurams.",
    history: "Situated on the southern bank of the Vaigai River, Meenakshi Sundareswarar Temple is the historic heart of the 2,500-year-old city of Madurai. Rebuilt in the 16th and 17th centuries by the Nayak rulers, the temple complex features 14 majestic gopuram gateway towers adorned with thousands of brightly colored mythological stucco sculptures, the sacred Golden Lotus tank (Porthamarai Kulam), and the renowned Hall of Thousand Pillars.",
    builtYear: "1623 AD",
    dynasty: "Pandya Dynasty & Nayak Rulers (Thirumalai Nayak)",
    isUnesco: false,
    openingTime: "05:00 AM",
    closingTime: "10:00 PM",
    maxCapacity: 7500,
    imageUrl: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80",
    wheelchairAccess: true,
    rampAvailable: true,
    accessibleRestroom: true,
    parking: true,
    drinkingWater: true,
    seatingAreas: true,
    strollerFriendly: true,
    accessibilityNotes: "Wheelchairs permitted in outer prakarams; shoe-holding counters and electric golf cart shuttles available.",
    tickets: [
      { name: "General Temple Admission (Free)", price: 0 },
      { name: "Special Darshan Pass", price: 100 },
      { name: "Thousand Pillar Hall Museum", price: 50 },
    ],
    events: [
      { year: "1310 AD", title: "Malik Kafur Raid", description: "Delhi Sultanate general Malik Kafur sacks the original ancient temple sanctum." },
      { year: "1560 AD", title: "Vijayanagara Restoration", description: "Arya Natha Mudaliar restores the temple and establishes foundation for the Thousand Pillar Hall." },
      { year: "1623 AD", title: "Nayak Golden Architecture", description: "King Thirumalai Nayak builds the Vasantha Mandapam and completes towering outer gopurams." },
      { year: "1995 AD", title: "Grand Kumbhabhishekam", description: "Elaborate multi-day temple reconsecration ceremony attended by over 1 million devotees." },
    ],
  },
  {
    slug: "mysore-palace",
    name: "Mysore Palace (Amba Vilas)",
    city: "Mysuru",
    state: "Karnataka",
    latitude: 12.3051,
    longitude: 76.6551,
    category: "PALACE",
    shortDescription: "Spectacular Indo-Saracenic royal seat of the Wadiyar dynasty, illuminated by 100,000 bulbs during Dasara festivities.",
    history: "The Palace of Mysore is one of India's most visited architectural landmarks. Built by the British architect Henry Irwin after the old wooden palace burned down in 1897, the new Amba Vilas Palace blends Indo-Saracenic, Rajput, Hindu, and Gothic styles. Its interior features carved mahogany ceilings, Belgian stained-glass skylights, glazed ceramic floor tiles, and the golden royal throne (Chinnada Simhasana) displayed during Navaratri.",
    builtYear: "1912 AD",
    dynasty: "Wadiyar Dynasty (Maharaja Krishnaraja Wadiyar IV)",
    isUnesco: false,
    openingTime: "10:00 AM",
    closingTime: "05:30 PM",
    maxCapacity: 6000,
    imageUrl: "https://images.unsplash.com/photo-1580619305218-8423a7ef79b4?auto=format&fit=crop&w=1200&q=80",
    wheelchairAccess: true,
    rampAvailable: true,
    accessibleRestroom: true,
    parking: true,
    drinkingWater: true,
    seatingAreas: true,
    strollerFriendly: true,
    accessibilityNotes: "Elevator access to upper residential gallery; complimentary wheelchairs provided at South Gate.",
    tickets: [
      { name: "Indian Adult Pass", price: 100 },
      { name: "Foreign Tourist Pass", price: 300 },
      { name: "Student Pass (with ID)", price: 50 },
      { name: "Child (Under 10)", price: 0 },
    ],
    events: [
      { year: "1897 AD", title: "Wooden Palace Fire", description: "Historic wooden palace consumed by fire during royal wedding festivities of Princess Jayalakshammanni." },
      { year: "1897 AD", title: "Henry Irwin Commissioned", description: "Queen Regent Maharani Vani Vilas Sannidhana commissions British architect Henry Irwin to design grand fireproof palace." },
      { year: "1912 AD", title: "Royal Inauguration", description: "Maharaja Krishnaraja Wadiyar IV completes construction at total cost of Rs 41.4 lakh." },
      { year: "1940 AD", title: "Public Durbar Hall Expansion", description: "Expansion of public council chambers with Belgian stained glass peacock motifs." },
    ],
  },
  {
    slug: "sanchi-stupa",
    name: "Sanchi Stupa (Great Stupa)",
    city: "Raisen",
    state: "Madhya Pradesh",
    latitude: 23.4795,
    longitude: 77.7397,
    category: "MONUMENT",
    shortDescription: "Ancient Buddhist stone monument commissioned by Emperor Ashoka, preserving sacred relics beneath a hemispherical dome.",
    history: "The Great Stupa at Sanchi is one of the oldest stone structures in India and an indispensable monument of Indian architecture. Originally commissioned by the Mauryan Emperor Ashoka in the 3rd century BCE, its core is a simple hemispherical brick structure built over relics of the Buddha. In the 1st century BCE under the Satavahanas, four elaborately carved stone ceremonial gateways (toranas) and a balustrade were added depicting Jataka parables.",
    builtYear: "250 BC",
    dynasty: "Maurya Empire (Emperor Ashoka) & Satavahana Dynasty",
    isUnesco: true,
    openingTime: "06:30 AM",
    closingTime: "06:30 PM",
    maxCapacity: 3000,
    imageUrl: "https://images.unsplash.com/photo-1590766940554-634a7ed41450?auto=format&fit=crop&w=1200&q=80",
    wheelchairAccess: true,
    rampAvailable: true,
    accessibleRestroom: true,
    parking: true,
    drinkingWater: true,
    seatingAreas: true,
    strollerFriendly: true,
    accessibilityNotes: "Graded stone pathways surround Great Stupa 1; gentle slope connects parking to monument courtyard.",
    tickets: [
      { name: "Indian Citizen Entry", price: 40 },
      { name: "Foreign Tourist Pass", price: 600 },
      { name: "ASI Museum Entry", price: 25 },
      { name: "Child (Under 15)", price: 0 },
    ],
    events: [
      { year: "250 BC", title: "Ashoka Erects Brick Stupa", description: "Emperor Ashoka distributes Buddha relics and erects hemispherical stupa with polished stone pillar." },
      { year: "185 BC", title: "Sunga Expansion", description: "Stupa encased in stone slabs, doubling original diameter, and crowned with stone umbrella chhatra." },
      { year: "70 BC", title: "Torana Gateways Carved", description: "Satavahana ivory carvers of Vidisha sculpt four elaborate torana ceremonial gateways." },
      { year: "1818 AD", title: "General Taylor Rediscovery", description: "British cavalry officer General Taylor discovers forgotten ruins untouched on Sanchi hilltop." },
      { year: "1989 AD", title: "UNESCO World Heritage Inscription", description: "Recognized as oldest intact Buddhist sanctuary and foundation of Indian monumental art." },
    ],
  },
  {
    slug: "elephanta-caves",
    name: "Elephanta Caves",
    city: "Mumbai",
    state: "Maharashtra",
    latitude: 18.9633,
    longitude: 72.9315,
    category: "MONUMENT",
    shortDescription: "Island cave temples carved out of solid basalt rock, featuring the colossal three-faced Sadashiva (Trimurti) sculpture.",
    history: "Located on Elephanta Island in Mumbai Harbour, this UNESCO World Heritage Site consists of rock-cut temples dating between the 5th and 6th centuries CE. Cave 1 (The Great Cave) is a 39-meter square hypostyle rock hall featuring monumental relief panels celebrating Lord Shiva. The centerpiece is the 6-meter-high Trimurti sculpture, depicting Shiva as the Creator (Aghora), Preserver (Tatpurusha), and Destroyer (Vamadeva).",
    builtYear: "550 AD",
    dynasty: "Kalachuri & Rashtrakuta Dynasties",
    isUnesco: true,
    openingTime: "09:00 AM",
    closingTime: "05:30 PM",
    maxCapacity: 3000,
    imageUrl: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80",
    wheelchairAccess: false,
    rampAvailable: false,
    accessibleRestroom: true,
    parking: false,
    drinkingWater: true,
    seatingAreas: true,
    strollerFriendly: false,
    accessibilityNotes: "Requires ferry from Gateway of India; 120 stone steps up island hill with palanquin chair carriers available.",
    tickets: [
      { name: "Indian Citizen Entry", price: 40 },
      { name: "Foreign Tourist Pass", price: 600 },
      { name: "Ferry Round-Trip Token", price: 260 },
      { name: "Child (Under 15)", price: 0 },
    ],
    events: [
      { year: "550 AD", title: "Excavation under Kalachuris", description: "Basalt rock face carved into grand Shaivite hypostyle hall with lingam sanctum." },
      { year: "1534 AD", title: "Portuguese Arrival", description: "Portuguese mariners name the island Elephanta after sighting a colossal monolithic basalt elephant." },
      { year: "1864 AD", title: "Rock Elephant Relocated", description: "Damaged basalt elephant moved to Victoria Gardens (Jijamata Udyan) in Mumbai." },
      { year: "1987 AD", title: "UNESCO World Heritage Recognition", description: "Inscribed on UNESCO list for superlative Indian rock-cut sculptural art." },
    ],
  },
  {
    slug: "modhera-sun-temple",
    name: "Sun Temple, Modhera",
    city: "Mehsana",
    state: "Gujarat",
    latitude: 23.5835,
    longitude: 72.1331,
    category: "TEMPLE",
    shortDescription: "Exquisite 11th-century Solanki temple dedicated to Surya, paired with the stepped sacred water reservoir Surya Kund.",
    history: "Situated on the bank of the river Pushpavati in Gujarat, the Sun Temple at Modhera was constructed in 1026 CE by King Bhima I of the Chaulukya (Solanki) dynasty. Built on the Tropic of Cancer, the sanctum was engineered so that during the equinoxes, the first rays of the rising sun illuminated the diamond-encrusted crown of the gold idol of Surya. The temple complex comprises the Gudhamandapa (shrine hall), Sabhamandapa (assembly hall), and the magnificent stepped reservoir Surya Kund.",
    builtYear: "1026 AD",
    dynasty: "Chaulukya (Solanki) Dynasty (King Bhima I)",
    isUnesco: true,
    openingTime: "07:00 AM",
    closingTime: "06:00 PM",
    maxCapacity: 3200,
    imageUrl: "https://images.unsplash.com/photo-1600100397608-f010f4439c0d?auto=format&fit=crop&w=1200&q=80",
    wheelchairAccess: true,
    rampAvailable: true,
    accessibleRestroom: true,
    parking: true,
    drinkingWater: true,
    seatingAreas: true,
    strollerFriendly: true,
    accessibilityNotes: "Graded stone pathways lead to Sabhamandapa; steppes of Surya Kund require manual step navigation.",
    tickets: [
      { name: "Indian Citizen Entry", price: 25 },
      { name: "Foreign Tourist Pass", price: 300 },
      { name: "Night Sound & Light Show", price: 50 },
      { name: "Child (Under 15)", price: 0 },
    ],
    events: [
      { year: "1026 AD", title: "Commissioned by King Bhima I", description: "Construction begun along the Tropic of Cancer following Solanki architectural golden age." },
      { year: "1299 AD", title: "Alauddin Khalji Expedition", description: "Forces of Delhi Sultanate damage the upper superstructure and desecrate the gold idol." },
      { year: "1960 AD", title: "ASI Restoration Program", description: "Archaeological Survey of India secures the 52 carved pillars and stabilizes Surya Kund water tank." },
      { year: "2022 AD", title: "First Solar-Powered Heritage Site", description: "Modhera declared India's first 24x7 solar-powered village with 3D solar projection mapping at the temple." },
    ],
  },
];

async function main() {
  console.log("🚀 Seeding 8 additional iconic Indian Heritage Sites...");

  // Generate date strings for next 7 days
  const now = new Date();
  const next7Days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    next7Days.push(d.toISOString().split("T")[0]);
  }

  const slotTimes = [
    { start: "06:00 AM", end: "08:30 AM", capacity: 400 },
    { start: "08:30 AM", end: "11:00 AM", capacity: 600 },
    { start: "11:00 AM", end: "01:30 PM", capacity: 700 },
    { start: "01:30 PM", end: "04:00 PM", capacity: 650 },
    { start: "04:00 PM", end: "06:30 PM", capacity: 550 },
  ];

  for (const siteData of additionalSites) {
    const existing = await prisma.site.findUnique({
      where: { slug: siteData.slug },
    });

    if (existing) {
      console.log(`ℹ️ ${siteData.name} already exists, skipping creation.`);
      continue;
    }

    // 1. Create Site
    const site = await prisma.site.create({
      data: {
        slug: siteData.slug,
        name: siteData.name,
        city: siteData.city,
        state: siteData.state,
        latitude: siteData.latitude,
        longitude: siteData.longitude,
        category: siteData.category,
        shortDescription: siteData.shortDescription,
        history: siteData.history,
        builtYear: siteData.builtYear,
        dynasty: siteData.dynasty,
        isUnesco: siteData.isUnesco,
        openingTime: siteData.openingTime,
        closingTime: siteData.closingTime,
        maxCapacity: siteData.maxCapacity,
        imageUrl: siteData.imageUrl,
        wheelchairAccess: siteData.wheelchairAccess,
        rampAvailable: siteData.rampAvailable,
        accessibleRestroom: siteData.accessibleRestroom,
        parking: siteData.parking,
        drinkingWater: siteData.drinkingWater,
        seatingAreas: siteData.seatingAreas,
        strollerFriendly: siteData.strollerFriendly,
        accessibilityNotes: siteData.accessibilityNotes,
        dataMode: "HYBRID",
      },
    });

    console.log(`✅ Created destination: ${site.name} (ID: ${site.id})`);

    // 2. Create Ticket Types
    for (const t of siteData.tickets) {
      await prisma.ticketType.create({
        data: {
          siteId: site.id,
          name: t.name,
          price: t.price,
        },
      });
    }

    // 3. Create History Events
    for (const e of siteData.events) {
      await prisma.historyEvent.create({
        data: {
          siteId: site.id,
          year: e.year,
          title: e.title,
          description: e.description,
        },
      });
    }

    // 4. Create Time Slots for Next 7 Days
    for (const dateStr of next7Days) {
      for (const st of slotTimes) {
        const bookedCount = Math.floor(st.capacity * (0.2 + Math.random() * 0.45));
        const checkedInCount = Math.floor(bookedCount * 0.85);

        await prisma.timeSlot.create({
          data: {
            siteId: site.id,
            date: dateStr,
            startTime: st.start,
            endTime: st.end,
            capacity: st.capacity,
            booked: bookedCount,
            checkedIn: checkedInCount,
          },
        });
      }
    }

    // 5. Seed 90 Days of Hourly CrowdHistory for Model Accuracy
    console.log(`📊 Generating 90-day crowd history for ${site.name}...`);
    const historyRows = [];
    const baseDate = new Date();

    for (let dayOffset = 90; dayOffset >= 1; dayOffset--) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() - dayOffset);
      const dateStr = d.toISOString().split("T")[0];
      const dayOfWeek = d.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const isHoliday = Math.random() < 0.08;

      for (let hour = 8; hour <= 18; hour++) {
        // Bell-curve peaking at hour 12-13
        const hourFactor = Math.sin(((hour - 7) / 12) * Math.PI);
        let occupancyPercent = Math.round(hourFactor * (site.maxCapacity * 0.65) / site.maxCapacity * 100);

        if (isWeekend) occupancyPercent = Math.round(occupancyPercent * 1.35);
        if (isHoliday) occupancyPercent = Math.round(occupancyPercent * 1.40);
        occupancyPercent = Math.min(95, Math.max(10, occupancyPercent + Math.floor(Math.random() * 8) - 4));

        historyRows.push({
          siteId: site.id,
          date: dateStr,
          hour,
          dayOfWeek,
          isWeekend,
          isHoliday,
          season: "Winter",
          temperature: 24.5 + Math.floor(Math.random() * 4),
          rain: 0,
          occupancy: Math.round((occupancyPercent / 100) * site.maxCapacity),
          occupancyPercent,
          isDemo: true,
        });
      }
    }

    // Bulk insert history records
    await prisma.crowdHistory.createMany({
      data: historyRows,
    });

    console.log(`✨ Successfully seeded ${site.name} with ${historyRows.length} history records.`);
  }

  console.log("🎉 All 8 additional monuments seeded successfully! Total platform destinations now: 16.");
}

main()
  .catch((e) => {
    console.error("Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
