import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ToolResultCard } from "./ToolResultCard";

describe("ToolResultCard", () => {
  it("renders input-streaming preparation skeleton", () => {
    render(
      <ToolResultCard
        part={{
          toolCallId: "t1",
          toolName: "searchBooksCatalog",
          state: "input-streaming",
        }}
      />
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      /preparing catalog search/i
    );
  });

  it("renders input-available execution banner with parameter chips", () => {
    render(
      <ToolResultCard
        part={{
          toolCallId: "t2",
          toolName: "searchBooksCatalog",
          state: "input-available",
          input: { query: "design", limit: 4 },
        }}
      />
    );

    expect(screen.getByRole("status")).toHaveTextContent(/running catalog search/i);
    expect(screen.getByText("design")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
  });

  it("renders output-available searchBooksCatalog as cards and SVG chart", () => {
    render(
      <ToolResultCard
        part={{
          toolCallId: "t3",
          toolName: "searchBooksCatalog",
          state: "output-available",
          output: {
            query: "design",
            source: "fallback-catalog",
            totalReturned: 2,
            books: [
              {
                id: "/works/1",
                title: "Don't Make Me Think",
                author: "Steve Krug",
                year: 2000,
                subject: "UX Design",
                coverUrl: null,
              },
              {
                id: "/works/2",
                title: "The Design of Everyday Things",
                author: "Don Norman",
                year: 1988,
                subject: "Design",
                coverUrl: null,
              },
            ],
            decadeBreakdown: [
              { label: "1980s", count: 1 },
              { label: "2000s", count: 1 },
            ],
          },
        }}
      />
    );

    expect(screen.getByText("Don't Make Me Think")).toBeInTheDocument();
    expect(screen.getByText("The Design of Everyday Things")).toBeInTheDocument();
    expect(screen.getByText("Curated Catalog")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /books per decade/i })
    ).toBeInTheDocument();
  });

  it("renders output-available buildReadingPlan timeline and hours chart", () => {
    render(
      <ToolResultCard
        part={{
          toolCallId: "t4",
          toolName: "buildReadingPlan",
          state: "output-available",
          output: {
            goal: "Frontend",
            totalWeeks: 2,
            totalHours: 7,
            items: [
              {
                week: 1,
                title: "Clean Code",
                author: "Robert C. Martin",
                focus: "Naming",
                estimatedHours: 3,
              },
              {
                week: 2,
                title: "Refactoring",
                author: "Martin Fowler",
                focus: "Safety",
                estimatedHours: 4,
              },
            ],
          },
        }}
      />
    );

    expect(screen.getByText(/2-week roadmap · 7 total hours/i)).toBeInTheDocument();
    expect(screen.getByText("Clean Code")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /reading hours per week/i })
    ).toBeInTheDocument();
  });

  it("renders designed output-error state with working Retry button", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <ToolResultCard
        part={{
          toolCallId: "t5",
          toolName: "searchBooksCatalog",
          state: "output-error",
          errorText: "Open Library catalog timed out.",
        }}
        onRetry={onRetry}
      />
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      /open library catalog timed out/i
    );
    await user.click(screen.getByRole("button", { name: /retry with safe query/i }));
    expect(onRetry).toHaveBeenCalledWith("Recommend UX design books");
  });
});
