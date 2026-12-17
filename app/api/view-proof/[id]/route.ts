import { and, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { getSession } from "@/lib/session";

// Screenshot behind a view report. Visible to admins and to the creator who uploaded it.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getSession();
  if (!s) return new Response("Unauthorized", { status: 401 });
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Not found", { status: 404 });

  const isAdmin = s.user.role === "admin";
  const [row] = await db
    .select({ proof: schema.viewReports.proof, type: schema.viewReports.proofType })
    .from(schema.viewReports)
    .innerJoin(schema.videoSubmissions, eq(schema.videoSubmissions.id, schema.viewReports.submissionId))
    .where(and(eq(schema.viewReports.id, id), isAdmin ? undefined : eq(schema.videoSubmissions.creatorId, s.user.id)));
  if (!row) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(row.proof), {
    headers: {
      "Content-Type": row.type, // sniffed from the bytes at upload, never from the client
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
