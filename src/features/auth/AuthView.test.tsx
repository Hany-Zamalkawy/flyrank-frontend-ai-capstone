import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "@/context/AuthContext";
import { AuthView } from "./AuthView";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

function renderAuthView() {
  return render(
    <AuthProvider>
      <AuthView />
    </AuthProvider>
  );
}

describe("AuthView validated form", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it("rejects invalid email and short password with accessible alerts", async () => {
    const user = userEvent.setup();
    renderAuthView();

    await user.type(screen.getByLabelText(/email address/i), "not-an-email");
    await user.type(screen.getByLabelText(/password/i), "123");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    const alerts = await screen.findAllByRole("alert");
    expect(alerts.length).toBeGreaterThanOrEqual(2);
    expect(screen.getByLabelText(/email address/i)).toHaveAttribute(
      "aria-invalid",
      "true"
    );
    expect(screen.getByLabelText(/password/i)).toHaveAttribute(
      "aria-invalid",
      "true"
    );
  });

  it("toggles to Create Account, clears stale errors, and registers a new user", async () => {
    const user = userEvent.setup();
    renderAuthView();

    await user.click(screen.getByRole("button", { name: /^sign in$/i }));
    expect(await screen.findAllByRole("alert")).not.toHaveLength(0);

    await user.click(screen.getByRole("button", { name: /create account/i }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /create an account/i })
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/name/i), "Moustafa");
    await user.type(screen.getByLabelText(/email address/i), "tester@example.com");
    await user.type(screen.getByLabelText(/password/i), "secret123");
    await user.click(screen.getByRole("button", { name: /^create account$/i }));

    expect(mockPush).toHaveBeenCalledWith("/books");
  });
});
