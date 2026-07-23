import assert from "assert";

let passed = 0;
let failed = 0;

(global as any).describe = (name: string, fn: Function) => {
  console.log(`\n--- ${name} ---`);
  fn();
};

(global as any).it = (name: string, fn: Function) => {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (err: any) {
    console.error(`  ✗ ${name}`);
    console.error(`    ${err.message}`);
    failed++;
  }
};

(global as any).expect = (actual: any) => ({
  toBe: (expected: any) => assert.strictEqual(actual, expected),
  toEqual: (expected: any) => assert.deepStrictEqual(actual, expected),
  toMatch: (regex: RegExp) => assert.ok(regex.test(actual), `Expected ${actual} to match ${regex}`),
  toBeTruthy: () => assert.ok(actual),
  toBeFalsy: () => assert.ok(!actual),
});

async function run() {
  console.log("Running Mini-ERP Unit Tests...\n");
  require("./auth.test");
  require("./challan.test");
  require("./customer.test");
  require("./product.test");

  console.log(`\n============================`);
  console.log(`Test Summary: ${passed} passed, ${failed} failed.`);
  console.log(`============================\n`);
  if (failed > 0) process.exit(1);
}

run();
