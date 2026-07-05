import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ShareOfVoiceChart } from "./ShareOfVoiceChart";

describe("ShareOfVoiceChart", () => {
  it("shows an empty state when there is no data", () => {
    render(<ShareOfVoiceChart data={[]} />);
    expect(screen.getByText(/no share-of-voice data yet/i)).toBeInTheDocument();
  });

  it("always shows the Your Brand / Competitors legend for two or more series", () => {
    render(
      <ShareOfVoiceChart
        data={[
          { domain: "acme.com", name: "Acme", is_you: true, pct: 80 },
          { domain: "rival.com", name: "Rival", is_you: false, pct: 40 },
        ]}
      />
    );
    expect(screen.getByText("Your Brand")).toBeInTheDocument();
    expect(screen.getByText("Competitors")).toBeInTheDocument();
  });
});
