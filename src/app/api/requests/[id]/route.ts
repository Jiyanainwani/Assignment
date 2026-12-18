import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getRequest, transitionRequest, type Role } from "@/lib/requests";
const actionSchema = z
  .object({ action: z.enum(["submit", "approve", "reject", "cancel"]) })
  .strict();
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const roleHeader = req.headers.get("x-user-role"),
    userId = req.headers.get("x-user-id")?.trim();
  if (!userId || (roleHeader !== "Creator" && roleHeader !== "Reviewer"))
    return NextResponse.json(
      { error: "Valid x-user-id and x-user-role headers are required." },
      { status: 401 },
    );
  const role: Role = roleHeader;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }
  const parsed = actionSchema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json(
      { error: "Provide a valid action: submit, approve, reject, or cancel." },
      { status: 400 },
    );
  const { id } = await context.params;
  const item = getRequest(id);
  if (!item)
    return NextResponse.json({ error: "Request not found." }, { status: 404 });
  const result = transitionRequest(item, parsed.data.action, userId, role);
  if ("error" in result)
    return NextResponse.json(
      { error: result.error },
      { status: result.status },
    );
  return NextResponse.json({ request: result.item });
}
