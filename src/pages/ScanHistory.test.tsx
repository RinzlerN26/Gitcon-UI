import { screen } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";
import type { ScanHistory } from "../features/github/githubApi";
import { renderApp, signIn } from "../test/renderApp";
import { mockApi } from "../test/server";

const scan: ScanHistory = {
  scanId: "scan-1",
  scanType: "SECRETS",
  owner: "octo",
  repository: "demo",
  commitHash: "abcdef123456",
  status: "COMPLETED",
  totalFindings: 0,
  startedAt: "2026-01-01T10:00:00",
  completedAt: "2026-01-01T10:00:05",
  createdAt: "2026-01-01T10:00:00",
  skippedFiles: [],
};

beforeEach(signIn);

test("a complete scan shows its findings and no warning", async () => {
  mockApi("get", "/security/scans/history", [scan]);

  renderApp("/scan-history");

  expect(await screen.findByText("COMPLETED")).toBeInTheDocument();
  expect(screen.getByText("0")).toBeInTheDocument();
  expect(screen.queryByText("INCOMPLETE")).not.toBeInTheDocument();
});

test("a scan with skipped files is marked incomplete and lists them", async () => {
  mockApi("get", "/security/scans/history", [
    {
      ...scan,
      skippedFiles: [{ fileName: "tool.exe", reason: "Binary file" }],
    },
  ]);

  renderApp("/scan-history");

  expect(await screen.findByText("INCOMPLETE")).toBeInTheDocument();
  expect(screen.getByText("tool.exe: Binary file")).toBeInTheDocument();
});

test("a failed scan does not claim zero findings", async () => {
  mockApi("get", "/security/scans/history", [{ ...scan, status: "FAILED" }]);

  renderApp("/scan-history");

  expect(await screen.findByText("FAILED")).toBeInTheDocument();
  expect(screen.getByText("—")).toBeInTheDocument();
  expect(screen.queryByText("0")).not.toBeInTheDocument();
});
