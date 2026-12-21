import React from "react";
import ReactTestRenderer from "react-test-renderer";
import { ConditionGradeBadge } from "../src/components/ConditionGradeBadge";

test("renders ConditionGradeBadge for Grade A", async () => {
  let tree: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<ConditionGradeBadge grade="A" />);
  });
  expect(JSON.stringify(tree!.toJSON())).toContain("Grade A · Excellent");
});
