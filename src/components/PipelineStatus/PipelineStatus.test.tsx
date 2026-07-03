import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PipelineStatus } from "./PipelineStatus";

describe("PipelineStatus", () => {
  it("calls onTrigger when the Run Pipeline button is clicked", async () => {
    const user = userEvent.setup();
    const onTrigger = vi.fn();
    render(<PipelineStatus stage="idle" isRunning={false} error={null} onTrigger={onTrigger} />);

    await user.click(screen.getByRole("button", { name: /run pipeline/i }));
    expect(onTrigger).toHaveBeenCalledTimes(1);
  });

  it("disables the trigger button and shows step progress while running", () => {
    render(<PipelineStatus stage="scoring" isRunning={true} error={null} onTrigger={vi.fn()} />);

    expect(screen.getByRole("button", { name: /running/i })).toBeDisabled();
    expect(screen.getByText(/discovering queries/i)).toBeInTheDocument();
    expect(screen.getByText("Scoring visibility")).toBeInTheDocument();
    expect(screen.getByText(/generating recommendations/i)).toBeInTheDocument();
  });

  it("shows the error message when the run fails", () => {
    render(<PipelineStatus stage="error" isRunning={false} error="Pipeline run failed." onTrigger={vi.fn()} />);
    expect(screen.getByText("Pipeline run failed.")).toBeInTheDocument();
  });
});
