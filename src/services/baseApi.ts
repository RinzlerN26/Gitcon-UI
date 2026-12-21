import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { sessionExpired } from "../features/auth/authSlice";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_BASE_URL,

  prepareHeaders: (headers) => {
    const token = localStorage.getItem("gitcon_token");

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    headers.set("Content-Type", "application/json");

    return headers;
  },
});

const baseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const requestToken = localStorage.getItem("gitcon_token");
  const result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status === 401 && api.endpoint !== "login") {
    const { auth } = api.getState() as { auth: { isAuthenticated: boolean } };

    const isCurrentSession =
      requestToken === localStorage.getItem("gitcon_token");

    if (auth.isAuthenticated && isCurrentSession) {
      api.dispatch(sessionExpired());
    }
  }

  return result;
};

const baseApi = createApi({
  reducerPath: "api",

  baseQuery,

  tagTypes: ["GithubCredential", "GithubIssues", "GithubCommits"],

  endpoints: () => ({}),
});

export default baseApi;
