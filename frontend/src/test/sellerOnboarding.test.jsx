import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../context/AuthContext";
import { SellerOnboardingPage } from "../pages/SellerOnboardingPage";

vi.mock("../services/sellerService", () => ({
  sellerService: {
    registerIndividual: vi.fn(),
    registerBusiness: vi.fn(),
  },
}));

describe("Seller Onboarding", () => {
  it("validates individual seller form and switches to business mode", async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <SellerOnboardingPage />
        </AuthProvider>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: /create individual seller profile/i }));
    await waitFor(() => {
      expect(screen.getByText(/display name must be at least 2 characters/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText(/business store \(b2c\)/i));
    expect(screen.getByRole("button", { name: /create business store/i })).toBeInTheDocument();
  });
});
