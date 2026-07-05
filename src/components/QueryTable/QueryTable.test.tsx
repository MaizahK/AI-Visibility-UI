import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryTable } from "./QueryTable";
import type { DiscoveredQuery } from "../../types";

function makeQuery(overrides: Partial<DiscoveredQuery>): DiscoveredQuery {
  return {
    query_uuid: overrides.query_uuid ?? "q1",
    profile_uuid: "p1",
    run_uuid: "r1",
    query_text: "What is the best tool?",
    intent_type: "comparison",
    estimated_search_volume: 1000,
    competitive_difficulty: 50,
    opportunity_score: 0.5,
    score_history: [0.5],
    domain_visible: false,
    visibility_position: null,
    visibility_status: "not_visible",
    visibility_reasoning: null,
    cited_domains: [],
    share_of_voice: 0,
    discovered_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  };
}

describe("QueryTable", () => {
  it("shows an empty state when there are no queries", () => {
    render(<QueryTable queries={[]} onRecheck={vi.fn()} />);
    expect(screen.getByText(/no queries match these filters/i)).toBeInTheDocument();
  });

  it("renders one row per query with volume, difficulty, and visibility", () => {
    const queries = [
      makeQuery({ query_uuid: "q1", query_text: "Query A", estimated_search_volume: 500, domain_visible: true, visibility_position: 2 }),
      makeQuery({ query_uuid: "q2", query_text: "Query B", estimated_search_volume: 900 }),
    ];
    render(<QueryTable queries={queries} onRecheck={vi.fn()} />);

    expect(screen.getByText("Query A")).toBeInTheDocument();
    expect(screen.getByText("Query B")).toBeInTheDocument();
    expect(screen.getByText("500")).toBeInTheDocument();
    expect(screen.getByText("visible #2")).toBeInTheDocument();
    expect(screen.getByText("not visible")).toBeInTheDocument();
  });

  it("re-sorts rows when a sortable column header is clicked", async () => {
    const user = userEvent.setup();
    const queries = [
      makeQuery({ query_uuid: "low", query_text: "Low volume", estimated_search_volume: 100 }),
      makeQuery({ query_uuid: "high", query_text: "High volume", estimated_search_volume: 900 }),
    ];
    render(<QueryTable queries={queries} onRecheck={vi.fn()} />);

    const rowsBefore = screen.getAllByRole("row").slice(1); // skip header row
    expect(within(rowsBefore[0]).getByText("Low volume")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /volume/i }));

    const rowsAfterFirstClick = screen.getAllByRole("row").slice(1);
    expect(within(rowsAfterFirstClick[0]).getByText("High volume")).toBeInTheDocument();
  });

  it("calls onRecheck with the query's uuid when its Recheck button is clicked", async () => {
    const user = userEvent.setup();
    const onRecheck = vi.fn().mockResolvedValue(undefined);
    render(<QueryTable queries={[makeQuery({ query_uuid: "abc-123" })]} onRecheck={onRecheck} />);

    await user.click(screen.getByRole("button", { name: /recheck/i }));

    expect(onRecheck).toHaveBeenCalledWith("abc-123");
  });

  it("shows a placeholder instead of a sparkline until a query has more than one score", () => {
    const queries = [
      makeQuery({ query_uuid: "single", score_history: [0.4] }),
      makeQuery({ query_uuid: "multi", score_history: [0.4, 0.6, 0.5] }),
    ];
    render(<QueryTable queries={queries} onRecheck={vi.fn()} />);

    const rows = screen.getAllByRole("row").slice(1);
    expect(within(rows[0]).getByText("--")).toBeInTheDocument();
    expect(within(rows[1]).queryByText("--")).not.toBeInTheDocument();
    expect(within(rows[1]).getByRole("img")).toBeInTheDocument();
  });
});
