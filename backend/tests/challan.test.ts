import { generateChallanNumber } from "../src/utils/challanNumber";

describe("Sales Challan Unit Test Suite", () => {
  it("should generate formatted delivery challan numbers", () => {
    const number = generateChallanNumber();
    expect(number).toMatch(/^CHAL-\d{4}-\d{4}$/);
  });
});
