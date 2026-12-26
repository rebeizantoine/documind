import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AuthForm from "@/app/components/auth/AuthForm";
import RequireAuth from "@/app/components/auth/RequireAuth";
import { endSession, getSession, startSession } from "@/lib/session";
import { api, ApiError } from "@/services/api";

const router = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const session = { token: "abc", user: { id: "1", email: "a@example.com" } };

const submit = async (button: string) => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Email"), "a@example.com");
  await user.type(screen.getByLabelText("Password"), "correct horse battery");
  await user.click(screen.getByRole("button", { name: button }));
};

beforeEach(() => {
  router.replace.mockClear();
  endSession();
});

describe("AuthForm", () => {
  it("logs in, saves the session and opens the documents", async () => {
    vi.spyOn(api, "login").mockResolvedValue(session);
    render(<AuthForm mode="login" />);

    await submit("Log in");

    expect(getSession()).toEqual(session);
    expect(router.replace).toHaveBeenCalledWith("/dashboard");
  });

  it("shows the server's message and lets the user try again", async () => {
    vi.spyOn(api, "register").mockRejectedValue(
      new ApiError("Email is already registered.", 409),
    );
    render(<AuthForm mode="register" />);

    await submit("Create account");

    expect(screen.getByRole("alert").textContent).toBe(
      "Email is already registered.",
    );
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Create account" })
        .disabled,
    ).toBe(false);
    expect(getSession()).toBeNull();
  });
});

describe("RequireAuth", () => {
  it("sends signed-out visitors to the login page", () => {
    render(<RequireAuth>private</RequireAuth>);

    expect(screen.queryByText("private")).toBeNull();
    expect(router.replace).toHaveBeenCalledWith("/login");
  });

  it("hides the page as soon as the session expires", () => {
    startSession(session);
    render(<RequireAuth>private</RequireAuth>);
    expect(screen.queryByText("private")).not.toBeNull();

    act(() => endSession({ expired: true }));

    expect(screen.queryByText("private")).toBeNull();
    expect(router.replace).toHaveBeenCalledWith("/login");
  });
});
