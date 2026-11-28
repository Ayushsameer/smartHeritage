// frontend/src/lib/assistant/index.js
export { executeGeminiTurn, getThreeConfiguredKeys, ASSISTANT_SYSTEM_INSTRUCTION } from "./geminiProvider.js";
export { detectUserIntent, INTENTS } from "./intentDetector.js";
export { resolveDestinationContext, resolveRegionalContext, SITES_REGISTRY } from "./destinationRecognizer.js";
export { selectNavigationActions, validateAction, ALLOWED_ROUTE_PATTERNS } from "./actionSelector.js";
export { generateDynamicSuggestions } from "./dynamicSuggestions.js";
export { DOSSIERS } from "./generalKnowledgeDossier.js";
export { processAssistantMessage } from "./chatEngine.js";
