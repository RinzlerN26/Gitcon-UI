import { screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";
import type { ScanResult } from "../features/github/githubApi";
import { renderApp, signIn } from "../test/renderApp";
import { mockApi, mockCommits } from "../test/server";

const CLEAN: ScanResult = {
  scanId: "scan-1",
  scanType: "SECRETS",
  owner: "octo",
  repository: "one",
  commitHash: "sha-first",
  status: "COMPLETED",
  totalFiles: 1,
  scannedFiles: 1,
  author: "Octo",
  riskLevel: "LOW",
  secretsFound: false,
  findings: [],
  skippedFiles: [],
  errorMessage: null,
  startedAt: "2026-01-01T10:00:00",
  completedAt: "2026-01-01T10:00:05",
};

const finding = {
  fileName: "app.py",
  secretType: "API_KEY",
  severity: "HIGH",
  description: "Hardcoded key",
  lineContext: "key = 'x'",
  lineNumber: 11,
  confidence: "HIGH",
};

beforeEach(() => {
  signIn();
  mockApi("get", "/github/repos", [
    { full_name: "octo/one" },
    { full_name: "octo/two" },
  ]);
  mockCommits("octo/one", [["first"], ["second"]]);
});

const mockScan = (result: ScanResult) => {
  mockApi("get", `/security/scans/${result.scanId}`, { ...result });

  return mockApi(
    "post",
    "/security/scan-secrets",
    { scanId: result.scanId },
    202,
  );
};

const selectRepository = async (
  user: ReturnType<typeof renderApp>,
  name: string,
) => {
  await screen.findByRole("option", { name });
  await user.selectOptions(screen.getAllByRole("combobox")[0], name);
};

const runScan = async () => {
  const user = renderApp("/security");

  await selectRepository(user, "octo/one");
  await screen.findByRole("option", { name: /first/ });
  await user.selectOptions(screen.getAllByRole("combobox")[1], "sha-first");
  await user.click(screen.getByRole("button", { name: "Run Security Scan" }));
};

test("a clean scan says no secrets were found", async () => {
  const requests = mockScan(CLEAN);

  await runScan();

  expect(await screen.findByText("No Secrets Found")).toBeInTheDocument();
  expect(requests).toEqual([
    {
      owner: "octo",
      repository: "one",
      commitHash: "sha-first",
      scanType: "SECRETS",
    },
  ]);
});

test("a scan with skipped files is never shown as clean", async () => {
  mockScan({
    ...CLEAN,
    riskLevel: "UNKNOWN",
    skippedFiles: [{ fileName: "tool.exe", reason: "Binary file" }],
  });

  await runScan();

  expect(await screen.findByText("Scan Incomplete")).toBeInTheDocument();
  expect(screen.getByText("tool.exe: Binary file")).toBeInTheDocument();
  expect(screen.queryByText("No Secrets Found")).not.toBeInTheDocument();
});

test("findings show their line, or say it is unknown", async () => {
  mockScan({
    ...CLEAN,
    secretsFound: true,
    riskLevel: "HIGH",
    findings: [finding, { ...finding, lineNumber: null }],
  });

  await runScan();

  expect(await screen.findByText("Secrets Found")).toBeInTheDocument();
  expect(screen.getByText(/app\.py · Line 11/)).toBeInTheDocument();
  expect(screen.getByText(/app\.py · Line unknown/)).toBeInTheDocument();
});

test("a failed scan shows an error and no result", async () => {
  mockScan({
    ...CLEAN,
    status: "FAILED",
    riskLevel: null,
    errorMessage: "AI analysis failed",
  });

  await runScan();

  expect(await screen.findByText("AI analysis failed")).toBeInTheDocument();
  expect(screen.queryByText("Scan Result")).not.toBeInTheDocument();
  expect(screen.queryByText("No Secrets Found")).not.toBeInTheDocument();
});

test("load more adds the next page of commits", async () => {
  const user = renderApp("/security");

  await selectRepository(user, "octo/one");
  await user.click(
    await screen.findByRole("button", { name: "Load more commits" }),
  );

  expect(
    await screen.findByRole("option", { name: /second/ }),
  ).toBeInTheDocument();
  expect(screen.getByRole("option", { name: /first/ })).toBeInTheDocument();
  await waitFor(() =>
    expect(
      screen.queryByRole("button", { name: "Load more commits" }),
    ).not.toBeInTheDocument(),
  );
});

test("changing the repository removes the old commits at once", async () => {
  mockCommits("octo/two", [["other"]], 500);
  const user = renderApp("/security");

  await selectRepository(user, "octo/one");
  await screen.findByRole("option", { name: /first/ });
  await selectRepository(user, "octo/two");

  expect(
    screen.queryByRole("option", { name: /first/ }),
  ).not.toBeInTheDocument();
  expect(
    await screen.findByRole("option", { name: /other/ }),
  ).toBeInTheDocument();
});
