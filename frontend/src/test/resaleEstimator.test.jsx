import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { ResaleEstimatorWidget } from "../components/ResaleEstimatorWidget";

describe("ResaleEstimatorWidget", () => {
  it("calculates resale estimate and updates when condition grade changes", () => {
    render(
      <MemoryRouter>
        <ResaleEstimatorWidget />
      </MemoryRouter>
    );

    expect(screen.getByText(/Instant Resale Estimator/i)).toBeInTheDocument();
    const initialEstimate = screen.getByText(/₹29,100 – ₹33,400/i);
    expect(initialEstimate).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Parts" }));
    expect(screen.getByText(/₹4,300 – ₹7,700/i)).toBeInTheDocument();
  });
});
