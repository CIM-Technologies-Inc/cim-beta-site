// Usage: node tools/make-invite.mjs "Acme Builders Corp" 2027-01-31
// Prints a new invite code and the JSON entry to add to the INVITES environment variable.
import { randomBytes } from "node:crypto";
const [company, expires] = process.argv.slice(2);
if (!company) { console.error('Usage: node tools/make-invite.mjs "CIM Internal Test" [2027-01-17 expiry]'); process.exit(1); }
const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no look-alike characters
const pick = (n) => Array.from(randomBytes(n), (b) => alphabet[b % alphabet.length]).join("");
const code = `CIM-${pick(4)}-${pick(4)}-${pick(4)}-${pick(4)}`;
console.log("\nInvite code (give this to the company):\n  " + code);
console.log("\nAdd this entry inside the INVITES JSON in Vercel:\n  " + JSON.stringify(code) + ": " + JSON.stringify({ company, ...(expires ? { expires } : {}) }) + "\n");
