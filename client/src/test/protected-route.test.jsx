import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import App from "../App.jsx";

vi.mock("../services/api.js", () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: [] }),
    post: vi.fn(),
    interceptors: { request: { use: vi.fn() } },
  },
}));

beforeEach(() => {
  localStorage.clear();
  window.history.pushState({}, "", "/dashboard");
});

it("redirects a non-admin visitor away from protected dashboard routes", async () => {
  render(<App />);
  await waitFor(() => expect(window.location.pathname).toBe("/login"));
  expect(screen.getByRole("link", { name: /Log in/i })).toHaveAttribute("href", "/login");
});
