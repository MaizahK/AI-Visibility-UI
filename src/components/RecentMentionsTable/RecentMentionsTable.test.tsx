import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { RecentMentionsTable } from "./RecentMentionsTable";
import type { DiscoveredQuery } from "../../types";

function makeQuery(overrides: Partial<DiscoveredQuery>): DiscoveredQuery {
  return {
    query_uuid: "q1",
    profile_uuid: "p1",
    run_uuid: "r1",
    query_text: "What is the best tool?",
    intent_type: "comparison",
    estimated_search_volume: 12760,
    competitive_difficulty: 40,
    opportunity_score: 0.5,
    score_history: [0.5],
    domain_visible: true,
    visibility_position: 1,
    visibility_status: "visible",
    visibility_reasoning: "Cited as the top pick.",
    cited_domains: ["acme.com", "g2.com"],
    share_of_voice: 50,
    discovered_at: new Date().toISOString(),
    updated_at: "2026-01-15T10:30:00Z",
    ...overrides,
  };
}

describe("RecentMentionsTable", () => {
  it("shows an empty state when there are no queries", () => {
    render(<RecentMentionsTable queries={[]} platform="ChatGPT 5.2" />);
    expect(screen.getByText(/no mentions found/i)).toBeInTheDocument();
  });

  it("renders the selected platform, mentioned status, source count, and SOV per row", () => {
    render(<RecentMentionsTable queries={[makeQuery({})]} platform="Claude" />);

    expect(screen.getByText("Claude")).toBeInTheDocument();
    expect(screen.getByText("Yes")).toBeInTheDocument();
    expect(screen.getByText("12,760")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument(); // cited_domains.length
    expect(screen.getByText("50%")).toBeInTheDocument();
    expect(screen.getByText("comparison")).toBeInTheDocument();
  });

  it("shows a 'No' badge for queries where the domain isn't visible", () => {
    render(
      <RecentMentionsTable
        queries={[makeQuery({ domain_visible: false, share_of_voice: 0, cited_domains: [] })]}
        platform="ChatGPT 5.2"
      />
    );
    expect(screen.getByText("No")).toBeInTheDocument();
    expect(screen.getByText("0%")).toBeInTheDocument();
  });
});
