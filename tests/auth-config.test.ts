import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getBetterAuthBaseURL,
  getBetterAuthOptions,
  getBetterAuthTrustedOrigins,
} from "@/lib/auth-config";

describe("Better Auth environment configuration", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("reports all missing authentication variables together", () => {
    for (const name of [
      "BETTER_AUTH_SECRET",
      "BETTER_AUTH_URL",
      "GITHUB_CLIENT_ID",
      "GITHUB_CLIENT_SECRET",
    ]) {
      vi.stubEnv(name, "");
    }

    expect(() => getBetterAuthOptions()).toThrow(
      "Missing authentication environment variables: BETTER_AUTH_SECRET, BETTER_AUTH_URL, GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET",
    );
  });

  it("requires a 32-character authentication secret", () => {
    vi.stubEnv("BETTER_AUTH_SECRET", "too-short");
    vi.stubEnv("BETTER_AUTH_URL", "http://localhost:3000");
    vi.stubEnv("GITHUB_CLIENT_ID", "client-id");
    vi.stubEnv("GITHUB_CLIENT_SECRET", "client-secret");

    expect(() => getBetterAuthOptions()).toThrow(
      "BETTER_AUTH_SECRET must contain at least 32 characters.",
    );
  });

  it("accepts the configured local HTTP URL and rejects invalid schemes", () => {
    vi.stubEnv("BETTER_AUTH_URL", "http://localhost:3000");
    expect(getBetterAuthBaseURL()).toBe("http://localhost:3000");

    vi.stubEnv("BETTER_AUTH_URL", "file:///tmp/app");
    expect(() => getBetterAuthBaseURL()).toThrow(
      "BETTER_AUTH_URL must be a valid absolute HTTP or HTTPS URL.",
    );
  });

  it("uses only the exact configured trusted origins", () => {
    vi.stubEnv("BETTER_AUTH_URL", "https://shop.example");
    vi.stubEnv("BETTER_AUTH_TRUSTED_ORIGINS", " https://preview.example ,https://shop.example ");
    expect(getBetterAuthTrustedOrigins()).toEqual([
      "https://shop.example",
      "https://preview.example",
    ]);
  });
});
