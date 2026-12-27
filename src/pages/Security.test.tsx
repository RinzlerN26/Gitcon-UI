import { screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";
import type {
  ScanResult,
  VulnerabilityFinding,
} from "../features/github/githubApi";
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
  vulnerabilities: [],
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

const CLEAN_DEPENDENCIES: ScanResult = { ...CLEAN, scanType: "DEPENDENCIES" };

const vulnerability: VulnerabilityFinding = {
  fileName: "package-lock.json",
  packageName: "lodash",
  installedVersion: "4.17.20",
  fixedVersion: "4.17.21",
  severity: "HIGH",
  summary: "Command injection",
  vulnerabilityId: "GHSA-1",
  cveId: "CVE-2021-23337",
  url: "https://osv.dev/vulnerability/GHSA-1",
  devOnly: false,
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

  return mockApi("post", "/security/scans", { scanId: result.scanId }, 202);
};

const selectRepository = async (
  user: ReturnType<typeof renderApp>,
  name: string,
) => {
  await screen.findByRole("option", { name });
  await user.selectOptions(screen.getAllByRole("combobox")[0], name);
};

const runScan = async (scanType = "SECRETS") => {
  const user = renderApp("/security");

  await selectRepository(user, "octo/one");
  await screen.findByRole("option", { name: /first/ });
  await user.selectOptions(screen.getAllByRole("combobox")[1], "sha-first");
  await user.selectOptions(screen.getAllByRole("combobox")[2], scanType);

  const scanButton = screen.getByRole("button", { name: "Run Security Scan" });
  await user.click(scanButton);

  return { user, scanButton };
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

test("a dependency scan shows each vulnerable package and its fix", async () => {
  const requests = mockScan({
    ...CLEAN_DEPENDENCIES,
    riskLevel: "HIGH",
    vulnerabilities: [
      vulnerability,
      {
        ...vulnerability,
        packageName: "left-pad",
        installedVersion: "1.0.0",
        fixedVersion: null,
        vulnerabilityId: "GHSA-2",
        cveId: null,
        url: "https://osv.dev/vulnerability/GHSA-2",
        devOnly: true,
      },
    ],
  });

  await runScan("DEPENDENCIES");

  expect(await screen.findByText("Vulnerabilities Found")).toBeInTheDocument();
  expect(requests).toEqual([
    {
      owner: "octo",
      repository: "one",
      commitHash: "sha-first",
      scanType: "DEPENDENCIES",
    },
  ]);

  expect(screen.getByText("lodash")).toBeInTheDocument();
  expect(screen.getByText("Upgrade 4.17.20 → 4.17.21")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "CVE-2021-23337" })).toHaveAttribute(
    "href",
    "https://osv.dev/vulnerability/GHSA-1",
  );

  expect(screen.getByText("left-pad")).toBeInTheDocument();
  expect(
    screen.getByText("Installed 1.0.0 · No fixed version listed"),
  ).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "GHSA-2" })).toBeInTheDocument();
  expect(screen.getAllByText(/Development only/)).toHaveLength(1);
});

test("a clean dependency scan says no vulnerabilities were found", async () => {
  mockScan(CLEAN_DEPENDENCIES);

  await runScan("DEPENDENCIES");

  expect(
    await screen.findByText("No Vulnerabilities Found"),
  ).toBeInTheDocument();
});

test("a dependency scan with skipped files is never shown as clean", async () => {
  mockScan({
    ...CLEAN_DEPENDENCIES,
    riskLevel: "UNKNOWN",
    skippedFiles: [{ fileName: "go.mod", reason: "Not supported yet" }],
  });

  await runScan("DEPENDENCIES");

  expect(await screen.findByText("Scan Incomplete")).toBeInTheDocument();
  expect(screen.getByText("go.mod: Not supported yet")).toBeInTheDocument();
  expect(
    screen.queryByText("No Vulnerabilities Found"),
  ).not.toBeInTheDocument();
});

test("a running scan opened from history shows progress, then its result", async () => {
  const running: ScanResult = {
    ...CLEAN,
    status: "RUNNING",
    totalFiles: 4,
    scannedFiles: 1,
    completedAt: null,
  };
  mockScan(running);
  mockApi("get", "/security/scans/history", [
    { ...running, totalFindings: 0, createdAt: running.startedAt },
  ]);

  const user = renderApp("/scan-history");
  await user.click(await screen.findByRole("link", { name: "View result" }));

  expect(await screen.findByText("1 of 4 files scanned")).toBeInTheDocument();
  expect(screen.queryByText("Scan Result")).not.toBeInTheDocument();

  mockScan(CLEAN);

  expect(await screen.findByText("No Secrets Found")).toBeInTheDocument();
  expect(screen.queryByText("Scan Running")).not.toBeInTheDocument();
});

test("a second scan cannot be started while one is running", async () => {
  mockScan({
    ...CLEAN,
    status: "RUNNING",
    totalFiles: null,
    completedAt: null,
  });

  const { scanButton } = await runScan();

  expect(await screen.findByText("Starting scan...")).toBeInTheDocument();
  expect(scanButton).toBeDisabled();
});

test("a scan that cannot start shows why and removes the old result", async () => {
  mockScan(CLEAN);
  const { user, scanButton } = await runScan();
  await screen.findByText("No Secrets Found");

  mockApi("post", "/security/scans", { message: "Too many scans" }, 503);
  await user.click(scanButton);

  expect(await screen.findByText("Too many scans")).toBeInTheDocument();
  expect(screen.queryByText("Scan Result")).not.toBeInTheDocument();
});
