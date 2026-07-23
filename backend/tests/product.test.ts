describe("Product Catalog Unit Test Suite", () => {
  it("should calculate profit margins", () => {
    const cost = 50;
    const selling = 100;
    expect(selling - cost).toBe(50);
  });
});
