import { guard, ok, fail, sameOrigin, int } from "@/lib/cms/api";
import { connectDb } from "@/lib/cms/db";
import { FollowUp } from "@/lib/cms/models";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("enquiries.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const b = (await req.json().catch(() => null)) as { completed?: boolean } | null;
  await connectDb();
  const row = await FollowUp.findById(int(id)).select("_id").exec();
  if (!row) return fail("Follow-up not found.", 404);
  await FollowUp.findByIdAndUpdate(int(id), { $set: { completed: b?.completed ? 1 : 0 } }).exec();
  return ok({});
}

export async function DELETE(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("enquiries.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  await connectDb();
  await FollowUp.findByIdAndDelete(int(id)).exec();
  return ok({ deleted: true });
}
