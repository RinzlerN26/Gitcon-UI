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
      query: () => "/api/github/repos",
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetGithubCredentialQuery,
  useSaveGithubCredentialMutation,
  useDeleteGithubCredentialMutation,
  useGetRepositoriesQuery,
} = githubApi;
