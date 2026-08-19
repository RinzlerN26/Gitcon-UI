import baseApi from "../../services/baseApi";

export interface GithubCredential {
  githubUsername: string;
}

export interface GithubCredentialRequest {
  githubUsername: string;
  accessToken: string;
}

export const githubApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getGithubCredential: builder.query({
      query: () => "/github/credentials",
    }),

    saveGithubCredential: builder.mutation({
      query: (body) => ({
        url: "/github/credentials",
        method: "POST",
        body,
      }),
    }),

    deleteGithubCredential: builder.mutation({
      query: () => ({
        url: "/github/credentials",
        method: "DELETE",
      }),
    }),
  }),
});

export const {
  useGetGithubCredentialQuery,
  useSaveGithubCredentialMutation,
  useDeleteGithubCredentialMutation,
} = githubApi;
