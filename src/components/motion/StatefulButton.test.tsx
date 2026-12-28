import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { StatefulButton } from "./StatefulButton";

describe("StatefulButton (FE-AA1)", () => {
  it("renders idle state and triggers onClick", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <StatefulButton
        state="idle"
        idleLabel="Send message"
        loadingLabel="Sending..."
        successLabel="Sent"
        errorLabel="Retry send"
        onClick={onClick}
      />
    );

    const button = screen.getByRole("button");
    expect(button).toBeEnabled();
    expect(button).toHaveAttribute("data-state", "idle");
    expect(button).toHaveAttribute("aria-busy", "false");

    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("disables interaction and sets aria-busy while loading", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <StatefulButton
        state="loading"
        idleLabel="Send message"
        loadingLabel="Sending..."
        successLabel="Sent"
        errorLabel="Retry send"
        onClick={onClick}
      />
    );

    const button = screen.getByRole("button");
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("applies shake class on transition to error and allows retry", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const { rerender } = render(
      <StatefulButton
        state="loading"
        idleLabel="Send message"
        loadingLabel="Sending..."
        successLabel="Sent"
        errorLabel="Retry send"
        onClick={onClick}
      />
    );

    rerender(
      <StatefulButton
        state="error"
        idleLabel="Send message"
        loadingLabel="Sending..."
        successLabel="Sent"
        errorLabel="Retry send"
        onClick={onClick}
      />
    );

    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("data-state", "error");
    expect(button.className).toContain("brain-btn-shake");
    expect(button).toBeEnabled();

    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
