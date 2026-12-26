export const discoveryResponse = (
  body: unknown,
  contentType: string,
  headers?: Record<string, string>
) =>
  new Response(JSON.stringify(body, null, 2), {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600",
      "Content-Type": contentType,
      ...headers,
    },
  });
