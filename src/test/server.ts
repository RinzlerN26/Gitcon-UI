import { delay, http, HttpResponse, type JsonBodyType } from "msw";
import { setupServer } from "msw/node";

export const server = setupServer();

const url = (path: string) => `${import.meta.env.VITE_API_BASE_URL}${path}`;

export const mockApi = (
  method: "get" | "post",
  path: string,
  body: JsonBodyType,
  status = 200,
) => {
  const requests: unknown[] = [];

  server.use(
    http[method](url(path), async ({ request }) => {
      requests.push(method === "post" ? await request.json() : null);
      return HttpResponse.json(body, { status });
    }),
  );

  return requests;
};

export const mockCommits = (
  repository: string,
  pages: string[][],
  delayMs = 0,
) => {
  server.use(
    http.get(url(`/github/${repository}/commits`), async ({ request }) => {
      await delay(delayMs);
      const page = Number(new URL(request.url).searchParams.get("page"));

      return HttpResponse.json({
        items: pages[page - 1].map((message) => ({
          sha: `sha-${message}`,
          message,
          authorName: "Octo",
          htmlUrl: "https://example.com",
        })),
        hasMore: page < pages.length,
      });
    }),
  );
};
