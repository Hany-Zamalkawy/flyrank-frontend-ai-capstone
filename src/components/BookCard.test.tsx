import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Book } from "@/types/book";
import { BookCard } from "./BookCard";

const SAMPLE_BOOK: Book = {
  id: "/works/OL1168083W",
  title: "Clean Code",
  author: "Robert C. Martin",
  year: 2008,
  subject: "Software Engineering",
  coverUrl: null,
};

describe("BookCard", () => {
  it("renders book details with accessible cover fallback", () => {
    render(
      <BookCard
        book={SAMPLE_BOOK}
        isFavorite={false}
        onToggleFavorite={vi.fn()}
      />
    );

    expect(screen.getByRole("heading", { name: "Clean Code" })).toBeInTheDocument();
    expect(screen.getByText("Robert C. Martin")).toBeInTheDocument();
    expect(screen.getByText("2008")).toBeInTheDocument();
    expect(screen.getByText("Software Engineering")).toBeInTheDocument();
  });

  it("calls onToggleFavorite and exposes aria-pressed state", async () => {
    const user = userEvent.setup();
    const onToggleFavorite = vi.fn();

    render(
      <BookCard
        book={SAMPLE_BOOK}
        isFavorite={true}
        onToggleFavorite={onToggleFavorite}
      />
    );

    const button = screen.getByRole("button", { name: /remove from list: clean code/i });
    expect(button).toHaveAttribute("aria-pressed", "true");

    await user.click(button);
    expect(onToggleFavorite).toHaveBeenCalledWith(SAMPLE_BOOK);
  });
});
