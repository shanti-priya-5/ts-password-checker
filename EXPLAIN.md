# Be ready to explain (TypeScript project)

**What is TypeScript and why use it here?** A superset of JavaScript that adds static types. The compiler (`tsc`) catches mistakes such as passing a number where a string is expected, then emits plain JavaScript. Here `StrengthResult` and `Label` describe exactly what `checkPassword` returns.

**What does `strict: true` do?** Turns on the strictest checks, e.g. no implicit `any`, and null/undefined must be handled.

**What is `interface StrengthResult`?** A type describing the shape of an object. It exists only at compile time and disappears in the JavaScript output.

**What is the `Label` type?** A union of string literals, so only those five strings are valid. Assigning "Great" would not compile.

**Why `npm test` runs `tsc` first?** Tests are written in TypeScript, but Node runs JavaScript, so we compile into `dist/` and run Node's built-in test runner (`node --test`) on the compiled files.

**Why is the entropy formula not enough?** It assumes random characters. `Summer2024` has about 59 bits by the formula but is guessable in seconds, hence the pattern penalties.

**What would you improve?** Load a real breached-password list, use a library such as zxcvbn for dictionary matching, add a web UI.
