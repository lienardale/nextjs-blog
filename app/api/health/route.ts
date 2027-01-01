// Asked by the container health check, which decides whether a deploy is kept.
export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({status: 'ok'}, {headers: {'Cache-Control': 'no-store'}});
}
