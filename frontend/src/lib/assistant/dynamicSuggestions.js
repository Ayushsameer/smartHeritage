// frontend/src/lib/assistant/dynamicSuggestions.js
// Context-Driven Dynamic Follow-Up Prompt Generator

/**
 * Generates meaningful, non-repetitive follow-up chips based on the active turn context.
 *
 * @param {object} params
 * @param {object|null} params.site - Resolved destination object
 * @param {string|null} params.city - Detected city (e.g. "Ludhiana")
 * @param {string|null} params.state - Detected state (e.g. "Punjab")
 * @param {string} params.intent - Detected intent
 * @param {string} params.language - "en" | "hi" | "hinglish"
 * @returns {Array<string>} Array of 3-4 highly relevant follow-up questions
 */
export function generateDynamicSuggestions({ site, city, state, intent, language = "en" }) {
  const isHi = language === "hi";
  const isHinglish = language === "hinglish";

  // Case 1: Specific Destination Active (e.g. Taj Mahal)
  if (site) {
    if (isHi) {
      return [
        `${site.name} के टिकट बुक करें`,
        `${site.name} की लाइव भीड़ चेक करें`,
        `${site.name} घूमने का सबसे अच्छा समय क्या है?`,
        `${site.name} को मैप पर दिखाएं`,
      ];
    }
    if (isHinglish) {
      return [
        `${site.name} ke tickets book karein`,
        `${site.name} ki live crowd check karein`,
        `${site.name} ghoomne ka best time kya hai?`,
        `${site.name} ko map par dikhao`,
      ];
    }
    return [
      `Book ${site.name} tickets`,
      `Check live crowd at ${site.name}`,
      `Find the best visiting time for ${site.name}`,
      `Explore ${site.name} location on map`,
    ];
  }

  // Case 2: Specific City Active (e.g. Ludhiana)
  if (city === "Ludhiana" || state === "Punjab") {
    if (isHi) {
      return [
        "पंजाब के प्रमुख ऐतिहासिक स्थल कौन से हैं?",
        "लुधियाना का इतिहास विस्तार से बताएं",
        "अमृतसर के स्वर्ण मंदिर के बारे में बताएं",
        "धरोहर यात्रा के लिए उपयोगी सुझाव दें",
      ];
    }
    if (isHinglish) {
      return [
        "Punjab ke famous historical places kaunse hain?",
        "Ludhiana ki history detail mein samjhao",
        "Golden Temple Amritsar ke baare mein batao",
        "Punjab trip ke liye travel tips do",
      ];
    }
    return [
      "Explore heritage destinations in Punjab",
      "Learn about the history of Punjab",
      "Tell me about the Golden Temple in Amritsar",
      "Travel tips for visiting Punjab",
    ];
  }

  // Case 3: Other Regional Inquiry (Jaipur, Rajasthan, etc.)
  if (city || state) {
    const regionName = city || state;
    if (isHi) {
      return [
        `${regionName} के प्रमुख पर्यटन स्थल कौन से हैं?`,
        `${regionName} का इतिहास समझाइए`,
        "भारत के 16 प्रमुख यूनेस्को स्मारक दिखाएं",
        "धरोहर मैप खोलें",
      ];
    }
    if (isHinglish) {
      return [
        `${regionName} ke main tourist attractions kaunse hain?`,
        `${regionName} ki history samjhao`,
        "India ke 16 UNESCO monuments dikhao",
        "Heritage map open karo",
      ];
    }
    return [
      `What are the top attractions in ${regionName}?`,
      `Learn about the history of ${regionName}`,
      "Explore all 16 heritage destinations",
      "Show destinations on map",
    ];
  }

  // Case 4: General AI, Technology, or History
  if (intent === "GENERAL_CONVERSATION") {
    if (isHi) {
      return [
        "ताजमहल के बारे में बताएं",
        "एक मजेदार चुटकुला सुनाओ",
        "भारत का इतिहास संक्षेप में समझाइए",
        "आप मेरी यात्रा में कैसे मदद कर सकते हैं?",
      ];
    }
    if (isHinglish) {
      return [
        "Taj Mahal ke baare mein batao",
        "Ek mazedaar travel joke sunao",
        "Indian history simple shabdon mein samjhao",
        "Aap meri travel planning mein kaise help kar sakte ho?",
      ];
    }
    return [
      "Tell me about the Taj Mahal",
      "Tell me a travel joke",
      "Explain Indian history in simple words",
      "What can you do for me?",
    ];
  }

  // Default Fallback Suggestions
  if (isHi) {
    return [
      "ताजमहल के टिकट कैसे बुक करें?",
      "हम्पी की लाइव भीड़ दिखाएं",
      "लाल किले की वास्तुकला समझाइए",
      "सभी स्मारक मैप पर देखें",
    ];
  }
  if (isHinglish) {
    return [
      "Taj Mahal tickets kaise book karein?",
      "Hampi ki live crowd dikhao",
      "Red Fort ki architecture samjhao",
      "Sabhi monuments map par dekhein",
    ];
  }
  return [
    "Book Taj Mahal tickets",
    "Show live crowd at Hampi",
    "Explain Red Fort architecture",
    "Show all destinations on map",
  ];
}
