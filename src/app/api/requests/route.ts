import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createRequest, listRequests, type Role } from "@/lib/requests";

const payload = z
  .object({
    title: z.string().trim().min(1, "Title is required").max(120),
    description: z.string().trim().min(1, "Description is required").max(5000),
  })
  .strict();
function identity(req: NextRequest): { userId: string; role: Role } | null {
  const role = req.headers.get("x-user-role");
  const userId = req.headers.get("x-user-id")?.trim();
  if (!userId || (role !== "Creator" && role !== "Reviewer")) return null;
  return { userId, role };
}
export async function GET(req: NextRequest) {
  const user = identity(req);
  if (!user)
    return NextResponse.json(
      { error: "Valid x-user-id and x-user-role headers are required." },
      { status: 401 },
    );
  return NextResponse.json({ requests: listRequests(user.userId, user.role) });
}
export async function POST(req: NextRequest) {
  const user = identity(req);
  if (!user)
    return NextResponse.json(
      { error: "Valid x-user-id and x-user-role headers are required." },
      { status: 401 },
    );
  if (user.role !== "Creator")
    return NextResponse.json(
      { error: "Only Creators can create requests." },
      { status: 403 },
    );
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }
  const parsed = payload.safeParse(body);
  if (!parsed.success)
    return NextResponse.json(
      {
        error: "Validation failed.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  return NextResponse.json(
    {
      request: createRequest(
        parsed.data.title,
        parsed.data.description,
        user.userId,
      ),
    },
    { status: 201 },
  );
}
