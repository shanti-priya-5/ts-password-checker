# ts-password-checker

A small **TypeScript** library and command-line tool that rates password strength from 0 to 100 and explains why.

## How the score works
1. **Entropy estimate** = `length × log2(size of the character pool)`. The pool is 26 for lowercase, +26 uppercase, +10 digits, +32 symbols. 60 bits maps to a score of 100.
2. **Penalties** are subtracted for things that make a password guessable even when the entropy looks high:
   - shorter than 8 characters (−25)
   - repeated characters like `aaa` (−15)
   - keyboard or alphabet runs like `qwer`, `1234`, `abcd` (−15)
   - a word followed by digits, like `Summer2024` (−25)
   - something that looks like a year (−15)
3. **Caps:** a password in the common-password list is capped at 5, and anything under 12 characters can never be "Very strong".

## Limits
The common-password list holds only 20 sample entries, and the entropy formula assumes random characters, so it flatters human-chosen passwords. Use a password manager and the Have I Been Pwned password range API for real checks.

## Run it
```bash
npm install
npm test                          # compiles with tsc, then runs 9 tests with Node's built-in runner
npm run build
npm run check -- "Summer2024"     # prints score, issues and suggestions
```

## Files
- `src/strength.ts` – the typed scoring functions (`checkPassword`, `estimateEntropy`, ...)
- `src/cli.ts` – command-line wrapper
- `test/strength.test.ts` – unit tests
- `tsconfig.json` – `strict` mode on
