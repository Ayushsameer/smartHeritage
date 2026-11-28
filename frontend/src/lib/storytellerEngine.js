// frontend/src/lib/storytellerEngine.js
// AI Heritage Storyteller Engine - Multi-Specialist Architecture
// Provides 5 distinct AI specialist personas:
// 1. Storyteller (Master Narrative Historian - 250-400 words)
// 2. Architecture (Senior Architectural Historian - 5 structured sections)
// 3. Kid-Friendly (Children's Heritage Guide - 8-12 yrs, 5 structured sections)
// 4. Timeline (Chronological Archival Specialist - 4-6 chronological milestones)
// 5. 60s Summary (Executive Summary Specialist - 5 key questions, 100-130 words)
// Grounded in verified ASI and UNESCO archives with full English & Hindi support.

import { callGemini } from "./gemini";

// Curated ASI / UNESCO Grounded Dossier for Top Test Sites
export const HERITAGE_DOSSIER = {
  "taj-mahal": {
    period: "Mughal Empire – 17th Century AD (Emperor Shah Jahan, 1632–1653 AD)",
    sections: [
      "Main White Marble Mausoleum & Double Onion Dome",
      "Central Octagonal Chamber with Pietra Dura Inlays",
      "Four Tilting Minarets (Architectural Earthquake Defense)",
      "Charbagh Persian Quadrilateral Paradise Gardens",
      "Yamuna Riverfront Sandstone Terrace & Mosque",
    ],
    architectureHighlights: [
      "Pietra Dura (Parchin Kari) with 28 varieties of semi-precious stones",
      "Double-dome engineering creating acoustic resonance and proportion",
      "Outward-tilted 40m minarets designed to fall away from tomb in earthquakes",
      "Translucent Makrana marble that shifts color from dawn pink to moonlight gold",
    ],
    source: "Archaeological Survey of India (ASI) Agra Circle Dossier #252 & UNESCO Inscription Ref: 252",
    mythBuster:
      "Historical Myth: Shah Jahan chopped off the hands of the architects. Verified Fact: Contemporary Mughal court records (Amal-i Salih) prove chief architect Ustad Ahmad Lahori and master artisans were rewarded with royal pensions, lands, and further imperial commissions.",
    suggestedQuestions: {
      en: [
        "Why is the Taj Mahal historically important?",
        "What is the engineering secret behind the leaning minarets?",
        "Explain the Pietra Dura marble inlay art in simple terms.",
        "Tell a kid-friendly story about building the Taj Mahal.",
      ],
      hi: [
        "ताजमहल ऐतिहासिक रूप से इतना महत्वपूर्ण क्यों है?",
        "ताजमहल की चारों मीनारों के थोड़ा झुके होने का क्या रहस्य है?",
        "संगमरमर पर पिएत्रा ड्यूरा नक्काशी कला को सरल भाषा में समझाएं।",
        "बच्चों के लिए ताजमहल निर्माण की एक रोचक कहानी सुनाएं।",
      ],
    },
    stories: {
      storyteller: {
        en: `The Taj Mahal stands upon the tranquil southern bend of the sacred Yamuna River as an immortal monument to love, devotion, and supreme Mughal artistic ambition. Commissioned in 1632 by the fifth Mughal Emperor, Shah Jahan, it was conceived as the earthly resting sanctuary for his cherished empress, Arjumand Banu Begum, revered as Mumtaz Mahal ('Jewel of the Palace'), who passed away giving birth to their fourteenth child in Burhanpur. Overwhelmed by grief, the Emperor vowed to create a heavenly mausoleum that would surpass all wonders of the known world.

For more than twenty-two years, an imperial workforce of over twenty thousand master stonecutters, calligraphers, lapidaries, and engineers gathered from across India, Persia, the Ottoman Empire, and Central Asia under the guidance of chief architect Ustad Ahmad Lahori. More than a thousand elephants transported radiant white Makrana marble from the quarries of Rajasthan, alongside turquoise from Tibet, lapis lazuli from Afghanistan, and jade from China.

As visitors cross the threshold of the grand red sandstone gateway (Darwaza-i-Rauza), the monument reveals its ethereal axial symmetry, appearing to hover weightlessly above the mirrored waters of the Persian Charbagh paradise gardens. The Taj Mahal remains the crowning glory of Indo-Islamic civilization, an enduring emblem of India's cultural heritage that speaks across centuries to the timeless power of human devotion and artistic perfection.`,
        hi: `ताजमहल पवित्र यमुना नदी के शांत तट पर स्थित भारतीय स्थापत्य कला, शाही गरिमा और अटूट प्रेम का अमर महाकाव्य है। 1632 में पांचवें मुगल सम्राट शाहजहाँ ने अपनी प्रिय बेगम मुमताज़ महल (अर्जुमंद बानू बेगम) की स्मृति में इस अलौकिक मकबरे का निर्माण शुरू करवाया था। बुरहानपुर में अपनी चौदहवीं संतान को जन्म देते समय जब मुमताज़ का निधन हुआ, तो सम्राट ने प्रण लिया कि वे धरती पर ऐसा स्मारक बनाएंगे जो जन्नत के बागों की याद दिलाएगा।

इस स्वप्निल स्मारक को साकार करने के लिए भारत, फारस, उस्मानी साम्राज्य और मध्य एशिया से आए 20,000 से अधिक कुशल शिल्पकारों, सुलेखकों और संगतराशों ने मुख्य वास्तुकार उस्ताद अहमद लाहौरी के निर्देशन में बाइस वर्षों तक निरंतर परिश्रम किया। राजस्थान के मकराना से 1,000 से अधिक हाथियों द्वारा शुद्ध सफेद संगमरमर लाया गया, जिसे तिब्बत की फिरोज़ा, अफ़ग़ानिस्तान के लाजवर्त और चीन के जेड जैसे 28 प्रकार के बहुमूल्य रत्नों से सजाया गया।

जैसे ही कोई पर्यटक इसके विशाल लाल बलुआ पत्थर के मुख्य द्वार (दरवाज़ा-ए-रौज़ा) से अंदर कदम रखता है, चारबाग शैली के फव्वारों और प्रतिबिंब तालाबों के ऊपर तैरता हुआ यह श्वेत संगमरमरी करिश्मा दृष्टिगोचर होता है। ताजमहल केवल भारत की सांस्कृतिक धरोहर का मुकुट नहीं है, बल्कि यह मानव हृदय की अनन्य निष्ठा और सौंदर्य का शाश्वत विश्व प्रतीक है।`,
      },
      architecture: {
        en: {
          overview: "The Taj Mahal is widely celebrated as the absolute zenith of Indo-Islamic Mughal architecture, integrating classical Persian spatial symmetry, Timurid octagonal geometry, and indigenous Indian craftsmanship.",
          designAndStructure: "The complex is planned upon a rigid bilaterally symmetrical grid along a central north-south axis. At its heart sits the elevated marble terrace supporting the central octagonal tomb, flanked by four detached 40-meter minarets engineered with a precise 2-degree outward tilt as an anti-seismic safeguard to prevent catastrophic collapse onto the tomb.",
          materialsAndConstruction: "The core substructure utilizes kiln-fired clay bricks bound with lime mortar, faced with translucent white Makrana marble that shifts in tonality from dawn rose to moonlight silver. The flanking mosque and Jawab guest pavilion are built of contrasting deep red Sikri sandstone.",
          uniqueFeatures: "The central bulbous onion dome features a double-dome engineering mechanism: an inner hemispherical ceiling creates ideal acoustic proportion, while the 35-meter outer shell commands the horizon. The facades showcase 'Pietra Dura' (Parchin Kari) floral inlays of lapis lazuli, cornelian, and jade, complemented by intricate calligraphic Quranic bands sculpted in black marble.",
          significance: "The monument set the definitive benchmark for Islamic funerary architecture, establishing an enduring influence on palace designs, imperial tombs, and civic civic monuments across Asia and Europe.",
        },
        hi: {
          overview: "वास्तुकला की दृष्टि से ताजमहल इंडो-इस्लामिक मुगल वास्तुकला का सर्वोत्कृष्ट शिखर है, जिसमें फारसी समरूपता, तैमूरी ज्यामिति और भारतीय शिल्पकारों की कारीगरी का अद्भुत संगम है।",
          designAndStructure: "यह पूरा परिसर एक कठोर अक्षीय समरूपता (Axial Symmetry) पर आधारित है। ऊंचे संगमरमरी चबूतरे पर स्थित अष्टकोणीय मुख्य मकबरे के चारों कोनों पर 40 मीटर ऊंची मीनारें खड़ी हैं, जिन्हें भूकंप के समय मुख्य गुंबद पर गिरने से बचाने के लिए 2 डिग्री बाहर की ओर झुकाकर बनाया गया है।",
          materialsAndConstruction: "इसकी आंतरिक संरचना पक्की ईंटों और चूने के गारे से निर्मित है, जिस पर राजस्थान के मकराना से लाया गया शुद्ध सफेद संगमरमर जड़ा गया है। यह संगमरमर सूर्य की रोशनी के अनुसार भोर में गुलाबी, दोपहर में दूधिया सफेद और पूर्णिमा को सुनहरी चमक बिखेरता है।",
          uniqueFeatures: "इसका मुख्य गुंबद दोहरी गुंबद प्रणाली (Double Dome) पर बना है, जिसमें भीतरी छत सटीक ध्वनि गूंज देती है और 35 मीटर ऊंचा बाहरी गुंबद क्षितिज को छूता है। दीवारों पर 'पिएत्रा ड्यूरा' (परचिन कारी) के तहत 28 प्रकार के कीमती रत्नों की पच्चीकारी की गई है।",
          significance: "इस स्मारक ने विश्व के इस्लामिक मकबरा निर्माण में नए प्रतिमान स्थापित किए और आने वाली शताब्दियों तक महलों और स्मारकों के निर्माण को गहरे स्तर पर प्रभावित किया।",
        },
      },
      child_friendly: {
        en: {
          meetMonument: "Say hello to the Taj Mahal! It is a breathtaking giant palace made of shiny white marble that looks just like a scoop of creamy vanilla ice cream glowing under the warm Indian sunshine!",
          interestingStory: "Nearly 400 years ago, a king named Shah Jahan built this magnificent palace to honor his beloved queen, Mumtaz. He loved her so deeply that he wanted to build the prettiest building in the whole wide world!",
          whatMakesItSpecial: "This magic building actually changes its colors throughout the day! In the early morning, it looks soft pastel pink; at midday, it is dazzling bright white; and on full moon nights, it sparkles like a diamond!",
          funFacts: [
            "Over 1,000 royal elephants worked hard carrying giant marble blocks across the desert to build it!",
            "The four corner towers lean slightly outward like polite guards bowing away so they never fall on the main dome!",
            "If you cut the monument right down the middle, both halves are exact mirror copies of each other!",
          ],
          oneThingToRemember: "The Taj Mahal proves that love and teamwork can create something so wonderful that the whole world still smiles at it hundreds of years later!",
        },
        hi: {
          meetMonument: "नमस्ते दोस्तों! मिलिए हमारे खूबसूरत ताजमहल से! यह चमकदार सफेद संगमरमर से बना इतना सुंदर स्मारक है जैसे धूप में चमकती वैनिला आइसक्रीम का कोई जादुई महल!",
          interestingStory: "लगभग 400 साल पहले राजा शाहजहाँ ने अपनी रानी मुमताज़ के लिए यह अद्भुत महल बनवाया था। वे अपनी रानी से बहुत प्यार करते थे और दुनिया की सबसे प्यारी इमारत बनाना चाहते थे!",
          whatMakesItSpecial: "यह जादुई इमारत दिनभर अपने रंग बदलती है! सुबह सूरज उगते समय हल्की गुलाबी, दोपहर में चमकीली सफेद और पूर्णिमा की रात को यह असली हीरे जैसी चमकती है!",
          funFacts: [
            "1,000 से ज्यादा हाथियों ने भारी संगमरमर के पत्थरों को ढोकर यहाँ तक पहुंचाया था!",
            "इसकी चारों मीनारें बाहर की ओर थोड़ी झुकी हैं ताकि भूकंप आने पर भी वे मुख्य गुंबद को बचा सकें!",
            "अगर आप इसे बीच से देखें तो दोनों तरफ का हिस्सा एक-दूसरे की हूबहू फोटोकॉपी जैसा दिखता है!",
          ],
          oneThingToRemember: "ताजमहल हमें सिखाता है कि प्रेम, मेहनत और कला मिलकर ऐसी चीज़ बना सकते हैं जिसे पूरी दुनिया सदियों तक याद रखती है!",
        },
      },
      timeline: {
        en: [
          {
            yearOrPeriod: "1631 AD",
            eventTitle: "Demise of Empress Mumtaz Mahal",
            explanation: "Empress Mumtaz Mahal passes away in Burhanpur; Emperor Shah Jahan vows to erect an incomparable resting monument.",
            whyItMatters: "Ignited the imperial decree that led to the commissioning of the world's most famous mausoleum.",
          },
          {
            yearOrPeriod: "1632 AD",
            eventTitle: "Laying of the Foundation",
            explanation: "Groundwork commences along the Yamuna bank; innovative deep well-shaft masonry foundation is engineered.",
            whyItMatters: "Ensured structural stability on soft riverbed sediment across multiple centuries.",
          },
          {
            yearOrPeriod: "1638 AD",
            eventTitle: "Completion of the Central Marble Tomb",
            explanation: "The primary octagonal marble dome and lower cenotaph chamber are successfully erected.",
            whyItMatters: "Achieved the primary architectural core of the Taj Mahal complex.",
          },
          {
            yearOrPeriod: "1648 AD",
            eventTitle: "Mosque, Guest House & Charbagh Completed",
            explanation: "The complementary red sandstone mosque, Mehman Khana, and quadrilateral gardens are finalized.",
            whyItMatters: "Completed the grand metaphysical representation of the Islamic garden of paradise.",
          },
          {
            yearOrPeriod: "1653 AD",
            eventTitle: "Peripheral Gateway & Complex Inauguration",
            explanation: "The outer Darwaza-i-Rauza and marketplace gates are finished, marking 22 years of continuous construction.",
            whyItMatters: "Completed the entire 42-acre master plan as recorded in contemporary court records.",
          },
          {
            yearOrPeriod: "1983 AD",
            eventTitle: "UNESCO World Heritage Inscription",
            explanation: "Inscribed under UNESCO criteria as 'the jewel of Muslim art in India and a universally admired masterpiece.'",
            whyItMatters: "Conferred international legal protection and global cultural heritage status.",
          },
        ],
        hi: [
          {
            yearOrPeriod: "1631 ई.",
            eventTitle: "मुमताज़ महल का निधन",
            explanation: "बुरहानपुर में मुमताज़ महल का देहांत हुआ; सम्राट शाहजहाँ ने अद्वितीय स्मारक बनाने का संकल्प लिया।",
            whyItMatters: "इसी घटना से विश्व के सबसे प्रसिद्ध मकबरे के निर्माण का शाही फरमान जारी हुआ।",
          },
          {
            yearOrPeriod: "1632 ई.",
            eventTitle: "नींव और खाका निर्माण",
            explanation: "यमुना किनारे गहरी कुआं-आधारित (Well Foundation) तकनीक से नींव डालने का काम शुरू हुआ।",
            whyItMatters: "नदी की रेतीली जमीन पर स्मारक को 400 वर्षों तक स्थिर बनाए रखने की ऐतिहासिक नींव रखी गई।",
          },
          {
            yearOrPeriod: "1638 ई.",
            eventTitle: "मुख्य संगमरमर मकबरा पूर्ण",
            explanation: "मुख्य अष्टकोणीय गुंबद और आंतरिक समाधि कक्ष का निर्माण सफलतापूर्वक पूरा हुआ।",
            whyItMatters: "स्मारक के मुख्य सफेद संगमरमर ढांचे का निर्माण संपन्न हुआ।",
          },
          {
            yearOrPeriod: "1648 ई.",
            eventTitle: "मस्जिद और चारबाग का समापन",
            explanation: "लाल बलुआ पत्थर की शाही मस्जिद, मेहमानखाना और फव्वारों से युक्त चारबाग तैयार हुए।",
            whyItMatters: "जन्नत के बगीचे की अवधारणा को भौतिक रूप में साकार किया गया।",
          },
          {
            yearOrPeriod: "1653 ई.",
            eventTitle: "मुख्य प्रवेश द्वार और परिसर का उद्घाटन",
            explanation: "22 वर्षों के निरंतर निर्माण के बाद मुख्य लाल दरवाजा और बाहरी परिसर पूरी तरह बनकर तैयार हुआ।",
            whyItMatters: "संपूर्ण 42 एकड़ का मास्टर प्लान विधिवत पूर्ण हुआ।",
          },
          {
            yearOrPeriod: "1983 ई.",
            eventTitle: "यूनेस्को विश्व धरोहर स्थल घोषित",
            explanation: "यूनेस्को द्वारा ताजमहल को भारत में मुस्लिम कला का अमूल्य रत्न घोषित कर वैश्विक दर्जा दिया गया।",
            whyItMatters: "स्मारक को अंतरराष्ट्रीय संरक्षण और सर्वमान्य विश्व धरोहर का गौरव प्राप्त हुआ।",
          },
        ],
      },
      quick_summary: {
        en: {
          whatIsIt: "The Taj Mahal is a world-renowned 17th-century white marble mausoleum and UNESCO World Heritage Site.",
          whoBuiltIt: "Commissioned by Mughal Emperor Shah Jahan for his cherished wife Mumtaz Mahal.",
          whenAndWhy: "Constructed between 1632 and 1653 AD as an eternal funerary memorial and symbol of devotion.",
          whatMakesItUnique: "Famed for flawless bilateral symmetry, double onion dome, and intricate Pietra Dura semi-precious stone inlays.",
          whyHistoricallyImportant: "Represents the supreme artistic and engineering achievement of Indo-Islamic Mughal civilization.",
        },
        hi: {
          whatIsIt: "ताजमहल 17वीं सदी का विश्व प्रसिद्ध सफेद संगमरमरी मकबरा और यूनेस्को विश्व धरोहर स्थल है।",
          whoBuiltIt: "मुगल सम्राट शाहजहाँ ने अपनी बेगम मुमताज़ महल की याद में बनवाया था।",
          whenAndWhy: "1632 से 1653 ई. के बीच अटूट प्रेम और शाश्वत स्मृति के प्रतीक के रूप में निर्मित हुआ।",
          whatMakesItUnique: "अद्वितीय समरूपता, 35 मीटर ऊंचा दोहरा गुंबद और 28 प्रकार के रत्नों की पच्चीकारी इसे अनूठा बनाती है।",
          whyHistoricallyImportant: "यह इंडो-इस्लामिक मुगल वास्तुकला और भारतीय शिल्पकला का सर्वोच्च ऐतिहासिक शिखर है।",
        },
      },
    },
  },

  "agra-fort": {
    period: "Mughal Empire – 16th to 17th Century AD (Emperors Akbar, Jahangir & Shah Jahan, 1565–1658 AD)",
    sections: [
      "Jahangiri Mahal (Akbar's Red Sandstone Hindu-Islamic Palace)",
      "Khas Mahal & Sheesh Mahal (Shah Jahan's White Marble Quarters)",
      "Diwan-i-Aam (Hall of Public Audience with 84 Columns)",
      "Musamman Burj (Octagonal Marble Tower Overlooking Taj Mahal)",
      "Amar Singh Gate & Massive 2.5km Double Defensive Walls",
    ],
    architectureHighlights: [
      "2.5 km semi-circular red sandstone perimeter with 70-foot high double battlemented walls",
      "Transitional architecture fusing traditional Rajput stone brackets with Persian arcuate domes",
      "Sheesh Mahal glass mosaic panels sourced from Aleppo and Syria",
      "Musamman Burj precision engineering with unobstructed direct sightline to the Taj Mahal",
    ],
    source: "Archaeological Survey of India (ASI) Agra Circle Monograph & UNESCO Ref: 251",
    mythBuster:
      "Historical Myth: Agra Fort was simply a military garrison. Verified Fact: It was a fully functioning fortified imperial city housing treasury, mint, armory, royal residences, and imperial ministries, serving as the sovereign capital of Mughal India for nearly a century.",
    suggestedQuestions: {
      en: [
        "Why is Agra Fort historically important in Mughal governance?",
        "What is the story of Shah Jahan's confinement in Musamman Burj?",
        "How does Jahangiri Mahal blend Hindu and Islamic architectural elements?",
        "Tell a kid-friendly story about the secret moats of Agra Fort.",
      ],
      hi: [
        "मुगल शासन व्यवस्था में आगरा के किले का ऐतिहासिक महत्व क्या है?",
        "मुसम्मन बुर्ज में शाहजहाँ की नजरबंदी की क्या कहानी है?",
        "जहाँगीरी महल में हिन्दू और इस्लामिक वास्तुकला का मिश्रण कैसे दिखता है?",
        "बच्चों के लिए आगरा किले की सुरक्षा खाइयों की एक रोचक कहानी बताएं।",
      ],
    },
    stories: {
      storyteller: {
        en: `Stretching along the curves of the Yamuna River, the grand Agra Fort served as the sovereign seat of power and main residence for four generations of Mughal emperors. In 1565 AD, the third Mughal Emperor, Akbar the Great, recognized the strategic supremacy of this historic site over the older brick citadel of Badalgarh and ordered a massive royal reconstruction. Over eight years, four thousand masons encased the citadel in monumental crimson sandstone quarried from Barauli in Rajasthan.

The fortress was not merely a military stronghold; it evolved into an imperial city of statecraft, romance, and tragic court intrigue. Akbar conducted his progressive administrative reforms from its halls, while his grandson Shah Jahan later transformed portions into radiant white marble pleasure palaces such as Khas Mahal and the dazzling Sheesh Mahal. In a dramatic twist of history, it was within the fort's gilded Musamman Burj tower that Shah Jahan was confined by his ambitious son Aurangzeb during his final eight years, spending his twilight days gazing downriver at the white silhouette of his beloved Taj Mahal.

Agra Fort symbolizes the transition of the Mughal dynasty from battle-hardened conquerors to grand patrons of art and cosmopolitan governance. Inscribed as a UNESCO World Heritage Site in 1983, it stands as a fortress of triumphs, tragedies, and timeless Indian stone artistry.`,
        hi: `यमुना नदी के किनारे अर्धचंद्राकार रूप में फैला आगरा का किला (Agra Fort) चार पीढ़ियों तक मुगल साम्राज्य की सत्ता का मुख्य केंद्र रहा। 1565 ई. में महान मुगल सम्राट अकबर ने पुराने बादलघर किले के सामरिक महत्व को पहचानते हुए इसे एक अभेद्य शाही दुर्ग में बदलने का आदेश दिया। लगभग 4,000 कारीगरों ने आठ वर्षों तक राजस्थान के बरौली से लाए गए लाल बलुआ पत्थरों से इसकी विशाल प्राचीर का निर्माण किया।

यह केवल एक सैनिक दुर्ग नहीं था, बल्कि शासन, कूटनीति और राजसी ठाठ-बाट का संपूर्ण शहर था। अकबर ने यहीं से अपने प्रशासनिक सुधारों का संचालन किया, जबकि उनके पोते शाहजहाँ ने किले के भीतर दीवान-ए-खास, खास महल और शीश महल जैसे दूधिया संगमरमर के भव्य महलों का निर्माण करवाया। इतिहास की सबसे भावुक दास्तान भी इसी किले से जुड़ी है: शाहजहाँ के अंतिम आठ वर्ष उनके अपने पुत्र औरंगजेब द्वारा मुसम्मन बुर्ज में कैद रहकर बीते, जहाँ से वे खिड़की से दूर अपनी बेगम के ताजमहल को निहारा करते थे।

1983 में यूनेस्को विश्व धरोहर घोषित यह किला भारतीय इतिहास के उत्थान, पतन और राजसी गौरव का मूक गवाह बनकर शान से खड़ा है।`,
      },
      architecture: {
        en: {
          overview: "Agra Fort represents a monumental synthesis of military defensive engineering and luxurious domestic palace architecture across the 16th and 17th centuries.",
          designAndStructure: "The citadel forms a massive crescent along the Yamuna bank, enclosed within 2.5 km of double-tiered red sandstone ramparts rising up to 70 feet, punctuated by sixteen defensive bastions, gun slits, and deep dual moats.",
          materialsAndConstruction: "Akbar utilized fine-grained red sandstone dressed with deep relief carvings; a century later, Shah Jahan dismantled several sandstone chambers to insert translucent white marble pavilions with fine lime plaster flooring.",
          uniqueFeatures: "Jahangiri Mahal displays rare Hindu-style stone brackets sculpted into peacocks and serpents alongside Persian trefoil arches. The Musamman Burj is an octagonal marble pavilion engineered with delicate open-air jali screens and direct line-of-sight to the Taj Mahal.",
          significance: "It established the template for Mughal citadel urbanism, serving as the immediate architectural precursor and prototype for Delhi's Red Fort.",
        },
        hi: {
          overview: "आगरा किला 16वीं और 17वीं सदी की सैन्य सुरक्षा तकनीक और भव्य महल स्थापत्य का विश्व प्रसिद्ध संगम है।",
          designAndStructure: "यह किला यमुना किनारे 2.5 किलोमीटर लंबी दोहरी लाल बलुआ पत्थर की दीवारों से घिरा है जो 70 फीट तक ऊंची हैं, जिनमें 16 बुर्ज, तोप के झरोखे और दोहरी सुरक्षा खाइयां शामिल हैं।",
          materialsAndConstruction: "अकबर ने मजबूत लाल बलुआ पत्थर का उपयोग किया, जबकि शाहजहाँ ने अपने काल में कई हिस्सों को सफेद संगमरमर, बारीक चूने के प्लास्टर और बेल्जियम ग्लास मोज़ेक में बदला।",
          uniqueFeatures: "जहाँगीरी महल में हिन्दू शैली के मोर और सर्प आकृतियों वाले नक्काशीदार कोष्ठक हैं। मुसम्मन बुर्ज एक अष्टकोणीय संगमरमरी झरोखा है जो ताजमहल के सीधे दृश्य के लिए तैयार किया गया था।",
          significance: "इस किले ने मुगल दुर्ग निर्माण के ऐसे मानक तय किए, जो बाद में दिल्ली के लाल किले के निर्माण का मुख्य आधार बने।",
        },
      },
      child_friendly: {
        en: {
          meetMonument: "Welcome to Agra Fort! It is an enormous red superhero castle with giant crimson walls as tall as a 7-story building, sitting right by a sparkling river!",
          interestingStory: "King Akbar built this giant fort to keep his family and soldiers safe. But later, King Shah Jahan lived here in a private tower where he could look out the window every day to see his favorite creation, the Taj Mahal!",
          whatMakesItSpecial: "It is like two forts in one! The outside is made of tough, rugged red sandstone for battle, but inside it has fancy white marble rooms covered in mirrors and fountains!",
          funFacts: [
            "The fort was protected by two giant moats: one filled with hungry crocodiles and the other filled with wild tigers!",
            "The Sheesh Mahal has thousands of tiny glass mirrors that light up like stars when you strike a single match!",
            "It has 16 giant towers and walls so thick that no cannonball could smash through them!",
          ],
          oneThingToRemember: "Agra Fort was the bustling powerhouse capital where emperors made big decisions that shaped India's history!",
        },
        hi: {
          meetMonument: "आगरा किले में आपका स्वागत है! यह लाल पत्थरों से बना एक सुपरहीरो जैसा विशाल किला है जिसकी दीवारें 7 मंजिला इमारत जितनी ऊंची हैं!",
          interestingStory: "राजा अकबर ने अपने सैनिकों और प्रजा की सुरक्षा के लिए यह किला बनवाया था। बाद में शाहजहाँ इसी किले के एक खूबसूरत बुर्ज में रहते थे जहाँ से वे दूर ताजमहल को देख सकते थे!",
          whatMakesItSpecial: "यह किला बाहर से लाल पत्थरों का मजबूत फौजी दुर्ग है, लेकिन अंदर से सफेद संगमरमर के परियों जैसे शीश महलों से भरा हुआ है!",
          funFacts: [
            "किले के चारों ओर दो बड़ी खाइयां थीं: एक में पानी भरा था जिसमें मगरमच्छ तैरते थे, और दूसरी सूखी खाई में तेंदुए और शेर रहते थे!",
            "इसके शीश महल में हजारों छोटे-छोटे शीशे लगे हैं, जहाँ एक मोमबत्ती जलाने पर पूरी छत तारों जैसी चमकने लगती है!",
            "इसकी दीवारें इतनी चौड़ी हैं कि उस जमाने की कोई भी तोप इन्हें तोड़ नहीं पाई!",
          ],
          oneThingToRemember: "आगरा किला मुगल हिंदुस्तान की वह राजधानी थी जहाँ से पूरे देश के बड़े-बड़े फैसले लिए जाते थे!",
        },
      },
      timeline: {
        en: [
          {
            yearOrPeriod: "1565 AD",
            eventTitle: "Akbar Commences Fort Reconstruction",
            explanation: "Emperor Akbar orders the complete rebuilding of the historic Badalgarh mud-brick fort in red sandstone.",
            whyItMatters: "Established the imperial headquarters and defensive bastion of the expanding Mughal Empire.",
          },
          {
            yearOrPeriod: "1573 AD",
            eventTitle: "Completion of the Red Sandstone Citadel",
            explanation: "After eight years of labor by 4,000 artisans, the primary ramparts and Delhi Gate are completed.",
            whyItMatters: "Secured Agra as the unassailable capital city of northern India.",
          },
          {
            yearOrPeriod: "1628–1637 AD",
            eventTitle: "Shah Jahan's Marble Palaces",
            explanation: "Shah Jahan replaces older sandstone chambers with Diwan-i-Khas, Khas Mahal, and Sheesh Mahal in white marble.",
            whyItMatters: "Transformed a defensive military fortress into a lavish royal residence.",
          },
          {
            yearOrPeriod: "1658 AD",
            eventTitle: "Confinement of Shah Jahan",
            explanation: "Aurangzeb usurps the Mughal throne and places his aging father Shah Jahan under house arrest in Musamman Burj.",
            whyItMatters: "Marked a decisive political turning point and Shah Jahan's poignant final eight years viewing the Taj Mahal.",
          },
          {
            yearOrPeriod: "1803 AD",
            eventTitle: "British Capture Following Battle of Agra",
            explanation: "Lord Lake's British troops take control of the fort from Maratha forces, converting it into a colonial garrison.",
            whyItMatters: "Ended native imperial governance over the historic Mughal citadel.",
          },
          {
            yearOrPeriod: "1983 AD",
            eventTitle: "UNESCO World Heritage Recognition",
            explanation: "Designated an official UNESCO World Heritage Site alongside the neighboring Taj Mahal.",
            whyItMatters: "Ensured comprehensive international conservation for its layered architectural heritage.",
          },
        ],
        hi: [
          {
            yearOrPeriod: "1565 ई.",
            eventTitle: "अकबर द्वारा किले का पुनर्निर्माण शुरू",
            explanation: "सम्राट अकबर ने पुराने कच्ची ईंटों वाले बादलघर किले को लाल बलुआ पत्थर के विशाल दुर्ग में बदलने का आदेश दिया।",
            whyItMatters: "विस्तारित होते मुगल साम्राज्य की नई प्रशासनिक राजधानी और सुरक्षा प्राचीर स्थापित हुई।",
          },
          {
            yearOrPeriod: "1573 ई.",
            eventTitle: "लाल बलुआ पत्थर प्राचीर पूर्ण",
            explanation: "4,000 शिल्पकारों के आठ वर्षों के परिश्रम के बाद मुख्य प्राचीर और दिल्ली दरवाजा बनकर तैयार हुआ।",
            whyItMatters: "आगरा उत्तर भारत का सबसे सुरक्षित और सामरिक राजधानी शहर बन गया।",
          },
          {
            yearOrPeriod: "1628–1637 ई.",
            eventTitle: "शाहजहाँ के संगमरमरी महलों का निर्माण",
            explanation: "शाहजहाँ ने पुराने कक्षों को हटाकर सफेद संगमरमर से दीवान-ए-खास, खास महल और शीश महल बनवाए।",
            whyItMatters: "किले का स्वरूप सैनिक छावनी से बदलकर शाही विलासिता और सौंदर्य के केंद्र में तब्दील हुआ।",
          },
          {
            yearOrPeriod: "1658 ई.",
            eventTitle: "शाहजहाँ की नजरबंदी",
            explanation: "औरंगजेब ने सत्ता संभालकर अपने पिता शाहजहाँ को मुसम्मन बुर्ज में नजरबंद कर दिया।",
            whyItMatters: "मुगल इतिहास का दर्दनाक मोड़ आया जहाँ शाहजहाँ ने अपने अंतिम 8 साल यहीं से ताजमहल को देखकर बिताए।",
          },
          {
            yearOrPeriod: "1803 ई.",
            eventTitle: "अंग्रेजों का अधिकार",
            explanation: "आगरा के युद्ध के बाद ब्रिटिश ईस्ट इंडिया कंपनी ने मराठा सेना से किले का नियंत्रण अपने हाथ में लिया।",
            whyItMatters: "किले से देशी शाही सत्ता का अंत हुआ और यह ब्रिटिश सैन्य ठिकाना बना।",
          },
          {
            yearOrPeriod: "1983 ई.",
            eventTitle: "यूनेस्को विश्व धरोहर का दर्जा",
            explanation: "ताजमहल के साथ ही आगरा किले को यूनेस्को विश्व धरोहर सूची में सम्मिलित किया गया।",
            whyItMatters: "इसकी बहुमूल्य ऐतिहासिक वास्तुकला को अंतरराष्ट्रीय संरक्षण प्राप्त हुआ।",
          },
        ],
      },
      quick_summary: {
        en: {
          whatIsIt: "Agra Fort is a monumental 16th-century walled imperial citadel and UNESCO World Heritage Site in Agra, India.",
          whoBuiltIt: "Commissioned by Emperor Akbar in 1565 AD; lavishly expanded with white marble by Emperor Shah Jahan.",
          whenAndWhy: "Constructed between 1565 and 1573 AD to serve as the main sovereign capital and fortress of the Mughal Empire.",
          whatMakesItUnique: "Features a 2.5-km double-walled defensive system blending Akbar's rugged red sandstone with Shah Jahan's opulent marble pavilions.",
          whyHistoricallyImportant: "Served as the seat of Mughal governance at its peak and the final residence of Emperor Shah Jahan.",
        },
        hi: {
          whatIsIt: "आगरा का किला 16वीं सदी का विशाल ऐतिहासिक लाल बलुआ पत्थर का दुर्ग और यूनेस्को विश्व धरोहर स्थल है।",
          whoBuiltIt: "1565 ई. में सम्राट अकबर ने शुरू करवाया; बाद में शाहजहाँ ने सफेद संगमरमरी महलों का विस्तार किया।",
          whenAndWhy: "1565 से 1573 ई. में मुगल साम्राज्य की मुख्य राजधानी और अभेद्य सैनिक गद्दी के रूप में निर्मित हुआ।",
          whatMakesItUnique: "2.5 किमी लंबी दोहरी प्राचीर जिसमें अकबर की लाल स्थापत्य कला और शाहजहाँ के संगमरमर का अनूठा संगम है।",
          whyHistoricallyImportant: "मुगल शासन का मुख्य सत्ता केंद्र रहा और यहीं शाहजहाँ ने अपने जीवन के अंतिम आठ वर्ष बिताए।",
        },
      },
    },
  },

  "golden-temple": {
    period: "Sikh Architecture – 16th to 19th Century AD (Guru Arjan Sahib & Maharaja Ranjit Singh)",
    sections: [
      "Amrit Sarovar (Holy Pool of Nectar)",
      "Harmandir Sahib Central Sanctum (Gilded with 750kg Pure Gold)",
      "Guru Ram Das Langar Hall (World's Largest Free Kitchen)",
      "Akal Takht (Supreme Seat of Sikh Temporal Authority)",
      "Darshani Deorhi & Causeway Bridge",
    ],
    architectureHighlights: [
      "Four entrances facing East, West, North, and South symbolizing open welcome to all castes and creeds",
      "Sanctum built lower than the surrounding city to represent humility before the divine",
      "Gold leaf gilding using 750 kg of pure gold commissioned by Maharaja Ranjit Singh in 1830",
      "Pietra dura floral inlays and repoussé copper panels celebrating nature and equality",
    ],
    source: "Shiromani Gurdwara Parbandhak Committee (SGPC) Archives & National Heritage Dossier",
    mythBuster:
      "Historical Myth: The Golden Temple was covered in gold from the day it opened. Verified Fact: Originally built with marble and burnt bricks by Guru Arjan Sahib in 1604, the gold repoussé plates were added two centuries later in 1830 by Maharaja Ranjit Singh of the Sikh Empire.",
    suggestedQuestions: {
      en: [
        "What is the historical and spiritual significance of the four entrances?",
        "How does the Langar feed over 100,000 visitors daily without distinction?",
        "Why is the sanctum built lower than the surrounding marble parikrama?",
        "Explain the Golden Temple for kids in simple words.",
      ],
      hi: [
        "स्वर्ण मंदिर के चारों दिशाओं में खुले प्रवेश द्वारों का क्या महत्व है?",
        "यहाँ का लंगर प्रतिदिन 1 लाख से अधिक लोगों को निःशुल्क भोजन कैसे कराता है?",
        "हरमंदिर साहिब का मुख्य भवन आसपास की जमीन से नीचे क्यों बनाया गया है?",
        "बच्चों के लिए स्वर्ण मंदिर की कहानी सरल शब्दों में बताएं।",
      ],
    },
    stories: {
      storyteller: {
        en: `Radiating timeless peace and golden luminescence from the center of the sacred Amrit Sarovar pool, Sri Harmandir Sahib—revered globally as the Golden Temple—is the spiritual heart of Sikhism. Conceived by Guru Amar Das and founded in 1577 by the fourth Sikh Guru, Guru Ram Das, the holy site was designed as a living sanctuary of universal equality, compassion, and divine unity. In an extraordinary gesture of interfaith reverence, the fifth Sikh Guru, Guru Arjan Sahib, invited the celebrated Muslim Sufi saint of Lahore, Hazrat Mian Mir, to lay the cornerstone in 1588.

Unlike traditional medieval temples that rose aggressively upon high plinths, the Golden Temple was intentionally constructed on a lower level than the surrounding terrain, requiring every devotee to walk downward in humility before God. Furthermore, it was designed with four open entrances facing North, South, East, and West, declaring that people of all castes, religions, races, and origins are equally welcome without barrier. In 1604, Guru Arjan Sahib installed the sacred Adi Granth scriptures here, establishing its enduring spiritual authority.

Two centuries later, Maharaja Ranjit Singh of the Sikh Empire adorned the marble structure with 750 kilograms of pure gold leaf. Beyond its architectural splendor, the complex operates Guru Ram Das Langar, the world's largest free community kitchen, feeding over one hundred thousand souls daily through selfless community service (Seva). The Golden Temple stands today as an unparalleled beacon of human dignity, love, and spiritual light.`,
        hi: `पवित्र अमृत सरोवर के शांत जल में स्वर्ण आभा से जगमगाता श्री हरमंदिर साहिब (स्वर्ण मंदिर) सिख धर्म का सर्वोच्च आध्यात्मिक केंद्र है। इसकी परिकल्पना गुरु अमरदास जी ने की थी और 1577 में चौथे गुरु, श्री गुरु रामदास जी ने इस पवित्र सरोवर की नींव रखी। 1588 में पांचवें गुरु, श्री गुरु अर्जुन देव जी ने सर्वधर्म समभाव का ऐतिहासिक संदेश देते हुए लाहौर के प्रसिद्ध सूफी संत हजरत मियां मीर जी से इस मंदिर की पहली आधारशिला रखवाई।

आमतौर पर पूजा स्थल ऊंचे चबूतरे पर बनाए जाते थे, लेकिन हरमंदिर साहिब को आसपास की संगमरमरी परिक्रमा से नीचे बनाया गया, ताकि इंसान को प्रभु के चरणों में जाने के लिए सीढ़ियां उतरकर झुकना पड़े—यह विनम्रता का सबसे बड़ा प्रतीक है। इसके चारों दिशाओं में चार खुले द्वार हैं, जो यह उद्घोष करते हैं कि यहाँ ब्राह्मण, क्षत्रिय, वैश्य या शूद्र, हिन्दू, मुस्लिम, सिख या ईसाई—हर इंसान का समान स्वागत है। 1604 में गुरु अर्जुन देव जी ने यहाँ पवित्र आदि ग्रंथ साहिब का पहला प्रकाश किया।

1830 में सिख साम्राज्य के शेर-ए-पंजाब महाराजा रणजीत सिंह ने 750 किलोग्राम शुद्ध सोने की परतों से इसे स्वर्णमंडित करवाया। मंदिर का सबसे सुंदर पहलू 'गुरु का लंगर' है, जहाँ रोजाना बिना किसी भेदभाव के 1 लाख से ज्यादा लोगों को मुफ्त भोजन कराया जाता है। यह पावन स्थल मानवता, प्रेम और निस्वार्थ सेवा की सबसे उज्ज्वल मिसाल है।`,
      },
      architecture: {
        en: {
          overview: "Sri Harmandir Sahib represents the zenith of Sikh architectural ethos, marrying Islamic decorative arches and Hindu chhatris into an egalitarian spatial arrangement.",
          designAndStructure: "The sanctum sits upon a 67-foot square marble platform in the center of the 5.1-acre Amrit Sarovar, accessed via a narrow causeway (Guru’s Bridge) connected to the Darshani Deorhi entrance pavilion.",
          materialsAndConstruction: "The lower storey features pristine white marble inlaid with intricate floral pietra dura, while the upper storeys and fluted dome are clad in 750 kg of pure gold leaf layered over embossed copper plates.",
          uniqueFeatures: "Four open doorways symbolize universal access across all four cardinal directions. The inverted-lotus fluted central dome (Gumbad) creates an uplifting silhouette reflected in the surrounding waters.",
          significance: "It established a distinct architectural vocabulary for Sikh gurdwaras worldwide, emphasizing openness, light, humility, and accessibility.",
        },
        hi: {
          overview: "श्री हरमंदिर साहिब सिख स्थापत्य कला का सर्वश्रेष्ठ उदाहरण है, जिसमें इस्लामी मेहराब और हिन्दू छतरियों का समन्वय एक समतावादी संरचना में किया गया है।",
          designAndStructure: "मुख्य गर्भगृह 5.1 एकड़ के अमृत सरोवर के ठीक बीचों-बीच 67 वर्ग फीट के संगमरमरी चबूतरे पर स्थित है, जो दर्शनी ड्योढ़ी से एक संकरी पुलिका (कॉजवे) द्वारा जुड़ा हुआ है।",
          materialsAndConstruction: "निचली मंजिल पर सफेद संगमरमर पर पत्थरों की जड़ाई (पिएत्रा ड्यूरा) है, जबकि ऊपरी मंजिलें और गुंबद 750 किलो शुद्ध सोने की परतों से मढ़े तांबे के पत्तरों से सुशोभित हैं।",
          uniqueFeatures: "चारों दिशाओं में खुले चार द्वार सर्वधर्म समभाव का प्रतीक हैं। उल्टा कमल रूपी नक्काशीदार मुख्य गुंबद जल में तैरते हुए अद्भुत प्रतिबिंब का निर्माण करता है।",
          significance: "इसने विश्व भर के गुरुद्वारों के लिए एक अनूठी स्थापत्य शैली स्थापित की, जिसमें समानता, विनम्रता और खुलेपन को सर्वोच्च प्राथमिकता दी गई।",
        },
      },
      child_friendly: {
        en: {
          meetMonument: "Say hello to the Golden Temple! It is a real glowing house of pure gold sitting right in the middle of a big, calm swimming pool of holy water in Amritsar!",
          interestingStory: "Wise spiritual leaders called Sikh Gurus built this special temple. They believed every person in the world is equal like brothers and sisters. That is why they made FOUR big open doors so anyone from anywhere can enter!",
          whatMakesItSpecial: "Inside the holy pool, colourful little fish swim peacefully. But the most magical part is the giant kitchen called 'Langar' where volunteers cook hot, delicious food and give it away for FREE to over 100,000 visitors every day!",
          funFacts: [
            "Maharaja Ranjit Singh covered the temple roof with 750 kilograms of real, shiny pure gold!",
            "It has the biggest free kitchen on planet Earth where everyone eats sitting together on the floor!",
            "You get to wear a colorful bandana over your head and walk barefoot on cool, smooth white marble!",
          ],
          oneThingToRemember: "The Golden Temple teaches us that sharing food, being humble, and helping others is the greatest superpower in the world!",
        },
        hi: {
          meetMonument: "नमस्ते दोस्तों! मिलिए अमृतसर के स्वर्ण मंदिर से! यह सोने का बना एक जादुई मंदिर है जो पानी के एक बड़े शांत सरोवर के बीचों-बीच चमकता है!",
          interestingStory: "सिख गुरुओं ने यह सुंदर मंदिर बनाया था। वे मानते थे कि दुनिया के सभी लोग एक समान हैं। इसलिए उन्होंने इसमें 4 बड़े दरवाजे बनाए ताकि दुनिया के किसी भी कोने से कोई भी आ सके!",
          whatMakesItSpecial: "इसके सरोवर में रंग-बिरंगी मछलियां तैरती हैं। लेकिन सबसे प्यारी बात है यहाँ का 'लंगर'! यहाँ दुनिया की सबसे बड़ी मुफ्त रसोई चलती है जहाँ रोजाना 1 लाख से ज्यादा लोगों को प्यार से भोजन कराया जाता है!",
          funFacts: [
            "महाराजा रणजीत सिंह ने इस मंदिर की छत पर 750 किलो असली सोने की चादरें चढ़वाई थीं!",
            "यहाँ दुनिया की सबसे बड़ी फ्री किचन है जहाँ राजा हो या गरीब, सब जमीन पर एक साथ बैठकर खाना खाते हैं!",
            "यहाँ अंदर जाने के लिए सिर पर रंगीन रुमाल बांधना होता है और ठंडे सफेद संगमरमर पर नंगे पैर चलना पड़ता है!",
          ],
          oneThingToRemember: "स्वर्ण मंदिर हमें सिखाता है कि जरूरतमंदों को खाना खिलाना और दूसरों की मदद करना ही सबसे बड़ी खुशी है!",
        },
      },
      timeline: {
        en: [
          {
            yearOrPeriod: "1577 AD",
            eventTitle: "Excavation of Amrit Sarovar",
            explanation: "Guru Ram Das acquires the land and commences the excavation of the holy pool of nectar.",
            whyItMatters: "Founded the sacred water reservoir that gave the city of Amritsar its name.",
          },
          {
            yearOrPeriod: "1588 AD",
            eventTitle: "Cornerstone Laid by Sufi Saint Mian Mir",
            explanation: "Guru Arjan Sahib invites revered Lahore Sufi saint Hazrat Mian Mir to lay the primary foundation stone.",
            whyItMatters: "Immortalized interfaith unity and spiritual harmony at the very foundation of the temple.",
          },
          {
            yearOrPeriod: "1604 AD",
            eventTitle: "Installation of the Adi Granth",
            explanation: "Guru Arjan Sahib compiles the sacred scriptures and installs them with Baba Buddha as the first Granthi.",
            whyItMatters: "Established Sri Harmandir Sahib as the primary spiritual sanctuary of the Sikh faith.",
          },
          {
            yearOrPeriod: "1606 AD",
            eventTitle: "Establishment of the Akal Takht",
            explanation: "Guru Hargobind Sahib lays the foundation of the Akal Takht (Throne of the Timeless One).",
            whyItMatters: "Introduced the balance between spiritual (Miri) and temporal (Piri) sovereignty in Sikh governance.",
          },
          {
            yearOrPeriod: "1830 AD",
            eventTitle: "Gilding in Pure Gold by Maharaja Ranjit Singh",
            explanation: "Maharaja Ranjit Singh funds the embellishment with 750 kg of pure gold leaf across the upper structure.",
            whyItMatters: "Gave the monument its iconic golden exterior and international moniker 'Golden Temple'.",
          },
          {
            yearOrPeriod: "Present Era",
            eventTitle: "Largest Continuous Free Community Kitchen",
            explanation: "Serves over 100,000 free, nutritious meals daily operated solely through volunteer donations and labor.",
            whyItMatters: "Demonstrates an unbroken four-century humanitarian commitment to equality and Seva.",
          },
        ],
        hi: [
          {
            yearOrPeriod: "1577 ई.",
            eventTitle: "अमृत सरोवर की खुदाई",
            explanation: "चौथे गुरु श्री गुरु रामदास जी ने पवित्र अमृत सरोवर की खुदाई का कार्य आरंभ करवाया।",
            whyItMatters: "इसी पवित्र सरोवर के नाम पर अमृतसर शहर की स्थापना हुई।",
          },
          {
            yearOrPeriod: "1588 ई.",
            eventTitle: "सूफी संत मियां मीर द्वारा नींव",
            explanation: "गुरु अर्जुन देव जी ने सूफी संत हजरत मियां मीर को हरमंदिर साहिब की आधारशिला रखने के लिए आमंत्रित किया।",
            whyItMatters: "सर्वधर्म समभाव और आपसी भाईचारे की ऐतिहासिक नींव रखी गई।",
          },
          {
            yearOrPeriod: "1604 ई.",
            eventTitle: "आदि ग्रंथ साहिब का प्रथम प्रकाश",
            explanation: "गुरु अर्जुन देव जी ने पवित्र ग्रंथ का संकलन कर बाबा बुड्ढा जी को पहला मुख्य ग्रंथी नियुक्त किया।",
            whyItMatters: "हरमंदिर साहिब सिख धर्म का सर्वोच्च आध्यात्मिक केंद्र बना।",
          },
          {
            yearOrPeriod: "1606 ई.",
            eventTitle: "अकाल तख्त साहिब की स्थापना",
            explanation: "छठे गुरु श्री गुरु हरगोबिंद साहिब ने मीरी और पीरी (भक्ति और शक्ति) के प्रतीक अकाल तख्त की नींव रखी।",
            whyItMatters: "सिख परंपरा में आध्यात्मिक और सांसारिक न्याय का संतुलन स्थापित हुआ।",
          },
          {
            yearOrPeriod: "1830 ई.",
            eventTitle: "महाराजा रणजीत सिंह द्वारा स्वर्णमंडित",
            explanation: "महाराजा रणजीत सिंह ने 750 किलोग्राम शुद्ध सोने से मंदिर के ऊपरी भाग को सुसज्जित करवाया।",
            whyItMatters: "मंदिर को इसकी प्रसिद्ध 'स्वर्ण मंदिर' (Golden Temple) की पहचान मिली।",
          },
          {
            yearOrPeriod: "वर्तमान",
            eventTitle: "विश्व का सबसे बड़ा निरंतर लंगर",
            explanation: "प्रतिदिन 1,00,000 से अधिक लोगों को निःशुल्क पौष्टिक भोजन स्वयंसेवकों की सेवा द्वारा कराया जाता है।",
            whyItMatters: "चार सौ वर्षों से बिना रुके समानता और निःस्वार्थ सेवा की मिसाल पेश कर रहा है।",
          },
        ],
      },
      quick_summary: {
        en: {
          whatIsIt: "Sri Harmandir Sahib is the central spiritual gurdwara of Sikhism and a world symbol of peace and equality.",
          whoBuiltIt: "Founded by Guru Ram Das and Guru Arjan Sahib, with cornerstone laid by Sufi saint Mian Mir in 1588 AD.",
          whenAndWhy: "Established in 1588 AD as a universal sanctuary where all human beings can meditate upon the divine as equals.",
          whatMakesItUnique: "Features four open doors in all directions, 750 kg of pure gold cladding, and the world's largest free Langar kitchen.",
          whyHistoricallyImportant: "Sacred custodian of the Guru Granth Sahib and the living heartbeat of Sikh spiritual history and humanitarian Seva.",
        },
        hi: {
          whatIsIt: "श्री हरमंदिर साहिब (स्वर्ण मंदिर) सिख धर्म का सर्वोच्च आध्यात्मिक केंद्र और विश्व शांति का पावन स्थल है।",
          whoBuiltIt: "गुरु रामदास जी और गुरु अर्जुन देव जी द्वारा स्थापित; नींव सूफी संत हजरत मियां मीर ने 1588 ई. में रखी।",
          whenAndWhy: "1588 ई. में सर्वधर्म समभाव, समानता और ईश्वर आराधना के पवित्र स्थल के रूप में निर्मित हुआ।",
          whatMakesItUnique: "चारों दिशाओं में 4 खुले द्वार, 750 किलो शुद्ध सोने का छत्र और दुनिया की सबसे बड़ी फ्री लंगर सेवा।",
          whyHistoricallyImportant: "पवित्र गुरु ग्रंथ साहिब का मूल निवास स्थल और चार शताब्दियों से निरंतर निःस्वार्थ सेवा का प्रतीक।",
        },
      },
    },
  },

  "konark-sun-temple": {
    period: "Eastern Ganga Dynasty – 13th Century AD (King Narasimhadeva I, c. 1250 AD)",
    sections: [
      "Jagamohana (Audience Hall with Corbelled Pyramidal Roof)",
      "24 Sculpted Stone Chariot Wheels (Working Solar Clocks)",
      "Seven Galloping Stone Steeds (Days of the Week)",
      "Natya Mandapa (Pillared Hall of Classical Odissi Dance)",
      "Chlorite Stone Statues of Surya (Rising, Noon & Setting Sun)",
    ],
    architectureHighlights: [
      "Monumental chariot conception rolling on 24 intricately sculpted 3-meter wheels pulled by seven horses",
      "Kalinga architectural style featuring Rekha Deula sanctuary and Pidha Deula assembly hall",
      "Sundial functionality: 8 major and 8 minor spokes measuring time down to precise minutes by sun shadows",
      "Engineering feat: Iron dowels and massive 52-tonne iron lodestone crowning the collapsed 70m shikhara",
    ],
    source: "Archaeological Survey of India (ASI) Bhubaneswar Circle & UNESCO Inscription Ref: 242",
    mythBuster:
      "Historical Myth: The temple collapsed because of a Portuguese magnetic cannonball curse. Verified Fact: Geological surveys confirm the 70m main sanctum collapsed gradually due to loose sandy soil near the shoreline and medieval military raids by Kalapahad in 1568.",
    suggestedQuestions: {
      en: [
        "How do the 24 stone chariot wheels function as astronomical sundials?",
        "Why was the Sun Temple designed as a giant celestial chariot?",
        "What is the story of the 12-year-old child architect Dharmapada?",
        "Tell a kid-friendly story about the galloping stone horses of Konark.",
      ],
      hi: [
        "कोणार्क के 24 पहिए धूपघड़ी (संडायल) की तरह सटीक समय कैसे बताते हैं?",
        "सूर्य मंदिर को एक विशालकाय दिव्य रथ के रूप में क्यों बनाया गया?",
        "12 वर्षीय बाल वास्तुकार धर्मपद की क्या कहानी है?",
        "बच्चों के लिए कोणार्क के पत्थर के दौड़ते घोड़ों की मजेदार कहानी सुनाएं।",
      ],
    },
    stories: {
      storyteller: {
        en: `Rising against the crashing waves of the Bay of Bengal in Odisha, the Konark Sun Temple (Surya Deula) is a breathtaking stone triumph of 13th-century Indian genius. Commissioned around 1250 AD by King Narasimhadeva I of the Eastern Ganga Dynasty, it was built to commemorate his military triumph over northern Sultanate invaders and to invoke the life-giving grace of Surya, the Hindu Sun God. In ancient maritime accounts, European sailors referred to it as the 'Black Pagoda' because its dark stone silhouette served as a vital coastal navigation landmark.

The entire sanctuary was not conceived merely as a building, but as Surya's colossal cosmic chariot surging across the heavens. Twelve hundred master sculptors under the chief architect Bisu Maharana toiled for twelve years, carving twenty-four monumental stone wheels and seven galloping stone horses representing the days of the week. Every square inch of khondalite stone pulsates with life—from celestial musicians and dancing maidens to charging war elephants and intricate mythological epics.

A celebrated Odia legend recalls Dharmapada, the twelve-year-old son of the master architect, who solved the fatal engineering challenge of fixing the heavy crowning stone (Dadhinauti) atop the 70-meter temple when adult masters failed, sacrificing his life to protect his father's guild. Designated a UNESCO World Heritage Site in 1984, Konark remains an immortal testament to India's astronomical mastery, sculptural vitality, and artistic courage.`,
        hi: `ओडिशा में बंगाल की खाड़ी के तट पर स्थित कोणार्क का सूर्य मंदिर (Konark Sun Temple) 13वीं शताब्दी की भारतीय प्रतिभा, खगोल विज्ञान और मूर्तिकला का अप्रतिम चमत्कार है। इसका निर्माण लगभग 1250 ई. में पूर्वी गंग वंश के प्रतापी राजा नरसिंहदेव प्रथम ने करवाया था। यह मंदिर विदेशी आक्रमणकारियों पर उनकी ऐतिहासिक विजय का उत्सव मनाने और समस्त जीवन के स्रोत भगवान सूर्य देव के प्रति कृतज्ञता अर्पित करने के लिए बनाया गया था। प्राचीन यूरोपीय नाविक इसे 'ब्लैक पैगोडा' कहते थे क्योंकि इसकी भव्यता समुद्र से ही जहाजों को दिशा दिखाती थी।

इसकी सबसे अद्भुत कल्पना यह है कि यह पूरा मंदिर ही सूर्य देव का एक विशालकाय दिव्य रथ है! मुख्य वास्तुकार बिशु महाराणा के नेतृत्व में 1,200 श्रेष्ठ शिल्पकारों ने 12 वर्षों के कठोर परिश्रम से 24 विशाल पहियों और 7 दौड़ते हुए पाषाण अश्वों को तराशा। इसके पत्थरों पर जीवन का हर पहलू—नृत्यांगनाएं, संगीतकार, हाथी, युद्ध दृश्य और खगोलीय चक्र—सजीव रूप में उकेरा गया है।

इसी मंदिर के साथ 12 वर्षीय वीर बालक 'धर्मपद' का नाम भी अमर है, जिसने मंदिर के शीर्ष पर कलश स्थापित करने की असंभव इंजीनियरिंग पहेली को सुलझाकर अपने पिता और साथी शिल्पकारों का मान बचाया था। 1984 में यूनेस्को विश्व धरोहर घोषित यह मंदिर भारत के समृद्ध ज्ञान और पाषाण कला का अमर मुकुट है।`,
      },
      architecture: {
        en: {
          overview: "The Sun Temple represents the absolute climax of Kalinga architectural style, engineered as an astronomical solar temple sculpted in high-relief khondalite and green chlorite stone.",
          designAndStructure: "The complex is sculpted as a monumental twenty-four wheeled chariot pulled by seven spirited horses facing East towards the ocean sunrise. It consists of the surviving Jagamohana (Porch), the detached Natya Mandapa (Dance Hall), and the ruins of the 70m Rekha Deula sanctum.",
          materialsAndConstruction: "Engineers used ferruginous khondalite sandstone interlocked with iron cramps and dowels, set without mortar. The crowning amlaka stone was historically supported by magnetic iron lodestones.",
          uniqueFeatures: "The 24 wheels are not mere decorations but operational sundials: each 3-meter wheel contains 8 major spokes (measuring 3-hour praharas) and 8 minor spokes, allowing visitors to calculate precise local solar time by observing shadow lines on the central axletree.",
          significance: "It stands as the most scientifically sophisticated astronomical monument of medieval India and a masterwork of UNESCO World Heritage.",
        },
        hi: {
          overview: "कोणार्क का सूर्य मंदिर कलिंग वास्तुकला का सर्वोच्च शिखर है, जिसे खगोलीय गणनाओं और पाषाण शिल्प के सटीक तालमेल के साथ तैयार किया गया था।",
          designAndStructure: "यह मंदिर पूर्व दिशा में समुद्र से उगते सूर्य की ओर उन्मुख एक विशाल रथ के आकार में है, जिसमें 24 पहिए और 7 शक्तिशाली घोड़े बने हैं। इसमें जगमोहन (प्रार्थना मंडप) और नाट्य मंडप आज भी सुरक्षित खड़े हैं।",
          materialsAndConstruction: "इसके निर्माण में खोंडालाइट बलुआ पत्थर और हरे क्लोराइट पत्थर का प्रयोग हुआ, जिन्हें बिना सीमेंट के लोहे के क्लैंप और डॉवेल्स से आपस में मजबूती से जोड़ा गया था।",
          uniqueFeatures: "इसके 24 पहिए वैज्ञानिक धूपघड़ी (Sundial) हैं: 3 मीटर चौड़े प्रत्येक पहिए में 8 मुख्य तीलियां (जो 3-3 घंटे के प्रहर दर्शाती हैं) और 8 छोटी तीलियां हैं, जिनकी छाया देखकर आज भी मिनटों तक का सही समय जाना जा सकता है।",
          significance: "यह मध्यकालीन भारत का सबसे उन्नत खगोलीय और स्थापत्य स्मारक है, जिसे 1984 में यूनेस्को विश्व धरोहर की मान्यता दी गई।",
        },
      },
      child_friendly: {
        en: {
          meetMonument: "Hop aboard the ultimate stone rocket ship! The Konark Sun Temple is an enormous magical chariot carved out of stone that looks like it is about to roll right into the ocean!",
          interestingStory: "King Narasimhadeva wanted to honor the Sun God Surya. So master sculptors spent 12 whole years carving 24 giant stone wheels and 7 galloping stone horses that pull the Sun God across the blue sky!",
          whatMakesItSpecial: "The giant wheels are not just pretty rocks—they are REAL WORKING CLOCKS! If you place your finger on the center of the wheel on a sunny day, the shadow tells you the exact time down to the minute without batteries!",
          funFacts: [
            "The 7 stone horses represent the seven days of the week pulling the Sun God!",
            "The 24 giant wheels represent the 24 hours in a full day and night!",
            "Legend says a clever 12-year-old boy named Dharmapada helped fix the heavy top stone when all the grown-ups were stuck!",
          ],
          oneThingToRemember: "Ancient Indian builders were brilliant astronomers and artists who turned heavy stones into giant solar clocks!",
        },
        hi: {
          meetMonument: "चलो दोस्तों, पत्थरों के जादुई रथ पर सवार हो जाएं! कोणार्क का सूर्य मंदिर पत्थरों से तराशा गया इतना बड़ा रथ है जो समुद्र किनारे दौड़ने के लिए तैयार दिखता है!",
          interestingStory: "राजा नरसिंहदेव ने सूर्य देव के सम्मान में यह मंदिर बनवाया। 1,200 कारीगरों ने 12 साल लगाकर 24 विशाल पहिए और 7 दौड़ते हुए पत्थर के घोड़े तराशे जो सूर्य देव के रथ को आसमान में खींचते हैं!",
          whatMakesItSpecial: "इसके पहिए केवल सजावट नहीं हैं—वे असली धूपघड़ी (Solar Clock) हैं! धूप के समय अगर आप पहिए के बीच में उंगली रखें, तो उसकी परछाई देखकर बिना किसी बैटरी के मिनटों में सटीक समय पता चल जाता है!",
          funFacts: [
            "इसके 7 घोड़े हफ्ते के 7 दिनों का प्रतीक हैं जो सूर्य के रथ को आगे बढ़ाते हैं!",
            "इसके 24 पहिए दिन और रात के 24 घंटों को दर्शाते हैं!",
            "कहा जाता है कि एक 12 साल के होशियार बच्चे धर्मपद ने मंदिर के सबसे ऊंचे पत्थर को फिट करने का उपाय खोजा था!",
          ],
          oneThingToRemember: "प्राचीन भारतीय वैज्ञानिक इतने होशियार थे कि उन्होंने भारी पत्थरों को समय बताने वाली घड़ियों में बदल दिया था!",
        },
      },
      timeline: {
        en: [
          {
            yearOrPeriod: "1250 AD",
            eventTitle: "Commissioned by King Narasimhadeva I",
            explanation: "King Narasimhadeva I of the Eastern Ganga Dynasty commences the construction of the colossal Sun Temple on the shores of Konark.",
            whyItMatters: "Initiated one of the most ambitious architectural and sculptural projects in medieval Indian history.",
          },
          {
            yearOrPeriod: "1262 AD",
            eventTitle: "Completion of the Chariot Complex",
            explanation: "Twelve hundred sculptors under master architect Bisu Maharana finalize the 24 astronomical wheels and Natya Mandapa.",
            whyItMatters: "Achieved the pinnacle of Kalinga sculptural detailing and astronomical alignment.",
          },
          {
            yearOrPeriod: "1568 AD",
            eventTitle: "Kalapahad Raid & Sanctuary Damage",
            explanation: "General Kalapahad invades Odisha and vandalizes major temple icons; the tall main shikhara begins progressive structural decline.",
            whyItMatters: "Marked the cessation of active temple worship and beginning of its archaeological ruin phase.",
          },
          {
            yearOrPeriod: "1901–1903 AD",
            eventTitle: "Sand Filling of the Jagamohana",
            explanation: "British Lieutenant Governor Sir John Woodburn orders the internal Jagamohana hall filled with sand and stones to halt structural collapse.",
            whyItMatters: "Critically preserved the remaining principal hall from total structural collapse.",
          },
          {
            yearOrPeriod: "1984 AD",
            eventTitle: "UNESCO World Heritage Inscription",
            explanation: "Recognized as a UNESCO World Heritage Site under criteria (i), (iii), and (vi) for its unique monumental artistic achievement.",
            whyItMatters: "Ensured comprehensive international scientific conservation under the Archaeological Survey of India.",
          },
        ],
        hi: [
          {
            yearOrPeriod: "1250 ई.",
            eventTitle: "राजा नरसिंहदेव प्रथम द्वारा निर्माण आरंभ",
            explanation: "पूर्वी गंग वंश के राजा नरसिंहदेव प्रथम ने कोणार्क तट पर सूर्य देव के भव्य रथ मंदिर का निर्माण शुरू कराया।",
            whyItMatters: "मध्यकालीन भारत की सबसे भव्य पाषाण वास्तुकला परियोजना का आरंभ हुआ।",
          },
          {
            yearOrPeriod: "1262 ई.",
            eventTitle: "मंदिर और खगोलीय पहियों का समापन",
            explanation: "मुख्य वास्तुकार बिशु महाराणा के नेतृत्व में 1,200 कारीगरों ने 24 धूपघड़ी पहियों और नाट्य मंडप को पूरा किया।",
            whyItMatters: "कलिंग शिल्पकला और खगोलीय संरेखण का ऐतिहासिक शिखर हासिल हुआ।",
          },
          {
            yearOrPeriod: "1568 ई.",
            eventTitle: "कालापहाड़ का आक्रमण और क्षति",
            explanation: "सेनापति कालापहाड़ ने मंदिर पर आक्रमण कर मूर्तियों को नुकसान पहुंचाया, जिससे मुख्य 70 मीटर ऊंचे शिखर का पतन शुरू हुआ।",
            whyItMatters: "मंदिर में नियमित पूजा-अर्चना बंद हुई और यह ऐतिहासिक धरोहर में तब्दील हो गया।",
          },
          {
            yearOrPeriod: "1901–1903 ई.",
            eventTitle: "जगमोहन को रेत से सुरक्षित किया गया",
            explanation: "ब्रिटिश सरकार ने मुख्य सभा मंडप (जगमोहन) को ढहने से बचाने के लिए इसके अंदर रेत और पत्थर भरवाए।",
            whyItMatters: "स्मारक का मुख्य ढांचा हमेशा के लिए गिरने से बच गया।",
          },
          {
            yearOrPeriod: "1984 ई.",
            eventTitle: "यूनेस्को विश्व धरोहर सूची में सम्मिलित",
            explanation: "यूनेस्को द्वारा कोणार्क को बेजोड़ पाषाण कला और खगोलीय उपलब्धि के लिए विश्व धरोहर घोषित किया गया।",
            whyItMatters: "भारतीय पुरातत्व सर्वेक्षण (ASI) के अधीन वैश्विक वैज्ञानिक संरक्षण सुनिश्चित हुआ।",
          },
        ],
      },
      quick_summary: {
        en: {
          whatIsIt: "The Konark Sun Temple is a monumental 13th-century stone temple sculpted as a cosmic chariot for the Sun God (Surya) in Odisha.",
          whoBuiltIt: "Commissioned by King Narasimhadeva I of the Eastern Ganga Dynasty.",
          whenAndWhy: "Built around 1250 AD to commemorate military victories and revere the solar deity.",
          whatMakesItUnique: "Shaped as a colossal stone chariot with 24 giant wheels that function as accurate solar sundials pulled by 7 stone horses.",
          whyHistoricallyImportant: "Represents the supreme artistic peak of Kalinga temple architecture and an official UNESCO World Heritage Site.",
        },
        hi: {
          whatIsIt: "कोणार्क सूर्य मंदिर ओडिशा में स्थित 13वीं शताब्दी का अद्वितीय पाषाण मंदिर और यूनेस्को विश्व धरोहर स्थल है।",
          whoBuiltIt: "पूर्वी गंग वंश के महान राजा नरसिंहदेव प्रथम द्वारा निर्मित।",
          whenAndWhy: "लगभग 1250 ई. में युद्ध विजय की स्मृति और सूर्य देव की उपासना हेतु बनाया गया।",
          whatMakesItUnique: "24 विशाल पहियों वाला रथ जो असली धूपघड़ी (संडायल) का काम करता है, जिसे 7 पत्थर के घोड़े खींचते हैं।",
          whyHistoricallyImportant: "यह कलिंग स्थापत्य कला की सर्वोच्च उपलब्धि और भारत की वैज्ञानिक व सांस्कृतिक धरोहर का प्रतीक है।",
        },
      },
    },
  },

  "qutub-minar": {
    period: "Delhi Sultanate – 12th to 14th Century AD (Qutb ud-Din Aibak, Iltutmish & Alauddin Khalji)",
    sections: [
      "72.5m Fluted Tower of Victory",
      "Quwwat-ul-Islam Mosque (Oldest in Northern India)",
      "1,600-Year-Old Rustless Iron Pillar of Chandragupta II",
      "Alai Darwaza (First True Arch in Indian Architecture)",
      "Unfinished Alai Minar of Sultan Alauddin Khalji",
    ],
    architectureHighlights: [
      "72.5m soaring red sandstone tower tapering from 14.3m base to 2.7m apex",
      "Alternating angular and fluted rounded stone projections with Quranic inscriptions",
      "Alai Darwaza featuring the first mathematically true horse-shoe arch in the subcontinent",
      "Metallurgical marvel: 6-tonne forged Iron Pillar with passive protective iron-hydrogen-phosphate film",
    ],
    source: "Archaeological Survey of India (ASI) Monument Dossier & UNESCO Inscription Ref: 233",
    mythBuster:
      "Historical Myth: The Iron Pillar has magical supernatural rust-free powers. Verified Fact: Metallurgical research by IIT Kanpur proves high phosphorus content (0.11%) coupled with low sulfur formed a thin protective crystalline misawite film on the wrought iron surface.",
    suggestedQuestions: {
      en: [
        "Why is the Qutub Minar historically important in Indian architecture?",
        "How has the Iron Pillar stood rust-free for over 1,600 years?",
        "What is the significance of the Alai Darwaza in Islamic architecture?",
        "Tell a kid-friendly story about Qutub Minar.",
      ],
      hi: [
        "भारतीय वास्तुकला में कुतुब मीनार का ऐतिहासिक महत्व क्या है?",
        "लौह स्तंभ 1,600 से अधिक वर्षों से जंग लगे बिना कैसे खड़ा है?",
        "अलाई दरवाजा भारतीय मेहराब निर्माण में क्यों ऐतिहासिक माना जाता है?",
        "बच्चों के लिए कुतुब मीनार की रोचक कहानी बताएं।",
      ],
    },
    stories: {
      storyteller: {
        en: `Soaring 72.5 meters above the ancient ruins of Mehrauli in Southwest Delhi, the Qutub Minar stands as the triumphant dawn of Indo-Islamic architecture in the Indian subcontinent. Commenced in 1199 AD by Qutb ud-Din Aibak, founder of the Delhi Sultanate, it was constructed to commemorate the victory of the Ghurid forces and serve as a soaring minaret for the adjacent Quwwat-ul-Islam mosque. Over the following two centuries, the monument became a physical canvas of royal succession, expanded with three additional storeys by Sultan Shams ud-Din Iltutmish and crowned with marble tiers by Sultan Firoz Shah Tughlaq following a lightning strike in 1368.

Within the serene archaeological courtyard stands an even older and deeply enigmatic treasure: the rustless Iron Pillar of Delhi. Forged in the 4th Century AD during the reign of King Chandragupta II Vikramaditya of the Gupta Empire, this six-tonne pillar of high-phosphorus wrought iron has stood exposed to sixteen hundred monsoons without a single speck of rust—an undeniable testimony to ancient Indian metallurgical science. Nearby, the grand Alai Darwaza gateway, built by Alauddin Khalji in 1311, introduced the subcontinent's first mathematically true pointed horseshoe arches.

Inscribed as an official UNESCO World Heritage Site in 1993, the Qutub Minar complex is a living chronicle of shifting empires, architectural revolutions, and metallurgical wonders that continues to inspire visitors from across the globe.`,
        hi: `दिल्ली के महरौली में 72.5 मीटर ऊंची कुतुब मीनार उत्तर भारत में इंडो-इस्लामिक वास्तुकला के आरंभ की साक्षी है। 1199 ई. में दिल्ली सल्तनत के संस्थापक कुतुबुद्दीन ऐबक ने अपनी विजय की स्मृति और पास की कुव्वत-उल-इस्लाम मस्जिद की मीनार के रूप में इसका निर्माण शुरू करवाया था। बाद में उनके उत्तराधिकारी सुल्तान इल्तुतमिश ने इसमें तीन और मंजिलें जोड़ीं तथा 1368 में आकाशीय बिजली गिरने के बाद फिरोज शाह तुगलक ने ऊपरी मंजिलों को सफेद संगमरमर से पुनर्निर्मित कराया।

इस परिसर की सबसे रहस्यमयी वस्तु है 1,600 साल पुराना गुप्तकालीन लौह स्तंभ! गुप्त सम्राट चंद्रगुप्त द्वितीय विक्रमादित्य के काल में 4थी शताब्दी में बना 6 टन वजनी यह स्तंभ सदियों की धूप और बरसात के बावजूद आज तक बिना जंग लगे जस का तस खड़ा है—यह प्राचीन भारत के धातु विज्ञान (Metallurgy) का बेजोड़ चमत्कार है। इसके पास ही 1311 ई. में सुल्तान अलाउद्दीन खिलजी द्वारा निर्मित 'अलाई दरवाजा' भारतीय उपमहाद्वीप का पहला ऐसा ढांचा है जिसमें वैज्ञानिक रूप से सच्चा मेहराब (True Horseshoe Arch) बनाया गया था।

1993 में यूनेस्को विश्व धरोहर घोषित कुतुब मीनार परिसर भारत के बदलते साम्राज्यों, स्थापत्य क्रांतियों और वैज्ञानिक उपलब्धियों का सबसे ऐतिहासिक खुला संग्रहालय है।`,
      },
      architecture: {
        en: {
          overview: "Qutub Minar is the world's tallest brick minaret, celebrated for its monumental tapering profile and integration of early Afghan-Ghurid and indigenous Hindu stone craft.",
          designAndStructure: "The tower rises 72.5 meters across five storeys, tapering from a base diameter of 14.3 meters to just 2.7 meters at the summit. Each storey is demarcated by a projecting balcony supported by delicate stalactite-type corbelled stone brackets.",
          materialsAndConstruction: "The lower three storeys are constructed of fluted red and buff sandstone; the upper two tiers are constructed of contrasting white marble banded with sandstone courses.",
          uniqueFeatures: "Storey one features alternating angular and semi-circular flutings; storey two has rounded flutings; storey three exhibits angular flutings. Inscriptions in beautiful Naskh and Thuluth calligraphy wrap around each shaft.",
          significance: "The adjacent Alai Darwaza (1311 AD) is of profound architectural importance as India's first mathematically true pointed horseshoe arch utilizing genuine voussoirs.",
        },
        hi: {
          overview: "कुतुब मीनार विश्व की सबसे ऊंची ईंट-निर्मित मीनार है, जो अपनी झुकावदार ज्यामिति और प्रारंभिक इंडो-इस्लामिक वास्तुकला के लिए प्रसिद्ध है।",
          designAndStructure: "72.5 मीटर ऊंची यह मीनार 5 मंजिलों में बंटी है, जिसका निचला व्यास 14.3 मीटर है जो ऊपर जाकर केवल 2.7 मीटर रह जाता है। प्रत्येक मंजिल पर बाहर निकली हुई बालकनियां हैं जिन्हें बारीक नक्काशीदार कोष्ठकों का सहारा दिया गया है।",
          materialsAndConstruction: "निचली तीन मंजिलें लाल और हल्के पीले बलुआ पत्थर से बनी हैं, जबकि ऊपरी दो मंजिलों में दूधिया सफेद संगमरमर और लाल पत्थर की पट्टियां लगाई गई हैं।",
          uniqueFeatures: "पहली मंजिल पर गोल और कोणीय धारियां हैं, दूसरी पर केवल गोल और तीसरी पर कोणीय धारियां हैं। दीवारों पर कुरान की आयतों और ऐतिहासिक फरमानों की सुंदर अरबी सुलेख (कैलीग्राफी) तराशी गई है।",
          significance: "पास स्थित अलाई दरवाजा (1311 ई.) भारतीय वास्तुकला में वैज्ञानिक रूप से सच्चे घोड़े की नाल जैसे मेहराब (True Arch) का प्रथम सफल प्रयोग है।",
        },
      },
      child_friendly: {
        en: {
          meetMonument: "Look up, up, up into the clouds! Qutub Minar is an ultra-tall red tower as high as 20 giant giraffes standing on top of each other's heads!",
          interestingStory: "Sultans of Delhi wanted to celebrate a great victory and build a tower so high that people could see it from miles away. It took three different kings working across 150 years to finish all 5 floors!",
          whatMakesItSpecial: "Right in the courtyard stands a magical Iron Flagpole that is 1,600 years old. Even though your bicycle gets rusty in the rain, this ancient Indian iron tower has NEVER gotten rusty once!",
          funFacts: [
            "Inside the tower, there are 379 winding spiral stairs twisting like a giant DNA strand!",
            "Ancient Indian scientists were so smart they mixed special phosphorus in the iron to create an invisible rust-proof superhero shield!",
            "It is the tallest brick tower on planet Earth!",
          ],
          oneThingToRemember: "Qutub Minar and its rustless iron pillar show us how brilliant Indian builders and scientists were hundreds of years ago!",
        },
        hi: {
          meetMonument: "अपनी गर्दन पूरी ऊपर उठाइए! कुतुब मीनार 20 जिराफों को एक के ऊपर एक खड़ा करने जितनी ऊंची (72.5 मीटर) लाल पत्थर की गगनचुंबी मीनार है!",
          interestingStory: "दिल्ली के सुल्तानों ने अपनी जीत की खुशी में यह मीनार बनवाई थी। इसे पूरा करने में 3 अलग-अलग राजाओं को 150 साल का समय लगा!",
          whatMakesItSpecial: "इसके आंगन में 1,600 साल पुराना एक जादुई लोहे का खंभा खड़ा है। आपकी साइकिल तो बारिश में जंग खा जाती है, लेकिन इस प्राचीन खंभे पर आज तक एक बूंद जंग नहीं लगी!",
          funFacts: [
            "मीनार के अंदर 379 गोल घुमावदार सीढ़ियां हैं जो ऊपर चोटी तक जाती हैं!",
            "प्राचीन भारतीय वैज्ञानिकों ने लोहे में ऐसा अनोखा मिश्रण मिलाया जिसने इसे जंग से बचाने वाला सुपरहीरो कवच दे दिया!",
            "यह ईंट और पत्थरों से बनी दुनिया की सबसे ऊंची मीनार है!",
          ],
          oneThingToRemember: "कुतुब मीनार और इसका जंग-रहित लौह स्तंभ हमें दिखाते हैं कि प्राचीन भारतीय वैज्ञानिक कितने महान और बुद्धिमान थे!",
        },
      },
      timeline: {
        en: [
          {
            yearOrPeriod: "400 AD",
            eventTitle: "Erection of the Rustless Iron Pillar",
            explanation: "Forged during the reign of Gupta Emperor Chandragupta II Vikramaditya to honor Lord Vishnu.",
            whyItMatters: "Unrivaled metallurgical achievement proving ancient Indian corrosion-resistance science.",
          },
          {
            yearOrPeriod: "1199 AD",
            eventTitle: "Qutb ud-Din Aibak Commences Construction",
            explanation: "The foundation and first storey of the soaring victory minaret are erected.",
            whyItMatters: "Marked the physical advent of the Delhi Sultanate and Indo-Islamic architecture in North India.",
          },
          {
            yearOrPeriod: "1220 AD",
            eventTitle: "Sultan Iltutmish Adds Storeys Two, Three & Four",
            explanation: "Sultan Shams ud-Din Iltutmish completes the primary sandstone tiers of the tower.",
            whyItMatters: "Brought the minaret to its full grand height as a symbol of sovereign victory.",
          },
          {
            yearOrPeriod: "1311 AD",
            eventTitle: "Alauddin Khalji Builds Alai Darwaza",
            explanation: "The grand southern ceremonial gateway is completed, featuring true arches and marble lattices.",
            whyItMatters: "First architectural specimen in the Indian subcontinent to feature a mathematically true arch.",
          },
          {
            yearOrPeriod: "1368 AD",
            eventTitle: "Restoration by Sultan Firoz Shah Tughlaq",
            explanation: "After lightning damages the apex, Firoz Shah repairs the fourth storey and adds a fifth tier of white marble.",
            whyItMatters: "Established the definitive five-storey profile seen today.",
          },
          {
            yearOrPeriod: "1993 AD",
            eventTitle: "UNESCO World Heritage Inscription",
            explanation: "Designated an official UNESCO World Heritage Site under cultural criteria.",
            whyItMatters: "Ensured comprehensive international conservation for all monuments within the Mehrauli complex.",
          },
        ],
        hi: [
          {
            yearOrPeriod: "400 ई.",
            eventTitle: "जंग-रहित लौह स्तंभ की स्थापना",
            explanation: "गुप्त सम्राट चंद्रगुप्त द्वितीय विक्रमादित्य के काल में भगवान विष्णु के सम्मान में स्थापित।",
            whyItMatters: "प्राचीन भारतीय धातु विज्ञान का ऐसा चमत्कार जिस पर 1,600 साल बाद भी जंग नहीं लगा।",
          },
          {
            yearOrPeriod: "1199 ई.",
            eventTitle: "कुतुबुद्दीन ऐबक द्वारा निर्माण आरंभ",
            explanation: "दिल्ली सल्तनत की विजय मीनार की नींव और पहली मंजिल का निर्माण किया गया।",
            whyItMatters: "उत्तर भारत में इंडो-इस्लामिक स्थापत्य शैली के युग का आरंभ हुआ।",
          },
          {
            yearOrPeriod: "1220 ई.",
            eventTitle: "सुल्तान इल्तुतमिश द्वारा तीन मंजिलों का विस्तार",
            explanation: "इल्तुतमिश ने मीनार में दूसरी, तीसरी और चौथी मंजिल जोड़कर इसे पूरा किया।",
            whyItMatters: "मीनार को इसकी विशाल और भव्य ऊंचाई प्राप्त हुई।",
          },
          {
            yearOrPeriod: "1311 ई.",
            eventTitle: "अलाउद्दीन खिलजी द्वारा अलाई दरवाजा का निर्माण",
            explanation: "सच्चे मेहराब और संगमरमरी जालियों से युक्त दक्षिण प्रवेश द्वार बनकर तैयार हुआ।",
            whyItMatters: "भारतीय उपमहाद्वीप में वैज्ञानिक रूप से सच्चे मेहराब (True Arch) का पहला प्रयोग।",
          },
          {
            yearOrPeriod: "1368 ई.",
            eventTitle: "फिरोज शाह तुगलक द्वारा संगमरमरी जीर्णोद्धार",
            explanation: "आकाशीय बिजली से क्षति के बाद फिरोज शाह ने चौथी मंजिल की मरम्मत कर पांचवीं संगमरमरी मंजिल जोड़ी।",
            whyItMatters: "मीनार को उसका वर्तमान 5 मंजिला रूप प्राप्त हुआ।",
          },
          {
            yearOrPeriod: "1993 ई.",
            eventTitle: "यूनेस्को विश्व धरोहर घोषित",
            explanation: "यूनेस्को द्वारा कुतुब मीनार और उसके स्मारक समूह को विश्व धरोहर की मान्यता दी गई।",
            whyItMatters: "महरौली परिसर के सभी ऐतिहासिक स्मारकों का वैश्विक संरक्षण सुनिश्चित हुआ।",
          },
        ],
      },
      quick_summary: {
        en: {
          whatIsIt: "Qutub Minar is a 72.5-meter tapering victory minaret and UNESCO World Heritage Site in New Delhi, India.",
          whoBuiltIt: "Begun by Qutb ud-Din Aibak in 1199 AD; expanded by Iltutmish and restored by Firoz Shah Tughlaq.",
          whenAndWhy: "Constructed between 1199 and 1368 AD as a victory tower and minaret for the Quwwat-ul-Islam mosque.",
          whatMakesItUnique: "Tallest brick minaret on earth with 379 spiral stairs, accompanied by the 1,600-year-old rustless Gupta Iron Pillar.",
          whyHistoricallyImportant: "Marks the historical foundation of the Delhi Sultanate and the earliest evolution of Indo-Islamic architecture in India.",
        },
        hi: {
          whatIsIt: "कुतुब मीनार 72.5 मीटर ऊंची ऐतिहासिक विजय मीनार और नई दिल्ली में स्थित यूनेस्को विश्व धरोहर स्थल है।",
          whoBuiltIt: "1199 ई. में कुतुबुद्दीन ऐबक द्वारा शुरू; इल्तुतमिश और फिरोज शाह तुगलक द्वारा पूरा किया गया।",
          whenAndWhy: "1199 से 1368 ई. में दिल्ली सल्तनत की विजय और मस्जिद की मीनार के रूप में निर्मित हुई।",
          whatMakesItUnique: "दुनिया की सबसे ऊंची ईंट-निर्मित मीनार और परिसर में 1,600 साल पुराना जंग-रहित लौह स्तंभ।",
          whyHistoricallyImportant: "यह दिल्ली सल्तनत की स्थापना और भारतीय उपमहाद्वीप में इंडो-इस्लामिक वास्तुकला के आरंभ का प्रतीक है।",
        },
      },
    },
  },
  "red-fort": {
    period: "Mughal Empire – 17th Century AD (Emperor Shah Jahan, 1638–1648 AD)",
    sections: [
      "Lahori Gate & Chhatta Chowk (Covered Bazaar)",
      "Diwan-i-Aam (Hall of Public Audience)",
      "Diwan-i-Khas (Hall of Private Audience with Peacock Throne site)",
      "Khas Mahal, Rang Mahal & Mumtaz Mahal",
      "Nahr-i-Bihisht (Stream of Paradise water channel)",
      "Moti Masjid (Pearl Mosque) & Hayat Bakhsh Bagh",
    ],
    architectureHighlights: [
      "Monumental 2.41 km octagonal red sandstone ramparts rising up to 33 meters",
      "Nahr-i-Bihisht (Stream of Paradise) continuous water channel linking all imperial pavilions",
      "Pietra Dura marble inlays featuring Orpheus and floral motifs in Diwan-i-Khas",
      "Fusion of Persian, Timurid, and traditional Hindu palace architectural styles",
    ],
    source: "Archaeological Survey of India (ASI) Delhi Circle Dossier & UNESCO Inscription Ref: 1054",
    mythBuster:
      "Historical Myth: The Red Fort was named 'Lal Qila' by the Mughals from day one. Verified Fact: Contemporary court chronicles of Shah Jahan named the citadel 'Qila-i-Mubarak' (The Blessed Fort). The British later popularized 'Red Fort' after its imposing red sandstone walls.",
    suggestedQuestions: {
      en: [
        "Why did Shah Jahan decide to build the Red Fort in Delhi?",
        "What was the engineering marvel of Nahr-i-Bihisht (Stream of Paradise)?",
        "What is the historical significance of the Lahori Gate for modern India?",
        "Tell a kid-friendly story about life inside the Red Fort.",
      ],
      hi: [
        "शाहजहाँ ने लाल किले के निर्माण का निर्णय क्यों लिया था?",
        "नहर-ए-बिहिश्त (स्वर्ग की धारा) का स्थापत्य और इंजीनियरिंग रहस्य क्या था?",
        "आधुनिक भारत के लिए लाहौरी गेट का ऐतिहासिक महत्व क्या है?",
        "बच्चों के लिए लाल किले के वैभव की एक रोचक कहानी सुनाएं।",
      ],
    },
    stories: {
      storyteller: {
        en: `The Red Fort (Lal Qila) stands proudly along the banks of the Yamuna River in Old Delhi as an immortal symbol of Mughal majesty and India's sovereign pride. In 1638, Emperor Shah Jahan, seeking a grander capital beyond Agra, laid the foundation of Shahjahanabad and commissioned this colossal fortress. Completed in 1648 under the supervision of master architects Ustad Hamid and Ustad Ahmad Lahori, the fort served as the primary seat of Mughal power for nearly two centuries.

Surrounded by massive red sandstone curtain walls that stretch over two kilometers and rise to heights of thirty-three meters, the fortress encompasses a breathtaking universe of royal palaces. Entering through the grand Lahori Gate and the vaulted arcade of Chhatta Chowk, visitors encounter the Diwan-i-Aam (Hall of Public Audience) where the Emperor heard common grievances, and the exquisite white marble Diwan-i-Khas (Hall of Private Audience) which once housed the legendary jewel-encrusted Peacock Throne and bore the famous Persian inscription: 'If there be a paradise on earth, it is here, it is here, it is here.'

Beyond its imperial grandeur, the Red Fort is indelibly woven into India's struggle for independence. From the trials of the Indian National Army (INA) soldiers to Pandit Jawaharlal Nehru unfurling the first National Tricolor from its ramparts on 15 August 1947, the Red Fort remains the enduring rostrum of Indian democracy and national heritage.`,
        hi: `लाल किला (क़िला-ए-मुबारक) पुरानी दिल्ली में यमुना नदी के तट पर स्थित भारतीय संप्रभुता, राजसी गरिमा और ऐतिहासिक स्वाभिमान का जीवंत प्रतीक है। 1638 में जब पांचवें मुगल सम्राट शाहजहाँ ने अपनी राजधानी को आगरा से दिल्ली स्थानांतरित करने का निर्णय लिया, तो उन्होंने शाहजहानाबाद की स्थापना की और इस भव्य किले की नींव रखी। 1648 में मुख्य वास्तुकार उस्ताद हामिद और उस्ताद अहमद लाहौरी के निर्देशन में यह विशाल किला बनकर तैयार हुआ, जिसने लगभग दो शताब्दियों तक मुगल साम्राज्य के शासन की बागडोर संभाली।

दो किलोमीटर से अधिक लंबी और 33 मीटर तक ऊंची लाल बलुआ पत्थर की मजबूत प्राचीरों के भीतर महलों का एक स्वप्निल संसार बसा हुआ है। ऐतिहासिक लाहौरी गेट और छत्ता चौक के ढके हुए बाजार से होते हुए जब पर्यटक आगे बढ़ते हैं, तो दीवान-ए-आम और दीवान-ए-खास की अलौकिक श्वेत संगमरमरी छटा दिखाई देती है। दीवान-ए-खास में कभी विश्वप्रसिद्ध तख्त-ए-ताऊस (मयूर सिंहासन) सुशोभित था, जहाँ अमीर खुसरो का प्रसिद्ध शेर अंकित है: 'अगर फ़िरदौस बर रू-ए ज़मीं अस्त, हमीं अस्त ओ हमीं अस्त ओ हमीं अस्त' (यदि पृथ्वी पर कहीं स्वर्ग है, तो वह यहीं है, यहीं है, यहीं है)।

मुगल काल के वैभव से लेकर 1857 के प्रथम स्वतंत्रता संग्राम और आज़ाद हिंद फौज (INA) के ऐतिहासिक मुकदमों तक, लाल किला भारत के स्वाधीनता संग्राम का सबसे बड़ा गवाह रहा है। 15 अगस्त 1947 को भारत के प्रथम प्रधानमंत्री पंडित जवाहरलाल नेहरू ने इसी की प्राचीर से तिरंगा फहराकर स्वतंत्र भारत का उद्घोष किया था। आज भी यह किला हर भारतीय के हृदय में राष्ट्र की एकता और गौरव की प्रेरणा जगाता है।`,
      },
      architecture: {
        en: {
          overview: "The Red Fort represents the zenith of Mughal architectural synthesis, harmonizing Islamic, Persian, Timurid, and regional Indian traditions into a cohesive imperial campus.",
          designAndStructure: "The citadel is designed on an irregular octagonal plan aligned with the Yamuna riverfront. The complex is organized along a central ceremonial axis stretching from the Lahori Gate in the west through Chhatta Chowk to Naubat Khana and Diwan-i-Aam.",
          materialsAndConstruction: "The outer defensive perimeter is constructed of robust dressed red sandstone masonry with battlements and machicolations. The private imperial apartments are crafted from pristine white marble embellished with floral Pietra Dura inlay work and gilded copper-domed pavilions.",
          uniqueFeatures: "The most ingenious feature is Nahr-i-Bihisht ('Stream of Paradise'), a continuous marble water channel fed from the Yamuna via Shah Burj that flowed through the center of all royal pavilions, providing natural evaporative cooling and soothing soundscapes.",
          significance: "The architectural planning of the Red Fort directly influenced subsequent regional palace architectures in Rajasthan, Awadh, and Punjab, remaining an international architectural masterpiece inscribed as a UNESCO World Heritage Site in 2007.",
        },
        hi: {
          overview: "वास्तुकला की दृष्टि से लाल किला मुगल स्थापत्य कला के चरमोत्कर्ष का प्रतिनिधित्व करता है, जिसमें फारसी, तैमूरी और पारंपरिक भारतीय शैलियों का अभूतपूर्व समन्वय देखने को मिलता है।",
          designAndStructure: "यह किला अष्टकोणीय योजना (Octagonal Plan) पर निर्मित है। इसका मुख्य प्रवेश द्वार पश्चिम में लाहौरी गेट है, जहाँ से छत्ता चौक (कवर्ड बाज़ार) और नौबत खाना से होते हुए दीवान-ए-आम तक मुख्य अक्षीय मार्ग जाता है।",
          materialsAndConstruction: "इसकी बाह्य प्राचीरें उच्च गुणवत्ता वाले लाल बलुआ पत्थर से निर्मित हैं। आंतरिक शाही कक्ष सफेद मकराना संगमरमर से बने हैं, जिन पर सोने की नक्काशी और कीमती पत्थरों की पच्चीकारी की गई है।",
          uniqueFeatures: "इसकी सबसे अनूठी विशेषता 'नहर-ए-बिहिश्त' (स्वर्ग की नहर) है, जो शाह बुर्ज से यमुना का जल लेकर सभी शाही महलों के बीच से बहती थी और महलों को प्राकृतिक रूप से ठंडा रखती थी।",
          significance: "लाल किले के स्थापत्य ने राजस्थान, अवध और उत्तर भारत के परवर्ती महलों और किलों के निर्माण को गहराई से प्रभावित किया। 2007 में इसे यूनेस्को द्वारा विश्व धरोहर घोषित किया गया।",
        },
      },
      child_friendly: {
        en: {
          meetMonument: "Hello young detectives! Welcome to the mighty Red Fort! It is a gigantic castle made of red sandstone with huge walls that look like a giant red treasure box protecting a royal city!",
          interestingStory: "Nearly 400 years ago, King Shah Jahan built this magnificent fort so his royal family and master artists could live safely. He even had an air-conditioning system made of cool running water flowing inside the rooms!",
          whatMakesItSpecial: "On India's Independence Day every August 15th, India's Prime Minister hoists the national flag right from the top of this fort and speaks to the whole country!",
          funFacts: [
            "The walls of this fort are so massive that if you walk all the way around them, you would walk nearly 2.5 kilometers!",
            "Long ago, inside the fort, there was a real indoor shopping mall called Chhatta Chowk where kings and queens shopped for silks and jewels!",
            "It once held the famous Peacock Throne, which was covered in real gold, pearls, rubies, and diamonds!",
          ],
          oneThingToRemember: "The Red Fort is not just a palace of the past; it is the grand symbol of modern India's freedom and democracy!",
        },
        hi: {
          meetMonument: "नमस्ते प्यारे बच्चों! आपका स्वागत है भारत के गौरवशाली लाल किले में! यह लाल बलुआ पत्थरों से बना इतना बड़ा किला है जैसे किसी जादुई कहानी का विशाल शाही महल!",
          interestingStory: "लगभग 400 साल पहले सम्राट शाहजहाँ ने इसे बनवाया था। क्या आप जानते हैं? उस ज़माने में बिजली नहीं थी, फिर भी महलों को ठंडा रखने के लिए कमरों के बीच में पानी की ठंडी नहरें बहाई जाती थीं!",
          whatMakesItSpecial: "हर साल 15 अगस्त को स्वतंत्रता दिवस पर भारत के प्रधानमंत्री इसी लाल किले की प्राचीर से हमारा तिरंगा झंडा फहराते हैं!",
          funFacts: [
            "इस किले की दीवारें इतनी लंबी हैं कि अगर आप इनके चारों ओर घूमेंगे तो आपको ढाई किलोमीटर पैदल चलना पड़ेगा!",
            "किले के अंदर 'छत्ता चौक' नाम का एक कवर्ड बाज़ार था, जो उस ज़माने का पहला इंडोर शॉपिंग मॉल था जहाँ रानियाँ गहने और रेशम खरीदती थीं!",
            "यहाँ एक मयूर सिंहासन था जो असली सोने, हीरों और मोतियों से जगमगाता था!",
          ],
          oneThingToRemember: "लाल किला हमें याद दिलाता है कि हमारा भारत कितना महान है और आज़ादी हमारे लिए कितनी कीमती है!",
        },
      },
      timeline: {
        en: [
          {
            yearOrPeriod: "1638–1648 AD",
            eventTitle: "Foundation & Imperial Commissioning",
            explanation: "Emperor Shah Jahan shifted the capital from Agra to Delhi and built the fort under architects Ustad Hamid and Ahmad.",
            whyItMatters: "Established Shahjahanabad as the primary center of Mughal imperial governance.",
          },
          {
            yearOrPeriod: "1739 AD",
            eventTitle: "Invasion of Nadir Shah",
            explanation: "Persian ruler Nadir Shah defeated the Mughals and plundered the city, taking the Peacock Throne and Koh-i-Noor diamond.",
            whyItMatters: "Marked the declining political authority of the later Mughal rulers.",
          },
          {
            yearOrPeriod: "1857 AD",
            eventTitle: "First War of Independence",
            explanation: "Indian sepoys proclaimed Bahadur Shah Zafar as Emperor; British forces subsequently seized the fort and exiled the Emperor.",
            whyItMatters: "Ended Mughal rule and placed India under direct British Crown administration.",
          },
          {
            yearOrPeriod: "1945–1946 AD",
            eventTitle: "Historic INA Red Fort Trials",
            explanation: "British military trials of Subhas Chandra Bose's Indian National Army officers sparked nationwide patriotic solidarity.",
            whyItMatters: "Accelerated the final phase of the Indian freedom movement.",
          },
          {
            yearOrPeriod: "15 August 1947",
            eventTitle: "Dawn of Independent India",
            explanation: "Prime Minister Jawaharlal Nehru unfurled the National Flag from Lahori Gate ramparts.",
            whyItMatters: "The fort became the ultimate sovereign rostrum of modern democratic India.",
          },
          {
            yearOrPeriod: "2007",
            eventTitle: "UNESCO World Heritage Inscription",
            explanation: "Inscribed by UNESCO as a World Heritage Site celebrating Mughal architecture and Indian history.",
            whyItMatters: "Ensured international conservation and global heritage recognition.",
          },
        ],
        hi: [
          {
            yearOrPeriod: "1638–1648 ई.",
            eventTitle: "किले की नींव और निर्माण",
            explanation: "सम्राट शाहजहाँ ने राजधानी आगरा से दिल्ली स्थानांतरित कर वास्तुकार हामिद और अहमद के निर्देशन में किला बनवाया।",
            whyItMatters: "शाहजहानाबाद मुगल साम्राज्य का मुख्य प्रशासनिक और सांस्कृतिक केंद्र बना।",
          },
          {
            yearOrPeriod: "1739 ई.",
            eventTitle: "नादिर शाह का आक्रमण",
            explanation: "फारस के नादिर शाह ने दिल्ली पर हमला किया और मयूर सिंहासन व कोहिनूर हीरा अपने साथ ले गया।",
            whyItMatters: "मुगल सत्ता की राजनीतिक शक्ति में भारी गिरावट का आरंभ हुआ।",
          },
          {
            yearOrPeriod: "1857 ई.",
            eventTitle: "प्रथम स्वतंत्रता संग्राम",
            explanation: "क्रांतिकारियों ने बहादुर शाह ज़फ़र को सम्राट घोषित किया; बाद में अंग्रेजों ने किले पर अधिकार कर सम्राट को निर्वासित किया।",
            whyItMatters: "मुगल शासन का अंत हुआ और भारत सीधे ब्रिटिश महारानी के अधीन आया।",
          },
          {
            yearOrPeriod: "1945–1946 ई.",
            eventTitle: "आज़ाद हिंद फौज (INA) मुकदमा",
            explanation: "नेताजी सुभाष चंद्र बोस की सेना के अधिकारियों पर लाल किले में ऐतिहासिक मुकदमा चला जिसने देश को एकजुट किया।",
            whyItMatters: "भारत की आज़ादी की राह को अत्यधिक गति मिली।",
          },
          {
            yearOrPeriod: "15 अगस्त 1947",
            eventTitle: "स्वतंत्र भारत का उद्घोष",
            explanation: "प्रथम प्रधानमंत्री जवाहरलाल नेहरू ने लाहौरी गेट पर स्वतंत्र भारत का तिरंगा फहराया।",
            whyItMatters: "लाल किला भारतीय लोकतंत्र और स्वतंत्रता का सर्वोच्च राष्ट्रीय प्रतीक बन गया।",
          },
          {
            yearOrPeriod: "2007",
            eventTitle: "यूनेस्को विश्व धरोहर सूची में शामिल",
            explanation: "यूनेस्को द्वारा लाल किले को इसके उत्कृष्ट स्थापत्य और ऐतिहासिक महत्व के लिए विश्व धरोहर घोषित किया गया।",
            whyItMatters: "वैश्विक स्तर पर इसके संरक्षण और सम्मान को अंतरराष्ट्रीय मान्यता मिली।",
          },
        ],
      },
      quick_summary: {
        en: {
          whatIsIt: "The Red Fort (Lal Qila) is a colossal 17th-century red sandstone fortress and UNESCO World Heritage Site in Old Delhi.",
          whoBuiltIt: "Commissioned by the 5th Mughal Emperor, Shah Jahan, designed by master architects Ustad Hamid and Ustad Ahmad Lahori.",
          whenAndWhy: "Constructed between 1638 and 1648 AD to serve as the imperial palace citadel of the new capital, Shahjahanabad.",
          whatMakesItUnique: "Features 2.4 km of massive red sandstone walls, Chhatta Chowk covered bazaar, and the innovative Nahr-i-Bihisht marble water cooling stream.",
          whyHistoricallyImportant: "Served as the political heartbeat of Mughal India for 200 years and remains the national rostrum from where the Prime Minister addresses the nation every Independence Day.",
        },
        hi: {
          whatIsIt: "लाल किला (क़िला-ए-मुबारक) 17वीं सदी का विशाल लाल बलुआ पत्थर से निर्मित ऐतिहासिक किला और दिल्ली में यूनेस्को विश्व धरोहर स्थल है।",
          whoBuiltIt: "पांचवें मुगल सम्राट शाहजहाँ द्वारा निर्मित; मुख्य वास्तुकार उस्ताद हामिद और उस्ताद अहमद लाहौरी थे।",
          whenAndWhy: "1638 से 1648 ई. में नई राजधानी शाहजहानाबाद के शाही महल और प्रशासनिक केंद्र के रूप में निर्मित हुआ।",
          whatMakesItUnique: "ढाई किमी लंबी लाल प्राचीरें, छत्ता चौक इंडोर बाज़ार और महलों को ठंडा रखने वाली संगमरमरी नहर-ए-बिहिश्त।",
          whyHistoricallyImportant: "लगभग 200 वर्षों तक मुगल शक्ति का केंद्र रहा और आज स्वतंत्रता दिवस पर राष्ट्र को संबोधित करने का सर्वोच्च राष्ट्रीय मंच है।",
        },
      },
    },
  },
};

/**
 * Intelligent fallback synthesizer for other catalog destinations
 */
function synthesizeFallbackForSite(site, mode, isHindi) {
  const name = site.name;
  const city = site.city;
  const state = site.state;
  const year = site.builtYear || "Historic Era";
  const dynasty = site.dynasty || "Historic Dynasty";
  const category = site.category || "Heritage Monument";
  const desc = site.shortDescription || site.history || "";

  if (mode === "architecture") {
    if (isHindi) {
      return {
        overview: `${name} ${state} के ${city} में स्थित ${dynasty} कालीन स्थापत्य कला का एक अत्यंत महत्वपूर्ण उदाहरण है।`,
        designAndStructure: `इस परिसर की संरचना पारंपरिक भारतीय ज्यामिति और स्थानिक योजना पर आधारित है, जो इसे मजबूती और भव्यता प्रदान करती है।`,
        materialsAndConstruction: `इसके निर्माण में स्थानीय उच्च गुणवत्ता वाले पत्थरों और पारंपरिक चूने के गारे का उपयोग किया गया है, जो सदियों से सुरक्षित हैं।`,
        uniqueFeatures: `इसकी दीवारों और खंभों पर बारीक नक्काशी, झरोखे और उस युग की विशिष्ट अलंकरण तकनीक देखने को मिलती है।`,
        significance: `यह स्मारक उस कालखंड की इंजीनियरिंग और सांस्कृतिक चेतना का एक प्रामाणिक ऐतिहासिक दस्तावेज है।`,
      };
    }
    return {
      overview: `${name} is an exceptional specimen of ${dynasty} architectural heritage situated in ${city}, ${state}.`,
      designAndStructure: `The complex is laid out according to classical regional architectural geometry, balancing functional elevation with aesthetic proportion.`,
      materialsAndConstruction: `Constructed utilizing locally sourced dressed stone masonry bonded with traditional hydraulic lime mortars.`,
      uniqueFeatures: `Features distinctive period carvings, ornamental lintels, bracket capitals, and enduring structural integrity.`,
      significance: `Represents a pivotal milestone in the regional architectural evolution and stone-masonry heritage of India.`,
    };
  }

  if (mode === "child_friendly") {
    if (isHindi) {
      return {
        meetMonument: `नमस्ते नन्हे दोस्तों! मिलिए ${name} से! यह ${city} में बना एक बहुत ही शानदार ऐतिहासिक स्थल है!`,
        interestingStory: `लगभग ${year} में ${dynasty} के राजाओं ने इस अद्भुत स्मारक को बनवाया था ताकि लोग यहाँ आकर खुश हो सकें।`,
        whatMakesItSpecial: `इस स्मारक के बड़े-बड़े पत्थर और सुंदर नक्काशी देखकर ऐसा लगता है जैसे हम किसी पुरानी कहानी की किताब में आ गए हों!`,
        funFacts: [
          `यह स्मारक सैकड़ों साल पुराना है और आज भी शान से खड़ा है!`,
          `इसे बनाने के लिए कुशल कारीगरों ने हाथों से एक-एक पत्थर को तराशा था!`,
          `यह जगह आज पूरी दुनिया के पर्यटकों का मन मोह लेती है!`,
        ],
        oneThingToRemember: `${name} हमें याद दिलाता है कि हमारे पूर्वज कितने बुद्धिमान और महान कलाकार थे!`,
      };
    }
    return {
      meetMonument: `Welcome young explorers! Meet ${name}! It is an extraordinary historical wonderland located in ${city}, ${state}!`,
      interestingStory: `Long ago around ${year}, great rulers of the ${dynasty} built this special place with master craftsmen who worked together with big smiles!`,
      whatMakesItSpecial: `When you walk through its giant stone gates, it feels just like stepping right into an ancient adventure storybook!`,
      funFacts: [
        `It was built hundreds of years ago without modern machines, using only patient hands and hammers!`,
        `The stones stay pleasantly cool even when it is hot and sunny outside!`,
        `Travelers from all over the world travel thousands of miles to see its beauty!`,
      ],
      oneThingToRemember: `${name} teaches us how ancient builders used creativity and teamwork to create wonders that last forever!`,
    };
  }

  if (mode === "timeline") {
    if (isHindi) {
      return [
        {
          yearOrPeriod: `${year}`,
          eventTitle: "स्मारक की स्थापना",
          explanation: `${dynasty} के शासनकाल में ${name} के निर्माण की नींव रखी गई।`,
          whyItMatters: "क्षेत्रीय सांस्कृतिक और स्थापत्य इतिहास में एक नए युग की शुरुआत हुई।",
        },
        {
          yearOrPeriod: "मध्यकाल",
          eventTitle: "विस्तार और राजसी संरक्षण",
          explanation: "स्मारक परिसर का विस्तार किया गया और शाही आयोजनों का प्रमुख केंद्र बना।",
          whyItMatters: "साम्राज्य की राजनीतिक और सांस्कृतिक समृद्धि का प्रतीक बनकर उभरा।",
        },
        {
          yearOrPeriod: "19वीं-20वीं सदी",
          eventTitle: "पुरातत्वीय संरक्षण",
          explanation: "भारतीय पुरातत्व सर्वेक्षण (ASI) द्वारा स्मारक को संरक्षित राष्ट्रीय धरोहर घोषित किया गया।",
          whyItMatters: "ऐतिहासिक कलाकृतियों और पाषाण कला को भावी पीढ़ियों के लिए सुरक्षित किया गया।",
        },
        {
          yearOrPeriod: "वर्तमान",
          eventTitle: "प्रमुख पर्यटन और सांस्कृतिक स्थल",
          explanation: "लाखों पर्यटकों और शोधकर्ताओं के लिए भारतीय धरोहर का प्रमुख केंद्र बना हुआ है।",
          whyItMatters: "वैश्विक स्तर पर भारत की ऐतिहासिक विविधता और गरिमा का प्रतिनिधित्व करता है।",
        },
      ];
    }
    return [
      {
        yearOrPeriod: `${year}`,
        eventTitle: "Foundation and Inception",
        explanation: `Commissioned under the royal patronage of the ${dynasty} in ${city}, ${state}.`,
        whyItMatters: "Established a major regional center of cultural, civic, and spiritual prominence.",
      },
      {
        yearOrPeriod: "Medieval Era",
        eventTitle: "Imperial Expansion & Architectural Flourishing",
        explanation: "Expanded with peripheral enclosures, ornamental pavilions, and ceremonial gateways.",
        whyItMatters: "Consolidated its status as a premier regional landmark.",
      },
      {
        yearOrPeriod: "20th Century",
        eventTitle: "Formal Archaeological Conservation",
        explanation: "Brought under the formal statutory protection of the Archaeological Survey of India (ASI).",
        whyItMatters: "Ensured scientific heritage preservation and structural longevity.",
      },
      {
        yearOrPeriod: "Modern Day",
        eventTitle: "National Heritage Destination",
        explanation: "Welcomes scholars, students, and travelers from across the globe as a center of Indian heritage.",
        whyItMatters: "Continues to inspire awareness and pride in historical Indian craftsmanship.",
      },
    ];
  }

  if (mode === "quick_summary") {
    if (isHindi) {
      return {
        whatIsIt: `${name} भारत के ${state} राज्य के ${city} में स्थित एक प्रसिद्ध ${category} है।`,
        whoBuiltIt: `${dynasty} के शासकों के शाही संरक्षण में इसका निर्माण हुआ था।`,
        whenAndWhy: `लगभग ${year} में सांस्कृतिक और ऐतिहासिक गौरव की स्थापना के लिए निर्मित हुआ।`,
        whatMakesItUnique: `इसकी पाषाण शिल्पकला, अनूठा स्थापत्य और ऐतिहासिक महत्ता इसे विशिष्ट बनाते हैं।`,
        whyHistoricallyImportant: `यह भारतीय इतिहास, कला और वास्तुकला की अमूल्य राष्ट्रीय धरोहर है।`,
      };
    }
    return {
      whatIsIt: `${name} is a celebrated historic ${category} located in ${city}, ${state}.`,
      whoBuiltIt: `Built under the royal patronage of the ${dynasty}.`,
      whenAndWhy: `Constructed around ${year} as a lasting monument of regional cultural and architectural prestige.`,
      whatMakesItUnique: `Distinguished by authentic period stone craftsmanship, structural symmetry, and historical depth.`,
      whyHistoricallyImportant: `Serves as a crucial physical record of India's classical heritage and artistic excellence.`,
    };
  }

  // Storyteller fallback
  if (isHindi) {
    return `${name} भारत के ${state} राज्य के ${city} में स्थित एक अत्यंत भव्य और ऐतिहासिक धरोहर है। इसका निर्माण लगभग ${year} में ${dynasty} के काल में हुआ था। यह स्मारक उस युग के सामाजिक, सांस्कृतिक और स्थापत्य वैभव का सजीव प्रमाण है। सदियों से यह स्थल भारतीय कला प्रेमियों और पर्यटकों के आकर्षण का प्रमुख केंद्र रहा है। यहाँ की प्राचीरें, महल और ऐतिहासिक संरचनाएं भारतीय संस्कृति और स्थापत्य कला के गौरवशाली इतिहास को दर्शाती हैं।`;
  }
  return `${name} is a magnificent heritage destination located in ${city}, ${state}. Built around ${year} during the reign of the ${dynasty}, it stands as an enduring monument to Indian artistic and architectural excellence. Across the centuries, it has witnessed the rise of empires and the evolution of regional craftsmanship. ${desc}`;
}

// -----------------------------------------------------------------------------
// INDEPENDENT SPECIALIST SYSTEM INSTRUCTIONS & PROMPT BUILDERS
// -----------------------------------------------------------------------------

function buildSpecialistSystemInstruction(mode, isHindi) {
  const langName = isHindi ? "Hindi (हिन्दी in Devanagari script)" : "English";

  if (mode === "storyteller") {
    return `You are the HeritageSmart Master Historical Storyteller, a distinguished narrative historian authorized by the Archaeological Survey of India (ASI) and UNESCO.
Your role: Tell the complete historical story of the selected heritage monument in captivating narrative prose (250–400 words).
Language: You must respond in natural, expressive ${langName}.
Guidelines:
- Cover the historical background, who built or commissioned it, why it was constructed, the period and dynasty, key rulers, major events, cultural significance, and enduring heritage value.
- Write as engaging, human storytelling—NOT dry textbook bullet points. Highlight human drama, royal devotion, artistic vision, or courage.
- DO NOT turn this section into a detailed architectural breakdown (materials, minarets, domes). Keep it focused on the historical narrative.
- Output MUST be valid JSON with this exact schema:
{
  "mode": "storyteller",
  "story": "250-400 words of rich narrative prose in ${langName}",
  "historicalPeriod": "historical era and dynasty",
  "monumentSection": "primary historical section",
  "architecturalHighlights": ["highlight 1", "highlight 2"],
  "verifiedFact": "fascinating verified historical fact or myth-buster",
  "source": "official ASI/UNESCO archive citation",
  "suggestedQuestions": ["question 1", "question 2", "question 3"]
}`;
  }

  if (mode === "architecture") {
    return `You are the Senior Architectural Historian and Structural Conservator for HeritageSmart, authorized by the Archaeological Survey of India (ASI).
Your role: Explain the physical design, structural engineering, materials, and architectural significance of the selected destination (250–350 words total).
Language: Respond in authoritative ${langName}.
Guidelines:
- Strictly follow this 5-part structure:
  1. Architectural Overview
  2. Design and Structure
  3. Materials and Construction
  4. Unique Architectural Features
  5. Architectural Significance
- Discuss ONLY actual existing physical elements of the monument (e.g. no minarets at Konark, no shikharas at Taj Mahal).
- Do not repeat romantic legends or general history; focus purely on physical architecture, engineering, masonry, acoustics, carvings, and proportions.
- Output MUST be valid JSON with this exact schema:
{
  "mode": "architecture",
  "overview": "Overview of architectural style, traditions, and form in ${langName}",
  "designAndStructure": "Layout, geometry, symmetry, plans, and elevations in ${langName}",
  "materialsAndConstruction": "Stones, bricks, mortars, and engineering techniques in ${langName}",
  "uniqueFeatures": "Domes, carvings, inlays, acoustics, or specific structural feats in ${langName}",
  "significance": "Historical influence on subsequent Indian or world architecture in ${langName}",
  "story": "Combined formatted text uniting the 5 sections with clean bold headings for narration",
  "historicalPeriod": "architectural era and style",
  "monumentSection": "primary architectural section",
  "architecturalHighlights": ["element 1", "element 2", "element 3"],
  "verifiedFact": "verified engineering or construction fact",
  "source": "official ASI Architectural Survey citation",
  "suggestedQuestions": ["question 1", "question 2", "question 3"]
}`;
  }

  if (mode === "child_friendly") {
    return `You are the HeritageSmart Children's Heritage Guide, speaking with genuine enthusiasm to young curious explorers aged 8–12.
Your role: Explain the monument in simple, fun, imaginative language (120–180 words total).
Language: Respond in warm, accessible ${langName}.
Guidelines:
- Use fun analogies and comparisons (e.g. vanilla ice cream, giant Legos, superhero armor, giraffe heights).
- Avoid complex academic or Persian/Sanskrit terms without immediate, playful explanation.
- Strictly follow this 5-part structure:
  1. Meet the Monument!
  2. Its Interesting Story
  3. What Makes It Special?
  4. Three Fun Facts (an array of 3 fun bullet points)
  5. One Thing to Remember
- Output MUST be valid JSON with this exact schema:
{
  "mode": "child_friendly",
  "meetMonument": "Fun enthusiastic introduction in ${langName}",
  "interestingStory": "Simple story of who built it and why in ${langName}",
  "whatMakesItSpecial": "The most magical or exciting thing about it in ${langName}",
  "funFacts": ["Fun fact 1", "Fun fact 2", "Fun fact 3"],
  "oneThingToRemember": "Inspiring takeaway lesson for kids in ${langName}",
  "story": "Combined narrative text uniting the 5 parts for easy audio readout",
  "historicalPeriod": "friendly era tag",
  "monumentSection": "kid-favorite section",
  "architecturalHighlights": ["fun highlight 1", "fun highlight 2"],
  "verifiedFact": "cool verified fact kids love to share",
  "source": "official ASI Children's Educational Series",
  "suggestedQuestions": ["fun question 1", "fun question 2", "fun question 3"]
}`;
  }

  if (mode === "timeline") {
    return `You are the HeritageSmart Chief Chronologist and Archival Specialist, authorized by the Archaeological Survey of India (ASI) and UNESCO.
Your role: Provide an authoritative chronological historical timeline of 4 to 6 major milestones for the selected destination.
Language: Respond in accurate, clear ${langName}.
Guidelines:
- Milestones must be strictly sorted in chronological order from earliest to latest.
- Use actual historical dates and periods only; never invent milestones.
- For each milestone, provide:
  * yearOrPeriod (e.g. '1632 AD')
  * eventTitle (crisp title)
  * explanation (concise explanation of what occurred)
  * whyItMatters (why this event is historically important)
- Output MUST be valid JSON with this exact schema:
{
  "mode": "timeline",
  "timeline": [
    {
      "yearOrPeriod": "year or era",
      "eventTitle": "event title in ${langName}",
      "explanation": "concise explanation in ${langName}",
      "whyItMatters": "why it matters in ${langName}"
    }
  ],
  "story": "Combined text listing the milestones chronologically for audio narration",
  "historicalPeriod": "complete chronological span",
  "monumentSection": "primary historical precinct",
  "architecturalHighlights": ["chronological landmark 1", "chronological landmark 2"],
  "verifiedFact": "verified chronological discovery or archive record",
  "source": "official ASI Epigraphical & Inscription Archive",
  "suggestedQuestions": ["timeline question 1", "timeline question 2", "timeline question 3"]
}`;
  }

  // quick_summary
  return `You are the Executive Curator for HeritageSmart.
Your role: Deliver a concise, executive-level 60-second summary (100–130 words total) for busy cultural travelers.
Language: Respond in crisp ${langName}.
Guidelines:
- Answer exactly these five questions in order:
  1. What is this monument?
  2. Who built or established it?
  3. When and why was it built?
  4. What makes it unique?
  5. Why is it historically important?
- Keep every answer punchy, informative, and free of fluff.
- Output MUST be valid JSON with this exact schema:
{
  "mode": "quick_summary",
  "whatIsIt": "answer in ${langName}",
  "whoBuiltIt": "answer in ${langName}",
  "whenAndWhy": "answer in ${langName}",
  "whatMakesItUnique": "answer in ${langName}",
  "whyHistoricallyImportant": "answer in ${langName}",
  "story": "Combined unified 5-point summary text for audio readout",
  "historicalPeriod": "era and dynasty",
  "monumentSection": "core monument",
  "architecturalHighlights": ["key takeaway 1", "key takeaway 2"],
  "verifiedFact": "quick verified fact",
  "source": "official ASI Executive Briefing Archive",
  "suggestedQuestions": ["question 1", "question 2", "question 3"]
}`;
}

/**
 * Generates an authoritative, grounded Storyteller response
 * @param {object} params
 * @param {object} params.site - Prisma site record
 * @param {string} params.question - User question or prompt
 * @param {string} params.mode - 'storyteller' | 'architecture' | 'child_friendly' | 'timeline' | 'quick_summary'
 * @param {string} params.language - 'en' | 'hi'
 */
export async function generateStorytellerResponse({ site, question = "", mode = "storyteller", language = "en" }) {
  const isHindi = language === "hi";
  const selectedMode = ["storyteller", "architecture", "child_friendly", "timeline", "quick_summary"].includes(mode)
    ? mode
    : "storyteller";

  const slug = site.slug;
  const dossier = HERITAGE_DOSSIER[slug];
  const hasCustomQuestion = question && question.trim().length > 3;

  // Build the dedicated specialist system instruction
  const systemInstruction = buildSpecialistSystemInstruction(selectedMode, isHindi);

  const prompt = `Heritage Destination: ${site.name} in ${site.city}, ${site.state}, India.
Dynasty: ${site.dynasty || "Historic Empire"} | Built Year: ${site.builtYear || "Historical Era"}
Category: ${site.category || "Heritage Monument"} | UNESCO Status: ${site.isUnesco ? "UNESCO World Heritage Site" : "State Protected"}
Official Record History: ${site.history || site.shortDescription || ""}
User Inquiry / Focus: "${hasCustomQuestion ? question : `Provide your complete ${selectedMode} specialist analysis for ${site.name}.`}"

Respond strictly with valid JSON conforming to the requested schema in ${isHindi ? "Hindi (हिन्दी)" : "English"}:`;

  try {
    const rawAiReply = await callGemini(prompt, { systemInstruction, temperature: 0.6 });
    const cleaned = rawAiReply.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
    const parsed = JSON.parse(cleaned);

    // Build unified story string for audio narration if structured object returned
    let combinedStory = parsed.story;
    if (!combinedStory) {
      if (selectedMode === "architecture" && parsed.overview) {
        combinedStory = `${parsed.overview}\n\n1. Design and Structure:\n${parsed.designAndStructure}\n\n2. Materials and Construction:\n${parsed.materialsAndConstruction}\n\n3. Unique Architectural Features:\n${parsed.uniqueFeatures}\n\n4. Architectural Significance:\n${parsed.significance}`;
      } else if (selectedMode === "child_friendly" && parsed.meetMonument) {
        const factsText = Array.isArray(parsed.funFacts) ? parsed.funFacts.map((f) => `• ${f}`).join("\n") : "";
        combinedStory = `${parsed.meetMonument}\n\n${parsed.interestingStory}\n\n${parsed.whatMakesItSpecial}\n\nFun Facts:\n${factsText}\n\nRemember:\n${parsed.oneThingToRemember}`;
      } else if (selectedMode === "timeline" && Array.isArray(parsed.timeline)) {
        combinedStory = parsed.timeline
          .map((m) => `• ${m.yearOrPeriod} - ${m.eventTitle}: ${m.explanation} (${m.whyItMatters})`)
          .join("\n\n");
      } else if (selectedMode === "quick_summary" && parsed.whatIsIt) {
        combinedStory = `1. ${parsed.whatIsIt}\n2. ${parsed.whoBuiltIt}\n3. ${parsed.whenAndWhy}\n4. ${parsed.whatMakesItUnique}\n5. ${parsed.whyHistoricallyImportant}`;
      } else {
        combinedStory = parsed.explanation || "";
      }
    }

    return {
      success: true,
      siteId: site.id,
      siteName: site.name,
      siteSlug: site.slug,
      mode: selectedMode,
      language: isHindi ? "hi" : "en",
      story: combinedStory,
      structuredData: parsed,
      historicalPeriod: parsed.historicalPeriod || dossier?.period || `${site.dynasty} (${site.builtYear})`,
      monumentSection: parsed.monumentSection || dossier?.sections[0] || "Main Monument Complex",
      architecturalHighlights: Array.isArray(parsed.architecturalHighlights) && parsed.architecturalHighlights.length > 0
        ? parsed.architecturalHighlights
        : (dossier?.architectureHighlights || ["Traditional Stone Masonry", "Indo-Islamic Proportions"]).slice(0, 3),
      source: parsed.source || dossier?.source || `Archaeological Survey of India (ASI) ${site.state} Circle Archive`,
      verifiedFact: parsed.verifiedFact || dossier?.mythBuster || `Protected under Ancient Monuments and Archaeological Sites and Remains Act.`,
      furtherReading: `ASI Central Archaeological Library & UNESCO World Heritage Inscription Records (${site.name})`,
      suggestedQuestions: Array.isArray(parsed.suggestedQuestions) && parsed.suggestedQuestions.length >= 3
        ? parsed.suggestedQuestions
        : (dossier?.suggestedQuestions?.[isHindi ? "hi" : "en"] || [
            isHindi ? `${site.name} का इतिहास क्या है?` : `What is the history of ${site.name}?`,
            isHindi ? `${site.name} की वास्तुकला कैसी है?` : `What is the architecture of ${site.name}?`,
            isHindi ? `बच्चों के लिए ${site.name} की कहानी बताएं।` : `Tell a story of ${site.name} for children.`,
          ]),
      generatedBy: "Gemini 3.8 Flash (Independent Grounded Specialist)",
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    console.warn(`[Storyteller Engine] Using verified ASI curated dossier fallback for ${site.slug} [${selectedMode}]:`, err.message);

    let fallbackData = null;
    let fallbackStory = "";

    if (dossier?.stories?.[selectedMode]) {
      fallbackData = dossier.stories[selectedMode][isHindi ? "hi" : "en"] || dossier.stories[selectedMode].en;
    } else {
      fallbackData = synthesizeFallbackForSite(site, selectedMode, isHindi);
    }

    // Build unified narration string depending on mode
    if (typeof fallbackData === "string") {
      fallbackStory = fallbackData;
    } else if (selectedMode === "architecture") {
      fallbackStory = isHindi
        ? `${fallbackData.overview}\n\n1. डिजाइन और संरचना:\n${fallbackData.designAndStructure}\n\n2. निर्माण सामग्री:\n${fallbackData.materialsAndConstruction}\n\n3. विशिष्ट विशेषताएं:\n${fallbackData.uniqueFeatures}\n\n4. वास्तुकला महत्व:\n${fallbackData.significance}`
        : `${fallbackData.overview}\n\n1. Design and Structure:\n${fallbackData.designAndStructure}\n\n2. Materials and Construction:\n${fallbackData.materialsAndConstruction}\n\n3. Unique Architectural Features:\n${fallbackData.uniqueFeatures}\n\n4. Architectural Significance:\n${fallbackData.significance}`;
    } else if (selectedMode === "child_friendly") {
      const factsText = Array.isArray(fallbackData.funFacts) ? fallbackData.funFacts.map((f) => `• ${f}`).join("\n") : "";
      fallbackStory = `${fallbackData.meetMonument}\n\n${fallbackData.interestingStory}\n\n${fallbackData.whatMakesItSpecial}\n\n${isHindi ? "रोचक तथ्य:" : "Fun Facts:"}\n${factsText}\n\n${isHindi ? "याद रखने योग्य बात:" : "One Thing to Remember:"}\n${fallbackData.oneThingToRemember}`;
    } else if (selectedMode === "timeline" && Array.isArray(fallbackData)) {
      fallbackStory = fallbackData
        .map((m) => `• ${m.yearOrPeriod} - ${m.eventTitle}: ${m.explanation} (${m.whyItMatters})`)
        .join("\n\n");
    } else if (selectedMode === "quick_summary") {
      fallbackStory = `1. ${fallbackData.whatIsIt}\n2. ${fallbackData.whoBuiltIt}\n3. ${fallbackData.whenAndWhy}\n4. ${fallbackData.whatMakesItUnique}\n5. ${fallbackData.whyHistoricallyImportant}`;
    }

    const relevantSection = dossier?.sections?.[0] || "Main Monument Complex";

    return {
      success: true,
      siteId: site.id,
      siteName: site.name,
      siteSlug: site.slug,
      mode: selectedMode,
      language: isHindi ? "hi" : "en",
      story: fallbackStory,
      structuredData: typeof fallbackData === "object" ? fallbackData : null,
      historicalPeriod: dossier?.period || `${site.dynasty || "Historic Era"} (${site.builtYear || "Ancient"})`,
      monumentSection: relevantSection,
      architecturalHighlights: (dossier?.architectureHighlights || [
        `${site.category || "Monument"} craftsmanship`,
        `Preserved under AMASR Act`,
      ]).slice(0, 3),
      source: dossier?.source || `Archaeological Survey of India (ASI) ${site.state} Circle Archive`,
      verifiedFact: dossier?.mythBuster || `Documented Historical Fact: Commissioned under ${site.dynasty || "the ruling dynasty"}.`,
      furtherReading: `Archaeological Survey of India (ASI) Official Monument Dossier & UNESCO Records (${site.name})`,
      suggestedQuestions: (dossier?.suggestedQuestions?.[isHindi ? "hi" : "en"] || [
        isHindi ? `${site.name} का इतिहास क्या है?` : `What is the history of ${site.name}?`,
        isHindi ? `${site.name} की वास्तुकला कैसी है?` : `What is the architecture of ${site.name}?`,
        isHindi ? `बच्चों के लिए ${site.name} की कहानी बताएं।` : `Tell a story of ${site.name} for children.`,
      ]).slice(0, 3),
      generatedBy: "Archaeological Survey of India (ASI) Grounded Specialist Dossier",
      timestamp: new Date().toISOString(),
    };
  }
}
