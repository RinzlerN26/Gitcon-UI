export const getErrorMessage = (error: unknown, fallback: string): string => {
  const { status, data } = (error ?? {}) as {
    status?: unknown;
    data?: { message?: unknown };
  };

  const isUserError = status === 400 || status === 409 || status === 503;

  return isUserError && typeof data?.message === "string"
    ? data.message
    : fallback;
};
