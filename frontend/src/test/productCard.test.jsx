import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { ProductCard } from "../components/ProductCard";

describe("ProductCard", () => {
  it("renders title, INR price, discount, condition grade and inspection badge", () => {
    render(
      <MemoryRouter>
        <ProductCard
          product={{
            id: "prod-1",
            title: "iPhone 14 128GB",
            selling_price: "42000.00",
            original_price: "70000.00",
            condition_grade: "A",
            is_inspected: true,
            location_city: "Chennai",
            seller_type: "BUSINESS",
            seller_verified: true,
          }}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("iPhone 14 128GB")).toBeInTheDocument();
    expect(screen.getByText("₹42,000")).toBeInTheDocument();
    expect(screen.getByText(/40% off/i)).toBeInTheDocument();
    expect(screen.getByText(/Grade A · Excellent/i)).toBeInTheDocument();
    expect(screen.getByText(/ReCommerce Inspected/i)).toBeInTheDocument();
    expect(screen.getByText("Store")).toBeInTheDocument();
  });
});
