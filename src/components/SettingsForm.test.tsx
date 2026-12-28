import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SettingsForm } from "./SettingsForm";

const INITIAL_VALUES = {
  name: "Moustafa Hany",
  email: "moustfahhany5@gmail.com",
  website: "",
  bio: "",
  notifications: true,
};

describe("SettingsForm", () => {
  it("renders accessible labels for all fields", () => {
    render(<SettingsForm initialValues={INITIAL_VALUES} />);

    expect(screen.getByLabelText(/display name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/website/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/bio/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/enable email notifications/i)).toBeChecked();
  });

  it("rejects whitespace-only display names", async () => {
    const user = userEvent.setup();
    render(<SettingsForm initialValues={INITIAL_VALUES} />);

    const nameInput = screen.getByLabelText(/display name/i);
    await user.clear(nameInput);
    await user.type(nameInput, "   ");
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /at least 2 characters/i
    );
    expect(nameInput).toHaveAttribute("aria-invalid", "true");
  });

  it("rejects invalid email addresses without a valid domain", async () => {
    const user = userEvent.setup();
    render(<SettingsForm initialValues={INITIAL_VALUES} />);

    const emailInput = screen.getByLabelText(/email address/i);
    await user.clear(emailInput);
    await user.type(emailInput, "foo@bar");
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /valid email address/i
    );
    expect(emailInput).toHaveAttribute("aria-invalid", "true");
  });

  it("rejects malformed or non-http website URLs", async () => {
    const user = userEvent.setup();
    render(<SettingsForm initialValues={INITIAL_VALUES} />);

    const websiteInput = screen.getByLabelText(/website/i);
    await user.type(websiteInput, "javascript:alert(1)");
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /http:\/\/ or https:\/\//i
    );
  });

  it("submits trimmed valid values and clears status on subsequent edits", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<SettingsForm initialValues={INITIAL_VALUES} onSave={onSave} />);

    const nameInput = screen.getByLabelText(/display name/i);
    const websiteInput = screen.getByLabelText(/website/i);

    await user.clear(nameInput);
    await user.type(nameInput, "  Moustafa Azab  ");
    await user.type(websiteInput, "https://github.com/Hany-Zamalkawy");
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    expect(onSave).toHaveBeenCalledWith({
      ...INITIAL_VALUES,
      name: "Moustafa Azab",
      website: "https://github.com/Hany-Zamalkawy",
    });
    expect(await screen.findByRole("status")).toHaveTextContent(
      /saved successfully/i
    );

    await user.type(screen.getByLabelText(/bio/i), "Frontend engineer");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("resets dirty values and clears validation errors", async () => {
    const user = userEvent.setup();
    render(<SettingsForm initialValues={INITIAL_VALUES} />);

    const nameInput = screen.getByLabelText(/display name/i);
    await user.clear(nameInput);
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    expect(await screen.findByRole("alert")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /reset/i }));
    expect(nameInput).toHaveValue(INITIAL_VALUES.name);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
