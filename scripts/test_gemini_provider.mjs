// scripts/test_gemini_provider.mjs
import fs from 'fs';
import path from 'path';

// Parse frontend/.env.local
const envPath = path.resolve('frontend/.env.local');
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  content.split('\n').forEach(line => {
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

import('../frontend/src/lib/assistant/geminiProvider.js').then(async (m) => {
  try {
    console.log('Testing executeGeminiTurn with 3-key failover...');
    const result = await m.executeGeminiTurn('What is the capital of Punjab? Answer in one sentence.');
    console.log('[SUCCESS] Model:', result.model);
    console.log('[SUCCESS] Key:', result.keyId);
    console.log('[SUCCESS] Attempts sequence:');
    result.attempts.forEach(a => {
      console.log(`  - ${a.model} (${a.keyId}): ${a.status} ${a.statusCode || ''} ${a.error || ''}`);
    });
    console.log('[ANSWER]:', result.text.trim());
  } catch (err) {
    console.error('[FAILED]:', err.message);
    if (err.attempts) {
      err.attempts.forEach(a => {
        console.log(`  - ${a.model} (${a.keyId}): ${a.status} ${a.statusCode || ''} ${a.error || ''}`);
      });
    }
  }
});
