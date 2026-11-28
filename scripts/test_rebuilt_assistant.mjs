// scripts/test_rebuilt_assistant.mjs
// End-to-end test suite for the Rebuilt HeritageSmart AI Assistant

import fs from 'fs';
import path from 'path';

// Load environment variables from frontend/.env.local
const envPath = path.resolve('frontend/.env.local');
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  content.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      const k = trimmed.slice(0, eqIdx).trim();
      let v = trimmed.slice(eqIdx + 1).trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      process.env[k] = v;
    }
  });
}

import { processAssistantMessage } from '../frontend/src/lib/assistant/chatEngine.js';

const TEST_CASES = [
  {
    id: 1,
    name: 'General Query: Ludhiana',
    message: 'Tell me about Ludhiana.',
    language: 'en',
    validate: (res) => {
      const hasContent = /ludhiana|punjab|manchester/i.test(res.reply);
      const hasSuggestions = res.suggestedQuestions.length > 0;
      return hasContent && hasSuggestions;
    },
  },
  {
    id: 2,
    name: 'General Conversational: Joke',
    message: 'Tell me a joke.',
    language: 'en',
    validate: (res) => {
      return res.reply.length > 20 && !/welcome/i.test(res.reply);
    },
  },
  {
    id: 3,
    name: 'General Knowledge: Indian History in Hindi',
    message: 'Explain Indian history in simple words.',
    language: 'hi',
    validate: (res) => {
      const hasHindiHistory = /इतिहास|सिंधु|मौर्य|मुगल|काल/i.test(res.reply);
      return hasHindiHistory;
    },
  },
  {
    id: 4,
    name: 'Capabilities: What can you do for me?',
    message: 'What can you do for me?',
    language: 'en',
    validate: (res) => {
      const hasCapabilities = /ticket|crowd|heritage|booking/i.test(res.reply);
      return hasCapabilities && res.action?.href === '/sites';
    },
  },
  {
    id: 5,
    name: 'Destination Discovery: Tell me about Taj Mahal',
    message: 'Tell me about Taj Mahal.',
    language: 'en',
    validate: (res) => {
      const isTaj = res.siteId === 68 && res.siteSlug === 'taj-mahal';
      const hasDetailAction = res.action?.href === '/sites/taj-mahal';
      return isTaj && hasDetailAction;
    },
  },
  {
    id: 6,
    name: 'Module Navigation: Book Taj Mahal tickets',
    message: 'Book Taj Mahal tickets.',
    language: 'en',
    validate: (res) => {
      const isBooking = res.action?.href === '/booking/68';
      return isBooking && res.siteId === 68;
    },
  },
  {
    id: 7,
    name: 'Live Crowd: Show live crowd at Hampi',
    message: 'Show live crowd at Hampi.',
    language: 'en',
    validate: (res) => {
      const isHampiCrowd = res.action?.href.startsWith('/live-crowd?site=group-of-monuments-at-hampi');
      return isHampiCrowd && res.siteId === 69;
    },
  },
  {
    id: 8,
    name: 'Best Time: Best time to visit Red Fort?',
    message: 'Best time to visit Red Fort?',
    language: 'en',
    validate: (res) => {
      const isRedFortBestTime = res.action?.href.startsWith('/best-time?site=red-fort-complex');
      return isRedFortBestTime && res.siteId === 70;
    },
  },
  {
    id: 9,
    name: 'GIS Map: Show destinations on map',
    message: 'Show destinations on map.',
    language: 'en',
    validate: (res) => {
      return res.action?.href === '/map';
    },
  },
  {
    id: 10,
    name: 'Comparison: Compare Taj Mahal and Agra Fort',
    message: 'Compare Taj Mahal and Agra Fort.',
    language: 'en',
    validate: (res) => {
      return res.action?.href === '/compare?siteA=68&siteB=71';
    },
  },
  {
    id: 11,
    name: 'User Bookings: Show my bookings',
    message: 'Show my bookings.',
    language: 'en',
    validate: (res) => {
      return res.action?.href === '/my-bookings';
    },
  },
  {
    id: 12,
    name: 'Multi-turn Pronoun Continuity: I want to visit it tomorrow',
    message: 'I want to visit it tomorrow.',
    language: 'en',
    history: [
      { sender: 'user', text: 'Tell me about Taj Mahal.' },
      { sender: 'bot', text: 'Taj Mahal is a magnificent white marble mausoleum in Agra.' },
    ],
    validate: (res) => {
      // Must resolve "it" to Taj Mahal (siteId 68) and offer ticket booking!
      const resolvedTaj = res.siteId === 68;
      const offersBooking = res.action?.href === '/booking/68';
      return resolvedTaj && offersBooking;
    },
  },
];

async function runTests() {
  console.log('================================================================');
  console.log(' HERITAGESMART REBUILT ASSISTANT END-TO-END TEST SUITE');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  for (const tc of TEST_CASES) {
    try {
      const startTime = Date.now();
      const res = await processAssistantMessage({
        message: tc.message,
        language: tc.language,
        history: tc.history || [],
      });
      const duration = Date.now() - startTime;

      const ok = tc.validate(res);
      if (ok) {
        passed++;
        console.log(`[PASS] Test #${tc.id}: ${tc.name} (${duration}ms)`);
        console.log(`       Intent: ${res.intent} | Site: ${res.siteName || 'None'}`);
        console.log(`       Action: ${res.action ? `${res.action.label} -> ${res.action.href}` : 'None'}`);
        console.log(`       Reply snippet: "${res.reply.slice(0, 90).replace(/\n/g, ' ')}..."\n`);
      } else {
        failed++;
        console.error(`[FAIL] Test #${tc.id}: ${tc.name}`);
        console.error(`       Intent: ${res.intent} | Site: ${res.siteName || 'None'}`);
        console.error(`       Action:`, res.action);
        console.error(`       Reply snippet: "${res.reply.slice(0, 120)}..."\n`);
      }
    } catch (e) {
      failed++;
      console.error(`[ERROR] Test #${tc.id}: ${tc.name} threw exception:`, e.message, '\n');
    }
  }

  console.log('================================================================');
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED out of ${TEST_CASES.length} TESTS`);
  console.log('================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
