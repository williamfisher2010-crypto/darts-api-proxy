
const API_BASE = "https://api.dartsapi.com/v1";

const ALLOWED_ORIGIN =
  "https://darts-hq.williamfisher2010.workers.dev";

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";

    const cors = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (origin && origin !== ALLOWED_ORIGIN) {
      return Response.json(
        { error: "Origin not allowed" },
        { status: 403 }
      );
    }

    if (request.method !== "GET") {
      return Response.json(
        { error: "GET requests only" },
        { status: 405, headers: cors }
      );
    }

    const incoming = new URL(request.url);
    const allowed = ["/usage", "/players", "/results"];

    if (!allowed.includes(incoming.pathname)) {
      return Response.json(
        { error: "Unknown endpoint" },
        { status: 404, headers: cors }
      );
    }

    const target = new URL(API_BASE + incoming.pathname);

    incoming.searchParams.forEach((value, key) => {
      target.searchParams.set(key, value);
    });

    try {
      const response = await fetch(target, {
        headers: {
          Authorization: `Bearer ${env.DARTS_API_KEY}`
        }
      });

      return new Response(await response.text(), {
        status: response.status,
        headers: {
          ...cors,
          "Content-Type": "application/json",
          "Cache-Control": "no-store"
        }
      });
    } catch {
      return Response.json(
        { error: "API connection failed" },
        { status: 502, headers: cors }
      );
    }
  }
};
