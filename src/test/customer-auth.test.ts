import { describe, expect, it } from "vitest";
import { authErrorMessage } from "../contexts/CustomerAuthContext";

describe("authErrorMessage", () => {
  it("explains wrong credentials without revealing whether the email exists", () => {
    const message = authErrorMessage({ code: "auth/invalid-credential" });
    expect(message).toBe("Incorrect email or password.");
  });

  it("tells an existing customer to log in instead of signing up again", () => {
    expect(authErrorMessage({ code: "auth/email-already-in-use" })).toMatch(/already exists/i);
    expect(authErrorMessage({ code: "auth/account-exists-with-different-credential" })).toMatch(/log in with your email/i);
  });

  it("asks for a stronger password on signup", () => {
    expect(authErrorMessage({ code: "auth/weak-password" })).toMatch(/stronger password/i);
  });

  it("handles a closed Google popup quietly", () => {
    expect(authErrorMessage({ code: "auth/popup-closed-by-user" })).toMatch(/closed/i);
    expect(authErrorMessage({ code: "auth/cancelled-popup-request" })).toBe("");
  });

  it("falls back to a generic message", () => {
    expect(authErrorMessage({ code: "auth/something-new" })).toBe("Something went wrong. Please try again.");
  });
});
