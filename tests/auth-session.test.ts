import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  headers: vi.fn(),
  getSession: vi.fn(),
}));
const requestHeaders = new Headers({
  cookie: "better-auth.session_token=untrusted-cookie-value",
});

vi.mock("next/headers", () => ({
  headers: mocks.headers,
}));

vi.mock("server-only", () => ({}));

vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: mocks.getSession } },
}));

import { getCurrentSession } from "@/lib/auth-session";

describe("getCurrentSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.headers.mockResolvedValue(requestHeaders);
  });

  it("uses Better Auth to reject a forged cookie instead of trusting its presence", async () => {
    mocks.getSession.mockResolvedValue(null);

    await expect(getCurrentSession()).resolves.toBeNull();
    expect(mocks.getSession).toHaveBeenCalledWith({ headers: requestHeaders });
  });

  it("honors a missing session when the stored session has been revoked", async () => {
    mocks.getSession.mockResolvedValue(null);

    await expect(getCurrentSession()).resolves.toBeNull();
    expect(mocks.getSession).toHaveBeenCalledTimes(1);
  });
});
