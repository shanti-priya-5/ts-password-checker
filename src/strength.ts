/** Result of analysing one password. */
export interface StrengthResult {
  score: number;              // 0-100
  label: Label;
  entropyBits: number;        // rough estimate, see estimateEntropy()
  issues: string[];           // what is wrong
  suggestions: string[];      // how to improve
}

export type Label = "Very weak" | "Weak" | "Fair" | "Strong" | "Very strong";

// A tiny sample of passwords that appear in every leaked list.
// A real checker would load thousands of entries (or call the HIBP range API).
const COMMON_PASSWORDS = new Set<string>([
  "password", "123456", "12345678", "qwerty", "abc123", "111111", "letmein",
  "iloveyou", "admin", "welcome", "monkey", "dragon", "football", "login",
  "passw0rd", "password1", "123456789", "1234567890", "qwerty123", "india123",
]);

const KEYBOARD_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890"];

/** Size of the character pool the password appears to draw from. */
export function poolSize(pw: string): number {
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pw)) pool += 32;
  return pool;
}

/**
 * Rough entropy = length * log2(pool size).
 * It assumes every character is picked at random, so it OVERestimates
 * human-chosen passwords. That is why we subtract penalties afterwards.
 */
export function estimateEntropy(pw: string): number {
  const pool = poolSize(pw);
  if (pool === 0) return 0;
  return Math.round(pw.length * Math.log2(pool) * 10) / 10;
}

/** True if the password contains a run like "aaaa" (same char 3+ times). */
export function hasRepeats(pw: string): boolean {
  return /(.)\1{2,}/.test(pw);
}

/** True if it contains 4+ consecutive characters of a keyboard row or of a-z / 0-9 order. */
export function hasSequence(pw: string): boolean {
  const lower = pw.toLowerCase();
  const sources = [...KEYBOARD_ROWS, "abcdefghijklmnopqrstuvwxyz"];
  for (const src of sources) {
    for (let i = 0; i + 4 <= src.length; i++) {
      const chunk = src.slice(i, i + 4);
      if (lower.includes(chunk) || lower.includes([...chunk].reverse().join(""))) {
        return true;
      }
    }
  }
  return false;
}

/** True for the most common human pattern: letters first, then only digits (Summer2024, john123). */
export function isWordThenDigits(pw: string): boolean {
  return /^[A-Za-z]+[0-9]+[^A-Za-z0-9]?$/.test(pw);
}

/** True if the password contains something that looks like a year (1950-2039). */
export function hasYear(pw: string): boolean {
  return /(19[5-9]\d|20[0-3]\d)/.test(pw);
}

export function labelFor(score: number): Label {
  if (score < 20) return "Very weak";
  if (score < 40) return "Weak";
  if (score < 60) return "Fair";
  if (score < 80) return "Strong";
  return "Very strong";
}

export function checkPassword(pw: string): StrengthResult {
  const issues: string[] = [];
  const suggestions: string[] = [];

  const entropyBits = estimateEntropy(pw);
  // 60 bits is "good enough" for this scale, so map 0..60 bits -> 0..100
  let score = Math.min(100, (entropyBits / 60) * 100);

  if (pw.length < 8) {
    issues.push("Shorter than 8 characters");
    suggestions.push("Use at least 12 characters, or a passphrase of 4 random words");
    score -= 25;
  } else if (pw.length < 12) {
    suggestions.push("Longer is better: aim for 12 or more characters");
  }

  if (COMMON_PASSWORDS.has(pw.toLowerCase())) {
    issues.push("Appears in lists of the most common passwords");
    suggestions.push("Never use a common password, even with small changes");
    score = Math.min(score, 5);
  }
  if (hasRepeats(pw)) {
    issues.push("Contains repeated characters (e.g. aaa)");
    score -= 15;
  }
  if (hasSequence(pw)) {
    issues.push("Contains a keyboard or alphabet sequence (e.g. qwer, 1234, abcd)");
    score -= 15;
  }
  if (isWordThenDigits(pw)) {
    issues.push("Looks like a word followed by digits, a very common pattern");
    score -= 25;
  }
  if (hasYear(pw)) {
    issues.push("Contains something that looks like a year");
    score -= 15;
  }
  if (!/[A-Z]/.test(pw) || !/[a-z]/.test(pw)) {
    suggestions.push("Mix upper and lower case letters");
  }
  if (!/[0-9]/.test(pw)) suggestions.push("Add some digits");
  if (!/[^A-Za-z0-9]/.test(pw)) suggestions.push("Add a symbol");

  // Length cap: nothing under 12 characters can be rated "Very strong"
  if (pw.length < 12) score = Math.min(score, 79);

  score = Math.max(0, Math.min(100, Math.round(score)));
  return { score, label: labelFor(score), entropyBits, issues, suggestions };
}
