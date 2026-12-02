import { getDb } from "../../../db";
import { interestSubmissions } from "../../../db/schema";

export const runtime = "nodejs";

const allowedRoles = new Set(["Student", "Family", "Educator", "Employer", "Funder", "Community"]);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const fields = body as Record<string, unknown>;
  if (clean(fields.website, 200)) {
    return Response.json({ ok: true });
  }

  const role = clean(fields.role, 40);
  const name = clean(fields.name, 100);
  const email = clean(fields.email, 200).toLowerCase();
  const organization = clean(fields.organization, 160);
  const involvement = clean(fields.involvement, 1500);

  if (!allowedRoles.has(role) || name.length < 2 || !emailPattern.test(email) || involvement.length < 3) {
    return Response.json({ error: "Please complete all required fields." }, { status: 400 });
  }

  try {
    await getDb().insert(interestSubmissions).values({ role, name, email, organization, involvement });
  } catch {
    return Response.json({ error: "Interest list is unavailable." }, { status: 503 });
  }

  return Response.json({
    ok: true,
    message: "Thanks — Project Interlock is a 2027 pilot. We’ll share updates as the launch approaches.",
  }, { status: 201 });
}
