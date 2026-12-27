import baseApi from "../../services/baseApi";

export interface GithubCredential {
  githubUsername: string;
}

export interface GithubCredentialRequest {
  githubUsername: string;
  accessToken: string;
}

export interface Repository {
  name: string;
  full_name: string;
  private: boolean;
  html_url: string;
}

export interface Issue {
  id: number;
  title: string;
  body: string;
  html_url: string;
  state: string;
}

export interface Commit {
  sha: string;
  message: string;
  authorName: string;
  htmlUrl: string;
}

export interface Page<T> {
  items: T[];
  hasMore: boolean;
}

export const mergeCommitPages = (pages: Page<Commit>[] = []): Commit[] => [
  ...new Map(
    pages.flatMap((page) => page.items).map((commit) => [commit.sha, commit]),
  ).values(),
];

export interface CreateIssueRequest {
  owner: string;
  repo: string;
  title: string;
  body: string;
}

export interface SecretFinding {
  fileName: string;
  secretType: string;
  severity: string;
  description: string;
  lineContext: string;
  lineNumber: number | null;
  confidence: string;
}

export interface VulnerabilityFinding {
  fileName: string;
  packageName: string;
  installedVersion: string;
  fixedVersion: string | null;
  severity: string;
  summary: string | null;
  vulnerabilityId: string;
  cveId: string | null;
  url: string;
  devOnly: boolean;
}

export const SCAN_TYPE_NAMES: Record<string, string> = {
  SECRETS: "Secrets Scan",
  DEPENDENCIES: "Dependency Scan",
};

export interface SkippedFile {
  fileName: string;
  reason: string;
}

export interface SecretsDetectionRequest {
  owner: string;
  repository: string;
  commitHash: string;
  scanType: string;
}

export interface ScanStartedResponse {
  scanId: string;
}

export interface ScanResult {
  scanId: string;
  scanType: string;
  owner: string;
  repository: string;
  commitHash: string;
  status: string;
  totalFiles: number | null;
  scannedFiles: number;
  author: string | null;
  riskLevel: string | null;
  secretsFound: boolean;
  findings: SecretFinding[];
  vulnerabilities: VulnerabilityFinding[];
  skippedFiles: SkippedFile[];
  errorMessage: string | null;
  startedAt: string;
  completedAt: string | null;
}

export interface ScanHistory {
  scanId: string;
  scanType: string;
  owner: string;
  repository: string;
  commitHash: string;
  status: string;
  totalFindings: number;
  startedAt: string;
  completedAt: string | null;
  createdAt: string;
  skippedFiles: SkippedFile[];
}

export interface ScanCountResponse {
  count: number;
}

export const githubApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getGithubCredential: builder.query<GithubCredential, void>({
      query: () => "/github/credentials",
      providesTags: ["GithubCredential"],
    }),

    saveGithubCredential: builder.mutation<
      GithubCredential,
      GithubCredentialRequest
    >({
      query: (body) => ({
        url: "/github/credentials",
        method: "POST",
        body,
      }),
      invalidatesTags: ["GithubCredential"],
    }),

    deleteGithubCredential: builder.mutation<void, void>({
      query: () => ({
        url: "/github/credentials",
        method: "DELETE",
      }),
      invalidatesTags: ["GithubCredential"],
    }),
    getRepositories: builder.query<Repository[], void>({
      query: () => "/github/repos",
    }),
    getIssues: builder.query<Page<Issue>, { owner: string; repo: string }>({
      query: ({ owner, repo }) => `/github/${owner}/${repo}/issues`,
      providesTags: ["GithubIssues"],
    }),
    createIssue: builder.mutation<Issue, CreateIssueRequest>({
      query: (body) => ({
        url: "/github/issues",
        method: "POST",
        body,
      }),
    }),

    getCommits: builder.infiniteQuery<
      Page<Commit>,
      { owner: string; repo: string },
      number
    >({
      infiniteQueryOptions: {
        initialPageParam: 1,
        getNextPageParam: (lastPage, _allPages, lastPageParam) =>
          lastPage.hasMore ? lastPageParam + 1 : undefined,
      },
      query: ({ queryArg: { owner, repo }, pageParam }) =>
        `/github/${owner}/${repo}/commits?page=${pageParam}`,
      providesTags: ["GithubCommits"],
    }),
    scanForSecrets: builder.mutation<
      ScanStartedResponse,
      SecretsDetectionRequest
    >({
      query: (body) => ({
        url: "/security/scans",
        method: "POST",
        body,
      }),
    }),
    getScanResult: builder.query<ScanResult, string>({
      query: (scanId) => `/security/scans/${encodeURIComponent(scanId)}`,
    }),
    getScanHistory: builder.query<ScanHistory[], void>({
      query: () => "/security/scans/history",
    }),
    getScanCount: builder.query<ScanCountResponse, void>({
      query: () => "/security/scans/count",
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetGithubCredentialQuery,
  useSaveGithubCredentialMutation,
  useDeleteGithubCredentialMutation,
  useGetRepositoriesQuery,
  useGetIssuesQuery,
  useGetCommitsInfiniteQuery,
  useCreateIssueMutation,
  useScanForSecretsMutation,
  useGetScanResultQuery,
  useGetScanHistoryQuery,
  useGetScanCountQuery,
} = githubApi;
