import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";

// Public: brand logos appear on campaign listings. URLs carry ?v=<upload time>, so they can be cached long.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Not found", { status: 404 });
  const [row] = await db
    .select({ image: schema.brandLogos.image, type: schema.brandLogos.imageType })
    .from(schema.brandLogos)
    .where(eq(schema.brandLogos.brandId, id));
  if (!row) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(row.image), {
    headers: {
      "Content-Type": row.type, // sniffed at upload, never from the client
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
