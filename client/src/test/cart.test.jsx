import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Cart from "../pages/Cart.jsx";
import API from "../services/api.js";

const clearCart = vi.fn();
const updateQuantity = vi.fn();

vi.mock("../context/CartContext.jsx", () => ({
  useCart: () => ({
    items: [{ id: "veg-burger", name: "Veg Burger", category: "Burger", price: 50, quantity: 2, image: "", imageGrid: [1, 1], imageCell: 0 }],
    subtotal: 100,
    updateQuantity,
    clearCart,
  }),
}));
vi.mock("../context/AuthContext.jsx", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("../services/api.js", () => ({ default: { post: vi.fn() } }));

describe("cart checkout", () => {
  beforeEach(() => {
    clearCart.mockClear();
    API.post.mockReset();
  });

  it("submits IDs and quantities, creates the order, and clears the cart", async () => {
    API.post.mockResolvedValue({ data: { _id: "order-1", total: 100, items: [{ title: "Veg Burger" }] } });
    render(<MemoryRouter><Cart /></MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: "pickup" }));
    fireEvent.change(screen.getByPlaceholderText("Full name"), { target: { value: "Test User" } });
    fireEvent.change(screen.getByPlaceholderText("10-digit mobile number"), { target: { value: "9876543210" } });
    fireEvent.click(screen.getByRole("button", { name: "Place order" }));

    await waitFor(() => expect(API.post).toHaveBeenCalledWith("/orders", expect.objectContaining({
      customerName: "Test User",
      orderType: "pickup",
      items: [{ id: "veg-burger", quantity: 2 }],
    })));
    expect(clearCart).toHaveBeenCalledOnce();
    expect(await screen.findByText(/Your order is saved/i)).toBeInTheDocument();
  });
});
