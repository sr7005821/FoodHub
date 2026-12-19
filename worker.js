
const BACKEND_URL = "https://foodhub-backend.hostless.app";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (
      url.pathname === "/api" ||
      url.pathname.startsWith("/api/")
    ) {
      const backendUrl = new URL(BACKEND_URL);

      backendUrl.pathname = url.pathname;
      backendUrl.search = url.search;

      try {
        const proxyRequest = new Request(
          backendUrl.toString(),
          request
        );

        const response = await fetch(proxyRequest, {
          redirect: "manual",
          cache: "no-store",
        });

        const result = new Response(
          response.body,
          response
        );

        result.headers.set(
          "Cache-Control",
          "no-store"
        );

        return result;
      } catch {
        return new Response(
          JSON.stringify({
            message: "Backend temporarily unavailable.",
          }),
          {
            status: 502,
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": "no-store",
            },
          }
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
};
