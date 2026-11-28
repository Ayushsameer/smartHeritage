import fs from "fs";
import { callGemini } from "../frontend/src/lib/gemini.js";

const env = fs.readFileSync("frontend/.env.local", "utf8");
for (const line of env.split("\n")) {
  const parts = line.split("=");
  if (parts.length >= 2) {
    const k = parts[0].trim();
    const v = parts.slice(1).join("=").trim().replace(/^"|"$/g, "");
    process.env[k] = v;
  }
}

async function test() {
  const start = Date.now();
  console.log("Calling callGemini...");
  try {
    const reply = await callGemini("Explain the architecture of Amer Fort in 2 sentences.");
    console.log(`Success in ${Date.now() - start}ms:`);
    console.log(reply);
  } catch (e) {
    console.error("Failed:", e.message);
  }
}

test();
