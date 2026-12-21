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

export interface SecretsDetectionResponse {
  fileName: string;
  author: string;
  secretsFound: boolean;
  findings: SecretFinding[];
  skippedFiles: SkippedFile[];
  riskLevel: string;
  timestamp: string;
  scanId: string;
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
      SecretsDetectionResponse,
      SecretsDetectionRequest
    >({
      query: (body) => ({
        url: "/security/scan-secrets",
        method: "POST",
        body,
      }),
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
  useGetScanHistoryQuery,
  useGetScanCountQuery,
} = githubApi;
