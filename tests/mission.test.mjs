import test from "node:test";
import assert from "node:assert/strict";
import { seedProducts } from "../src/data.js";
import { buildShoppingMission } from "../src/mission.js";

const scenarios = [
  { prompt: "Build a focused study and coding desk", budget: 5000, expected: ["orbit-desk-lamp", "arc-cable-tray"] },
  { prompt: "Create a morning routine with coffee", budget: 3000, expected: ["ceramic-brew-set"] },
  { prompt: "Create a calm evening and rest routine", budget: 3000, expected: ["quiet-hour-candle"] }
];

for (const scenario of scenarios) {
  test(`mission stays in budget: ${scenario.prompt}`, () => {
    const result = buildShoppingMission({ products: seedProducts, ...scenario });
    assert.ok(result.total <= scenario.budget);
    assert.ok(result.items.length > 0);
    assert.deepEqual(result.items.map((product) => product.id), scenario.expected);
    assert.ok(result.items.every((product) => product.stock > 0));
  });
}

test("an out-of-stock product is never selected", () => {
  const result = buildShoppingMission({
    products: seedProducts,
    prompt: "Create a calm evening and rest routine",
    budget: 5000
  });
  assert.ok(result.items.every((product) => product.id !== "linen-eye-mask"));
});

test("a budget below every matching product returns an empty kit", () => {
  const result = buildShoppingMission({
    products: seedProducts,
    prompt: "Build a focused study and coding desk",
    budget: 500
  });
  assert.equal(result.items.length, 0);
  assert.equal(result.total, 0);
});

test("a broad request is labelled as a popular starting point", () => {
  const result = buildShoppingMission({
    products: seedProducts,
    prompt: "Something nice",
    budget: 5000
  });
  assert.equal(result.specificMatches, false);
  assert.equal(result.label, "Popular starting points");
  assert.ok(result.items.length > 0);
});
