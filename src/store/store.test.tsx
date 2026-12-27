import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderApp, signIn } from "../test/renderApp";
import { mockApi } from "../test/server";

const mockAccount = (repository: string, scanCount: number) => {
  mockApi("get", "/github/repos", [
    { name: repository, full_name: `octo/${repository}`, private: true },
  ]);
  mockApi("get", "/security/scans/count", { count: scanCount });
};

test("the next user never sees the previous user's data", async () => {
  signIn();
  mockAccount("first-repo", 71);
  const user = renderApp("/dashboard");

  expect(await screen.findByText("71")).toBeInTheDocument();
  await user.click(screen.getByRole("link", { name: "Repositories" }));
  expect(await screen.findByText("octo/first-repo")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Logout" }));

  mockAccount("second-repo", 52);
  mockApi("post", "/auth/login", { token: "second-token", username: "second" });
  await user.type(await screen.findByLabelText(/Username/), "second");
  await user.type(screen.getByLabelText(/Password/), "password");
  await user.click(screen.getByRole("button", { name: "Sign in" }));

  expect(await screen.findByText("52")).toBeInTheDocument();
  expect(screen.queryByText("71")).not.toBeInTheDocument();

  await user.click(screen.getByRole("link", { name: "Repositories" }));
  expect(await screen.findByText("octo/second-repo")).toBeInTheDocument();
  expect(screen.queryByText("octo/first-repo")).not.toBeInTheDocument();
});
