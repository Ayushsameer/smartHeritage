// frontend/src/lib/assistant/geminiProvider.js
// Enterprise-Grade Google Gemini AI Provider for HeritageSmart AI Assistant
// Direct Delegator to the Centralized Backend Gemini Integration (@/lib/gemini.js)
// Unifies key management (GEMINI_API_KEY, GEMINI_API_KEY_1..3), request failover, and credential security.

export {
  MODEL_PRIORITY as VERIFIED_MODELS,
  ASSISTANT_SYSTEM_INSTRUCTION,
  getThreeConfiguredKeys,
  executeGeminiTurn,
} from "../gemini.js";
