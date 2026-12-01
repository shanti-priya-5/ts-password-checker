import { checkPassword } from "./strength";

// Usage: npm run check -- "MyPassw0rd!"
const pw = process.argv[2];
if (pw === undefined) {
  console.error('Usage: npm run check -- "<password>"');
  process.exit(1);
}

const r = checkPassword(pw);
console.log(`Score:   ${r.score}/100 (${r.label})`);
console.log(`Entropy: ~${r.entropyBits} bits`);
if (r.issues.length) {
  console.log("Issues:");
  r.issues.forEach((i) => console.log(`  - ${i}`));
}
if (r.suggestions.length) {
  console.log("Suggestions:");
  r.suggestions.forEach((s) => console.log(`  - ${s}`));
}
