import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, vi } from "vitest";
import { logout, setCredentials } from "../features/auth/authSlice";
import { store } from "../store/store";
import { server } from "./server";

configure({ asyncUtilTimeout: 10_000 });

window.matchMedia = vi.fn().mockImplementation((query: string) => ({
  matches: false,
  media: query,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  addListener: vi.fn(),
  removeListener: vi.fn(),
}));

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));

afterEach(() => {
  cleanup();
  store.dispatch(setCredentials({ token: "", username: "" }));
  store.dispatch(logout());
  server.resetHandlers();
});

afterAll(() => server.close());
