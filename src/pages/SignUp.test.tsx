import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { store } from "../store/store";
import { renderApp } from "../test/renderApp";
import { mockApi } from "../test/server";

const submit = async (
  username: string,
  password: string,
  confirmPassword = password,
) => {
  const user = renderApp("/signup");

  await user.type(screen.getByLabelText(/Username/), username);
  await user.type(screen.getByLabelText(/^Password/), password);
  await user.type(screen.getByLabelText(/Confirm Password/), confirmPassword);
  await user.click(screen.getByRole("button", { name: "Create Account" }));
};

test.each([
  ["a b", "password", "password", /^Username must be 3 to 30 characters/],
  ["octocat", "short", "short", "Password must be 8 to 64 characters"],
  ["octocat", "password", "passw0rd", "Passwords do not match"],
])(
  "username %j with passwords %j and %j is rejected before any request",
  async (username, password, confirmPassword, message) => {
    const requests = mockApi("post", "/auth/register", {});

    await submit(username, password, confirmPassword);

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(requests).toHaveLength(0);
  },
);

test("the server's reason is shown when the username is taken", async () => {
  mockApi(
    "post",
    "/auth/register",
    { message: "Username already exists" },
    409,
  );

  await submit("octocat", "password");

  expect(
    await screen.findByText("Username already exists"),
  ).toBeInTheDocument();
});

test("internal error details are not shown", async () => {
  mockApi("post", "/auth/register", { message: "SQL error" }, 500);

  await submit("octocat", "password");

  expect(
    await screen.findByText("Unable to create account. Please try again."),
  ).toBeInTheDocument();
  expect(screen.queryByText(/SQL/)).not.toBeInTheDocument();
});

test("a new user is signed in and sees the dashboard", async () => {
  mockApi("post", "/auth/register", { token: "token", username: "octocat" });
  mockApi("get", "/github/credentials", { githubUsername: "octocat" });
  mockApi("get", "/github/repos", []);
  mockApi("get", "/security/scans/count", { count: 0 });

  await submit("octocat", "password");

  expect(
    await screen.findByRole("button", { name: "Logout" }),
  ).toBeInTheDocument();
  expect(store.getState().auth.username).toBe("octocat");
});
