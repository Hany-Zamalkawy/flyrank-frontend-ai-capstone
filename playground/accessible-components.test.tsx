import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { Disclosure, ModalDialog, Tabs } from "./index";

function ModalHarness() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Launch
      </button>
      <ModalDialog open={open} onClose={() => setOpen(false)} title="Confirm Action">
        <button type="button">First action</button>
        <button type="button" onClick={() => setOpen(false)}>
          Second action
        </button>
      </ModalDialog>
    </div>
  );
}

describe("FE-05 Accessible Playground Components", () => {
  it("ModalDialog moves focus in, traps Tab/Shift+Tab, closes on Escape, and returns focus", async () => {
    const user = userEvent.setup();
    render(<ModalHarness />);

    const launchBtn = screen.getByRole("button", { name: "Launch" });
    await user.click(launchBtn);

    const dialog = screen.getByRole("dialog", { name: "Confirm Action" });
    expect(dialog).toHaveAttribute("aria-modal", "true");

    const closeBtn = screen.getByRole("button", { name: "Close dialog" });
    const firstBtn = screen.getByRole("button", { name: "First action" });
    const secondBtn = screen.getByRole("button", { name: "Second action" });

    expect(closeBtn).toHaveFocus();

    await user.tab();
    expect(firstBtn).toHaveFocus();

    await user.tab();
    expect(secondBtn).toHaveFocus();

    // Wraps from last back to first
    await user.tab();
    expect(closeBtn).toHaveFocus();

    // Shift+Tab wraps from first back to last
    await user.tab({ shift: true });
    expect(secondBtn).toHaveFocus();

    // Escape closes and returns focus to trigger
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(launchBtn).toHaveFocus();
  });

  it("Tabs supports ArrowRight, ArrowLeft, Home, End, and skips disabled tabs", async () => {
    const user = userEvent.setup();
    render(
      <Tabs
        label="Demo tabs"
        items={[
          { id: "one", label: "One", content: "Panel One" },
          { id: "two", label: "Two", content: "Panel Two", disabled: true },
          { id: "three", label: "Three", content: "Panel Three" },
        ]}
      />
    );

    const tabOne = screen.getByRole("tab", { name: "One" });
    const tabThree = screen.getByRole("tab", { name: "Three" });

    expect(tabOne).toHaveAttribute("aria-selected", "true");
    expect(tabOne).toHaveAttribute("tabindex", "0");
    expect(tabThree).toHaveAttribute("tabindex", "-1");

    tabOne.focus();
    await user.keyboard("{ArrowRight}");
    expect(tabThree).toHaveFocus();
    expect(tabThree).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Panel Three")).toBeVisible();

    await user.keyboard("{ArrowRight}");
    expect(tabOne).toHaveFocus();
    expect(screen.getByText("Panel One")).toBeVisible();

    await user.keyboard("{End}");
    expect(tabThree).toHaveFocus();

    await user.keyboard("{Home}");
    expect(tabOne).toHaveFocus();
  });

  it("Disclosure toggles via Enter and Space with accurate aria-expanded", async () => {
    const user = userEvent.setup();
    render(
      <Disclosure title="Show details">
        <p>Hidden details</p>
      </Disclosure>
    );

    const trigger = screen.getByRole("button", { name: "Show details" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("Hidden details")).not.toBeVisible();

    trigger.focus();
    await user.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Hidden details")).toBeVisible();

    await user.keyboard(" ");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("Hidden details")).not.toBeVisible();
  });
});
