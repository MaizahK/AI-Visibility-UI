import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { RecommendationCard } from "./RecommendationCard";
import type { ContentRecommendation } from "../../types";

const recommendation: ContentRecommendation = {
  recommendation_uuid: "rec-1",
  profile_uuid: "p1",
  target_query_uuid: "q1",
  content_type: "comparison_page",
  title: "Frase vs Surfer SEO: Full Comparison",
  rationale: "Closes a high-opportunity comparison gap.",
  target_keywords: ["frase vs surfer", "content optimization"],
  priority: "high",
  created_at: new Date().toISOString(),
};

describe("RecommendationCard", () => {
  it("renders the title, rationale, priority, content type, and keywords", () => {
    render(<RecommendationCard recommendation={recommendation} />);

    expect(screen.getByText("Frase vs Surfer SEO: Full Comparison")).toBeInTheDocument();
    expect(screen.getByText("Closes a high-opportunity comparison gap.")).toBeInTheDocument();
    expect(screen.getByText(/high priority/i)).toBeInTheDocument();
    expect(screen.getByText("Comparison page")).toBeInTheDocument();
    expect(screen.getByText("frase vs surfer")).toBeInTheDocument();
    expect(screen.getByText("content optimization")).toBeInTheDocument();
  });
});
