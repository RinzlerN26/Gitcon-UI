import { screen } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";
import { renderApp, signIn } from "../test/renderApp";
import { mockApi } from "../test/server";

beforeEach(() => {
  signIn();
  mockApi("get", "/github/credentials", {}, 404);
});

const fillForm = async (username: string, token: string) => {
  const user = renderApp("/settings");

  await user.type(await screen.findByPlaceholderText("octocat"), username);
  if (token) {
    await user.type(screen.getByPlaceholderText("GitHub access token"), token);
  }

  return () =>
    user.click(screen.getByRole("button", { name: "Connect GitHub" }));
};

test("both fields are required before anything is sent", async () => {
  const requests = mockApi("post", "/github/credentials", {});

  const connect = await fillForm("octocat", "");
  await connect();

  expect(
    await screen.findByText("GitHub username and access token are required"),
  ).toBeInTheDocument();
  expect(requests).toHaveLength(0);
});

test("the server's reason is shown when the details are rejected", async () => {
  mockApi("post", "/github/credentials", { message: "Invalid username" }, 400);

  const connect = await fillForm("octo cat", "token");
  await connect();

  expect(await screen.findByText("Invalid username")).toBeInTheDocument();
});

test("saving trims the values and shows the connected account", async () => {
  const requests = mockApi("post", "/github/credentials", {});

  const connect = await fillForm(" octocat ", " token ");
  mockApi("get", "/github/credentials", { githubUsername: "octocat" });
  await connect();

  expect(
    await screen.findByRole("button", { name: "Disconnect GitHub" }),
  ).toBeInTheDocument();
  expect(requests).toEqual([
    { githubUsername: "octocat", accessToken: "token" },
  ]);
});
