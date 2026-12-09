import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getCurrentSession: vi.fn(),
  addProduct: vi.fn(),
  updateItem: vi.fn(),
  checkout: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/auth-session", () => ({
  getCurrentSession: mocks.getCurrentSession,
}));

vi.mock("@/lib/cart/server", () => ({
  cartService: {
    addProduct: mocks.addProduct,
    updateItem: mocks.updateItem,
    checkout: mocks.checkout,
  },
}));

vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
}));

import {
  addProductAction,
  checkoutAction,
  updateCartItemAction,
} from "@/app/actions/cart";

describe("authenticated cart actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getCurrentSession.mockResolvedValue({
      user: { id: "github-user-a", name: "User A" },
    });
  });

  it("uses the server session identity instead of a submitted owner id", async () => {
    const formData = new FormData();
    formData.set("productId", "7");
    formData.set("userId", "github-user-b");

    await expect(addProductAction({}, formData)).resolves.toEqual({
      success: "Produkt dodano do koszyka.",
    });
    expect(mocks.addProduct).toHaveBeenCalledWith(7, "github-user-a");
  });

  it("does not call the cart service without a validated session", async () => {
    mocks.getCurrentSession.mockResolvedValue(null);
    const formData = new FormData();
    formData.set("productId", "7");

    await expect(addProductAction({}, formData)).resolves.toMatchObject({ error: expect.any(String) });
    expect(mocks.addProduct).not.toHaveBeenCalled();
  });

  it("does not allow a submitted owner id to affect item changes", async () => {
    const formData = new FormData();
    formData.set("productId", "7");
    formData.set("intent", "remove");
    formData.set("userId", "github-user-b");

    await updateCartItemAction({}, formData);
    expect(mocks.updateItem).toHaveBeenCalledWith(7, { type: "remove" }, "github-user-a");
  });

  it("scopes checkout to the current session owner", async () => {
    mocks.checkout.mockResolvedValue({
      orderId: "order-a",
      orderNumber: "ZAM-123",
      totalAmount: 100n,
    });
    const formData = new FormData();
    formData.set("checkoutKey", "e1f37f41-2996-4d70-9b67-a020d719b57d");
    formData.set("userId", "github-user-b");

    await checkoutAction({}, formData);
    expect(mocks.checkout).toHaveBeenCalledWith(
      "github-user-a",
      "e1f37f41-2996-4d70-9b67-a020d719b57d",
    );
  });
});
