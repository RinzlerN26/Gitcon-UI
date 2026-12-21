import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { store } from "../store/store";
import { renderApp, signIn } from "../test/renderApp";
import { mockApi } from "../test/server";

const SESSION_EXPIRED = "Your session has expired. Please sign in again.";

test("an expired session signs the user out and says why", async () => {
  signIn();
  mockApi("get", "/security/scans/history", {}, 401);

  renderApp("/scan-history");

  expect(await screen.findByText(SESSION_EXPIRED)).toBeInTheDocument();
  expect(store.getState().auth.isAuthenticated).toBe(false);
  expect(localStorage.getItem("gitcon_token")).toBeNull();
});

test("a wrong password is not shown as an expired session", async () => {
  mockApi("post", "/auth/login", {}, 401);
  const user = renderApp("/login");

  await user.type(screen.getByLabelText(/Username/), "octocat");
  await user.type(screen.getByLabelText(/Password/), "wrong-password");
  await user.click(screen.getByRole("button", { name: "Sign in" }));

  expect(
    await screen.findByText("Invalid username or password"),
  ).toBeInTheDocument();
  expect(store.getState().auth.isSessionExpired).toBe(false);
});

test("a server error does not sign the user out", async () => {
  signIn();
  mockApi("get", "/security/scans/history", {}, 500);

  renderApp("/scan-history");

  expect(
    await screen.findByText("Unable to load scan history. Please try again."),
  ).toBeInTheDocument();
  expect(store.getState().auth.isAuthenticated).toBe(true);
});
