import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ConditionGradeBadge } from "../components/ConditionGradeBadge";

describe("ConditionGradeBadge", () => {
  it("renders Grade A through Parts labels", () => {
    const { rerender } = render(<ConditionGradeBadge grade="A" />);
    expect(screen.getByText(/Grade A · Excellent/i)).toBeInTheDocument();

    rerender(<ConditionGradeBadge grade="D" />);
    expect(screen.getByText(/Grade D · Defects/i)).toBeInTheDocument();

    rerender(<ConditionGradeBadge grade="PARTS" />);
    expect(screen.getByText(/For Parts \/ Repair/i)).toBeInTheDocument();
  });
});
