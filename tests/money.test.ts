import test from "node:test";
import assert from "node:assert/strict";
import { formatMoney, isValidToman } from "@/lib/utils";
import { parseToman, toLatinNumeric } from "@/lib/money";

test("formatMoney displays integer toman without dividing by 100", () => {
  assert.equal(formatMoney(1_850_000), "۱٬۸۵۰٬۰۰۰ تومان");
  assert.equal(formatMoney(0), "۰ تومان");
});

test("parseToman accepts Persian digits and separators", () => {
  assert.equal(parseToman("۱٬۸۵۰٬۰۰۰"), 1_850_000);
  assert.equal(parseToman("1850000"), 1_850_000);
  assert.equal(parseToman(" 1,850,000 "), 1_850_000);
});

test("parseToman rejects fractions, negatives and junk", () => {
  assert.equal(parseToman("12.5"), null);
  assert.equal(parseToman("-100"), null);
  assert.equal(parseToman("abc"), null);
  assert.equal(parseToman(""), null);
});

test("isValidToman rejects unsafe and fractional values", () => {
  assert.equal(isValidToman(1200), true);
  assert.equal(isValidToman(12.5), false);
  assert.equal(isValidToman(-1), false);
  assert.equal(isValidToman(Number.MAX_SAFE_INTEGER + 2), false);
});

test("toLatinNumeric converts Persian and Arabic digits", () => {
  assert.equal(toLatinNumeric("۱۲۳٤٥"), "12345");
});
