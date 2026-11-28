// frontend/src/lib/assistant/chatEngine.js
// Master Conversational AI Assistant Orchestrator for HeritageSmart
// Unites intent detection, pronoun continuity, action selection, 3-key Gemini failover, and grounded knowledge.

import { detectUserIntent, INTENTS } from "./intentDetector.js";
import { resolveDestinationContext, resolveRegionalContext, SITES_REGISTRY } from "./destinationRecognizer.js";
import { selectNavigationActions } from "./actionSelector.js";
import { generateDynamicSuggestions } from "./dynamicSuggestions.js";
import { executeGeminiTurn, ASSISTANT_SYSTEM_INSTRUCTION } from "./geminiProvider.js";
import { DOSSIERS } from "./generalKnowledgeDossier.js";

/**
 * Synthesize authentic grounded fallback when Gemini is completely unavailable or quota-exhausted across all 3 keys.
 */
function synthesizeGroundedResponse({ query, intent, resolvedSite, city, state, language, compareSites }) {
  const isHi = language === "hi";
  const isHinglish = language === "hinglish";
  const langKey = isHi ? "hi" : isHinglish ? "hinglish" : "en";

  // 1. City / State Grounded Dossiers (e.g. Ludhiana, Punjab)
  if (city && DOSSIERS.cities[city]) {
    return DOSSIERS.cities[city][langKey] || DOSSIERS.cities[city].en;
  }
  if (state && DOSSIERS.states[state]) {
    return DOSSIERS.states[state][langKey] || DOSSIERS.states[state].en;
  }

  // 2. Specific Topics
  if (/\b(history|itihas)\b/i.test(query) && !resolvedSite) {
    return DOSSIERS.topics.indianHistory[langKey] || DOSSIERS.topics.indianHistory.en;
  }
  if (/\b(artificial intelligence|\bai\b|technology)\b/i.test(query)) {
    return DOSSIERS.topics.artificialIntelligence[langKey] || DOSSIERS.topics.artificialIntelligence.en;
  }
  if (/\b(joke|chutkula|hansi|funny)\b/i.test(query)) {
    const jokesList = DOSSIERS.topics.jokes[langKey] || DOSSIERS.topics.jokes.en;
    return jokesList[Math.floor(Math.random() * jokesList.length)];
  }

  // 3. Capabilities Explanation
  if (intent === INTENTS.CAPABILITIES) {
    if (isHi) {
      return `नमस्ते! मैं **हेरिटेजस्मार्ट एआई टूरिस्ट गाइड** हूँ — भारत का राष्ट्रीय बुद्धिमान पर्यटन एवं धरोहर सहायक।

### मेरी मुख्य क्षमताएं:
1. **सामान्य ज्ञान एवं संवाद:** भारत के शहरों (जैसे लुधियाना, जयपुर, अमृतसर), राज्यों, इतिहास, संस्कृति और सामान्य प्रश्नों के सटीक उत्तर देना।
2. **स्मार्ट टिकट बुकिंग:** ताजमहल, हम्पी, लाल किला समेत सभी 16 यूनेस्को/एएसआई स्मारकों के आधिकारिक ई-टिकट बुक कराना।
3. **लाइव भीड़ व प्रवेश सेंसर:** गेट टर्नस्टाइल सेंसरों से लाइव फुटफॉल और भीड़ घनत्व की निगरानी।
4. **भ्रमण का सर्वोत्तम समय:** मौसम सूचकांक और सुनहरी धूप के आधार पर शांत सुबह का समय सुझाना।
5. **जीआईएस मानचित्र व तुलना:** स्मारकों की भौगोलिक स्थिति और ऐतिहासिक वास्तुकला की तुलना।

आप मुझसे किसी भी विषय पर पूछ सकते हैं!`;
    }
    if (isHinglish) {
      return `Namaste! Main **HeritageSmart AI Tourist Guide** hoon — aapka intelligent tourism companion.

### Main Capabilities:
1. **General Chat & Knowledge:** Indian cities (Ludhiana, Jaipur, Amritsar), states, Indian history aur general queries ka accurate explanation.
2. **Smart Ticket Booking:** Taj Mahal, Hampi, Red Fort ke digital QR admission tickets book karna.
3. **Live Crowd Telemetry:** Real-time gate turnstile rush monitor karna.
4. **Best Time to Visit:** Hourly crowd predictions aur pleasant weather timings batana.
5. **Interactive GIS Map & Compare:** Monuments ko map par dekhna aur compare karna.

Aap mujhse kuch bhi pooch sakte hain!`;
    }
    return `Namaste! I am the **HeritageSmart AI Tourist Guide**, your conversational companion and national smart tourism navigator.

### What I Can Do For You:
1. **General Conversational AI:** Answer questions on Indian cities (such as Ludhiana, Jaipur, Amritsar), states (Punjab, Rajasthan), dynastic history, science, AI, and everyday travel queries.
2. **Smart Ticket Booking:** Instant digital QR ticket reservations across India's 16 monitored UNESCO & ASI monuments.
3. **Live Crowd Telemetry:** Real-time footfall sensor updates from monument entrance turnstiles.
4. **Optimal Visiting Hours:** Hourly prediction curves to pinpoint cool, tranquil morning or sunset golden hour windows.
5. **Interactive GIS Mapping & Site Comparison:** Architectural matrix comparisons and geo-spatial site discovery.

Feel free to ask me anything about Indian heritage, travel advice, or request website navigation!`;
  }

  // 4. Comparison Grounded Summary
  if (intent === INTENTS.DESTINATION_COMPARISON && Array.isArray(compareSites) && compareSites.length >= 2) {
    const [sA, sB] = compareSites;
    if (isHi) {
      return `**${sA.name}** और **${sB.name}** की तुलना:
- **${sA.name}:** ${sA.city}, ${sA.state} में स्थित, टिकट दर ₹${sA.startingPrice || 50} से शुरू।
- **${sB.name}:** ${sB.city}, ${sB.state} में स्थित, टिकट दर ₹${sB.startingPrice || 50} से शुरू।

दोनों स्मारकों की वास्तुकला, भीड़ सूचकांक और सुविधाओं की विस्तृत तुलना के लिए नीचे दिया गया बटन दबाएं।`;
    }
    return `### Comparison: **${sA.name}** vs **${sB.name}**
- **${sA.name}:** Located in ${sA.city}, ${sA.state}. Starting entry tariff: ₹${sA.startingPrice || 50}.
- **${sB.name}:** Located in ${sB.city}, ${sB.state}. Starting entry tariff: ₹${sB.startingPrice || 50}.

Both monuments are monumental chapters in Indian history. Use the button below to view their side-by-side architectural and telemetry matrix.`;
  }

  // 5. Destination-Specific Fallbacks
  if (resolvedSite) {
    if (intent === INTENTS.TICKET_BOOKING) {
      return isHi
        ? `**${resolvedSite.name}** के आधिकारिक प्रवेश टिकट ₹${resolvedSite.startingPrice || 50} से उपलब्ध हैं। आप नीचे दिए गए बटन पर क्लिक करके सीधे स्लॉट बुक कर सकते हैं।`
        : isHinglish
        ? `**${resolvedSite.name}** ke verified tickets ₹${resolvedSite.startingPrice || 50} se start hote hain. Aap direct booking button se apna slot reserve kar sakte hain.`
        : `Verified entry tickets for **${resolvedSite.name}** are available starting from ₹${resolvedSite.startingPrice || 50}. You can proceed with rapid digital booking below.`;
    }
    if (intent === INTENTS.LIVE_CROWD) {
      return isHi
        ? `**${resolvedSite.name}** के प्रवेश द्वारों पर लाइव टर्नस्टाइल टेलीमेट्री सक्रिय है। वर्तमान फुटफॉल और क्षमता देखने के लिए लाइव क्राउड डैशबोर्ड खोलें।`
        : isHinglish
        ? `**${resolvedSite.name}** par live turnstile sensors active hain. Real-time crowd occupancy check karne ke liye live dashboard open karein.`
        : `Live turnstile telemetry is active at **${resolvedSite.name}**. You can monitor real-time sensor footfall and gate density on the live dashboard below.`;
    }
    if (intent === INTENTS.BEST_TIME) {
      return isHi
        ? `**${resolvedSite.name}** घूमने का सर्वोत्तम समय शांत सुबह (सूर्योदय से 9:00 AM) या शाम की सुनहरी धूप (4:00 PM से 6:00 PM) है। विस्तृत पूर्वानुमान नीचे देखें।`
        : isHinglish
        ? `**${resolvedSite.name}** visit karne ka sabse accha time subah sunrise se 9:00 AM ya sham ko 4:00 PM se 6:00 PM tak hai.`
        : `The optimal window to visit **${resolvedSite.name}** is early morning (sunrise to 9:00 AM) or late afternoon (4:00 PM to 6:00 PM) for tranquil conditions and soft golden hour light.`;
    }
    if (intent === INTENTS.MAP_DISCOVERY) {
      return isHi
        ? `**${resolvedSite.name}** ${resolvedSite.city}, ${resolvedSite.state} में स्थित है। इसका सटीक जीपीएस नेविगेशन और परिधि मैप नीचे उपलब्ध है।`
        : isHinglish
        ? `**${resolvedSite.name}** ${resolvedSite.city}, ${resolvedSite.state} mein sthit hai. Niche diye gaye map link se exact location open karein.`
        : `**${resolvedSite.name}** is situated in ${resolvedSite.city}, ${resolvedSite.state}. You can view its exact coordinates and tourist amenities on the interactive GIS map below.`;
    }
    return isHi
      ? `**${resolvedSite.name}** ${resolvedSite.city}, ${resolvedSite.state} में स्थित भारत की ऐतिहासिक धरोहर है। इसका संपूर्ण इतिहास और वास्तुकला विवरण नीचे दिए गए लिंक पर उपलब्ध है।`
      : isHinglish
      ? `**${resolvedSite.name}** ${resolvedSite.city}, ${resolvedSite.state} ki shandaar UNESCO/ASI heritage site hai. Iska poora history page dekhne ke liye button click karein.`
      : `**${resolvedSite.name}** in ${resolvedSite.city}, ${resolvedSite.state} is one of India's most celebrated heritage landmarks. Explore its complete architectural chronicles below.`;
  }

  // General Catch-all Fallback
  if (isHi) {
    return "भारत की समृद्ध सांस्कृतिक धरोहर, स्मारकों के इतिहास, टिकट बुकिंग और लाइव भीड़ की जानकारी के लिए मैं हमेशा उपलब्ध हूँ। आप क्या जानना चाहते हैं?";
  }
  if (isHinglish) {
    return "Main aapki travel planning, Indian heritage, tickets booking aur live crowd check karne mein poori help kar sakta hoon. Aap kya explore karna chahte hain?";
  }
  return "I am here to assist you with conversational inquiries, Indian heritage discoveries, ticket bookings, live crowd monitoring, and route planning. What would you like to explore today?";
}

/**
 * Main turn handler for the AI Tourist Guide Assistant.
 *
 * @param {object} params
 * @param {string} params.message - Raw user query
 * @param {number|null} params.siteId - Active site ID context if any
 * @param {string} params.language - "en" | "hi" | "hinglish"
 * @param {Array} params.history - Previous conversation turns
 * @param {object} params.activeSite - Active site object { id, slug, name }
 * @returns {Promise<object>} Structured response payload
 */
export async function processAssistantMessage({
  message,
  siteId = null,
  language = "en",
  history = [],
  activeSite = null,
}) {
  const query = (message || "").trim();
  const lang = language === "hi" ? "hi" : language === "hinglish" ? "hinglish" : "en";

  // 1. Resolve Destination & Pronoun Context
  const { resolvedSite, compareSites, isPronounResolution } = resolveDestinationContext(query, {
    siteId,
    activeSite,
    history,
  });

  // 2. Resolve Regional / City Context (e.g. Ludhiana, Punjab)
  const { city, state } = resolveRegionalContext(query);

  // 3. Detect Intent
  const { intent, secondaryIntent, isMultiIntent } = detectUserIntent(query, {
    resolvedSite,
    compareSites,
    history,
  });

  // 4. Select Actionable Website Navigation Routes
  const { action, secondaryAction } = selectNavigationActions(intent, {
    resolvedSite,
    compareSites,
    city,
    state,
    language: lang,
  });

  // 5. Generate Contextual Dynamic Suggestions
  const suggestedQuestions = generateDynamicSuggestions({
    site: resolvedSite,
    city,
    state,
    intent,
    language: lang,
  });

  // 6. Attempt Gemini AI Generative Response with 3-Key Failover
  let reply = "";
  let modelUsed = null;
  let keyUsed = null;
  let attemptsRecord = [];

  // Construct contextual prompt for Gemini
  let contextualPrompt = query;
  if (resolvedSite) {
    contextualPrompt += `\n[Context: The user is discussing the heritage site: ${resolvedSite.name} located in ${resolvedSite.city}, ${resolvedSite.state}. Entry ticket is from ₹${resolvedSite.startingPrice || 50}. ${isPronounResolution ? "(User referred to it using a pronoun like 'it' or 'there')" : ""}]`;
  }
  if (city) {
    contextualPrompt += `\n[Context: The user is inquiring about the Indian city of ${city}${state ? `, ${state}` : ""}.]`;
  }
  if (lang === "hi") {
    contextualPrompt += `\n[Instruction: Respond naturally in fluent Hindi using Devanagari script.]`;
  } else if (lang === "hinglish") {
    contextualPrompt += `\n[Instruction: Respond naturally in modern Hinglish (Romanized conversational Hindi).]`;
  }

  try {
    const geminiResult = await executeGeminiTurn(contextualPrompt, {
      systemInstruction: ASSISTANT_SYSTEM_INSTRUCTION,
      temperature: 0.6,
      timeoutMs: 8000,
    });

    reply = geminiResult.text.trim();
    modelUsed = geminiResult.model;
    keyUsed = geminiResult.keyId;
    attemptsRecord = geminiResult.attempts;
  } catch (err) {
    console.warn(
      `[ChatEngine] Gemini API call failed or exhausted (${err.message}). Serving grounded knowledge fallback.`
    );
    attemptsRecord = err.attempts || [];

    // Synthesize grounded authentic answer
    reply = synthesizeGroundedResponse({
      query,
      intent,
      resolvedSite,
      city,
      state,
      language: lang,
      compareSites,
    });
  }

  return {
    reply,
    action,
    secondaryAction,
    siteId: resolvedSite ? resolvedSite.id : null,
    siteSlug: resolvedSite ? resolvedSite.slug : null,
    siteName: resolvedSite ? resolvedSite.name : null,
    suggestedQuestions,
    intent,
    isMultiIntent,
    secondaryIntent,
    source: "Archaeological Survey of India & UNESCO World Heritage Dossier",
    historicalPeriod: resolvedSite ? `${resolvedSite.city}, ${resolvedSite.state}` : city ? `${city}, Punjab` : "National Heritage Repository",
    model: modelUsed,
    keyId: keyUsed,
    attempts: attemptsRecord,
  };
}
