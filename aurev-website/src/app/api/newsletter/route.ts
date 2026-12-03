import { db } from "@/db";
import { subscribers } from "@/db/schema";
import { z } from "zod";
import { rateLimited } from "@/lib/rate-limit";
export async function POST(request: Request) {
  if (rateLimited(request, "newsletter", 10)) return Response.json({ error: "Please wait a little before trying again." }, { status: 429 });
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: "Please enter a valid email address." }, { status: 400 }); }
  const parsed = z.object({ email: z.string().trim().email().max(254).toLowerCase() }).safeParse(body);
  if (!parsed.success) return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  try { await db.insert(subscribers).values({ email: parsed.data.email }).onConflictDoNothing(); return Response.json({ ok: true }); }
  catch (error) { console.error("Newsletter signup could not be saved.", error instanceof Error ? error.name : "Unknown error"); return Response.json({ error: "We couldn’t save your email just now. Please try again." }, { status: 503 }); }
}
