// Thin, transparent proxy: the browser only ever talks to this same-origin route (no CORS
// needed), which forwards the multipart request to apps/api's Fastify server and streams the
// NDJSON response straight back. `API_INTERNAL_URL` is server-only (not NEXT_PUBLIC_-prefixed)
// and never reaches the browser bundle. `runtime = "nodejs"` is required — streaming a request
// body through fetch isn't supported on the Edge runtime.
export const runtime = "nodejs"

export async function POST(request: Request) {
  const apiInternalUrl = process.env.API_INTERNAL_URL ?? "http://localhost:4000"
  const contentType = request.headers.get("content-type") ?? ""

  const upstreamResponse = await fetch(`${apiInternalUrl}/analyze`, {
    method: "POST",
    headers: { "content-type": contentType },
    body: request.body,
    // @ts-expect-error -- `duplex` is required by undici for streaming request bodies but isn't
    // yet in the TS lib.dom.d.ts RequestInit type.
    duplex: "half"
  })

  return new Response(upstreamResponse.body, {
    status: upstreamResponse.status,
    headers: { "content-type": upstreamResponse.headers.get("content-type") ?? "application/json" }
  })
}
