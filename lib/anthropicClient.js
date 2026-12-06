// One place that finds the Claude API key and builds the client for the photo checks.
//
// The key is read from DIWHYMAN_ANTHROPIC_KEY first, then ANTHROPIC_API_KEY.
// Claude Code cloud sessions reserve the ANTHROPIC_* names for Claude's own login, so a
// variable called ANTHROPIC_API_KEY never reaches the app there; DIWHYMAN_ANTHROPIC_KEY does.
// Locally or on a hosting service, either name works.
import Anthropic from "@anthropic-ai/sdk";

// Always talk to Anthropic's public API, not whatever ANTHROPIC_BASE_URL the machine has set
// (cloud sessions point it at Claude's own login). DIWHYMAN_ANTHROPIC_BASE_URL overrides it.
const BASE_URL = process.env.DIWHYMAN_ANTHROPIC_BASE_URL || "https://api.anthropic.com";

export function anthropicKey() {
  return process.env.DIWHYMAN_ANTHROPIC_KEY || process.env.ANTHROPIC_API_KEY || "";
}

export function analysisAvailable() {
  return Boolean(anthropicKey());
}

let client;
/** The shared client. Throws a 503 error with `setupMessage` if no key is set. */
export function getAnthropicClient(setupMessage) {
  const apiKey = anthropicKey();
  if (!apiKey) {
    const err = new Error(setupMessage);
    err.status = 503;
    throw err;
  }
  client ??= new Anthropic({ apiKey, baseURL: BASE_URL });
  return client;
}
