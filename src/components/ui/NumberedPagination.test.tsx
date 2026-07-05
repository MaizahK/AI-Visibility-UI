import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NumberedPagination } from "./NumberedPagination";

describe("NumberedPagination", () => {
  it("shows the correct 'Showing X-Y of Z' summary", () => {
    render(
      <NumberedPagination
        meta={{ page: 2, per_page: 4, total_items: 15, total_pages: 4 }}
        onPageChange={vi.fn()}
      />
    );
    expect(screen.getByText("Showing 5-8 of 15")).toBeInTheDocument();
  });

  it("collapses distant pages behind an ellipsis for a large page count", () => {
    render(
      <NumberedPagination
        meta={{ page: 1, per_page: 4, total_items: 40, total_pages: 10 }}
        onPageChange={vi.fn()}
      />
    );
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.getByText("…")).toBeInTheDocument();
    expect(screen.queryByText("5")).not.toBeInTheDocument();
  });

  it("calls onPageChange with the clicked page number", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(
      <NumberedPagination
        meta={{ page: 1, per_page: 4, total_items: 40, total_pages: 10 }}
        onPageChange={onPageChange}
      />
    );
    await user.click(screen.getByText("2"));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("disables the previous button on the first page and next on the last", () => {
    render(
      <NumberedPagination
        meta={{ page: 1, per_page: 4, total_items: 4, total_pages: 1 }}
        onPageChange={vi.fn()}
      />
    );
    expect(screen.getByLabelText("Previous page")).toBeDisabled();
    expect(screen.getByLabelText("Next page")).toBeDisabled();
  });
});
