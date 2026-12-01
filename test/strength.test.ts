import { test } from "node:test";
import assert from "node:assert/strict";
import {
  checkPassword, estimateEntropy, hasRepeats, hasSequence, poolSize, labelFor,
  isWordThenDigits, hasYear,
} from "../src/strength";

test("pool size depends on character classes used", () => {
  assert.equal(poolSize("abc"), 26);
  assert.equal(poolSize("abcABC"), 52);
  assert.equal(poolSize("abc123"), 36);
  assert.equal(poolSize("aA1!"), 94);
  assert.equal(poolSize(""), 0);
});

test("entropy grows with length", () => {
  assert.ok(estimateEntropy("abcdefghij") > estimateEntropy("abcde"));
  assert.equal(estimateEntropy(""), 0);
});

test("detects repeats and sequences", () => {
  assert.equal(hasRepeats("hellooo"), true);
  assert.equal(hasRepeats("hello"), false);
  assert.equal(hasSequence("xx1234xx"), true);
  assert.equal(hasSequence("qwerty"), true);
  assert.equal(hasSequence("dcba"), true);
  assert.equal(hasSequence("t7#Kp"), false);
});

test("common passwords are capped as very weak", () => {
  const r = checkPassword("password");
  assert.ok(r.score <= 5);
  assert.equal(r.label, "Very weak");
  assert.ok(r.issues.some((i) => i.includes("common")));
});

test("a long random-looking password scores high", () => {
  const r = checkPassword("t7#Kp9!vQz2$Lm8@");
  assert.ok(r.score >= 80, `score was ${r.score}`);
  assert.equal(r.label, "Very strong");
  assert.equal(r.issues.length, 0);
});

test("short passwords are penalised", () => {
  const r = checkPassword("aB3$");
  assert.ok(r.issues.some((i) => i.includes("Shorter")));
});

test("labels follow score bands", () => {
  assert.equal(labelFor(0), "Very weak");
  assert.equal(labelFor(45), "Fair");
  assert.equal(labelFor(95), "Very strong");
});

test("word+digits and year patterns are penalised", () => {
  assert.equal(isWordThenDigits("Summer2024"), true);
  assert.equal(isWordThenDigits("t7#Kp9!vQz"), false);
  assert.equal(hasYear("abc1999x"), true);
  assert.equal(hasYear("abc12x"), false);
  const r = checkPassword("Summer2024");
  assert.ok(r.score < 80, `score was ${r.score}`);
  assert.ok(r.issues.length >= 2);
});

test("passwords under 12 characters are never 'Very strong'", () => {
  const r = checkPassword("t7#Kp9!vQz");
  assert.ok(r.score <= 79);
});
