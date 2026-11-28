// frontend/src/lib/touristGuideEngine.js
// Clean bridge delegating to the new modular assistant architecture.

import { processAssistantMessage } from "./assistant/chatEngine.js";

export async function processTouristGuideTurn(params) {
  return processAssistantMessage(params);
}

export * from "./assistant/index.js";
