import { generateAccessToken, verifyToken } from "../src/utils/jwt";

describe("Authentication Utilities Test Suite", () => {
  it("should generate and verify valid JWT access tokens", () => {
    const payload = { userId: "test-user-id", email: "test@minierp.com", role: "ADMIN" as any };
    const token = generateAccessToken(payload);
    const verified = verifyToken(token);
    expect(verified.userId).toBe(payload.userId);
    expect(verified.email).toBe(payload.email);
  });
});
