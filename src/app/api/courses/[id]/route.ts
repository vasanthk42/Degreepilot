import { connection } from "next/server";
import { getApi } from "@/lib/server/course-api.mjs";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: Context) {
  await connection();
  const { id } = await context.params;
  return getApi().read(request, id);
}

export async function PATCH(request: Request, context: Context) {
  const { id } = await context.params;
  return getApi().update(request, id);
}

export async function DELETE(request: Request, context: Context) {
  const { id } = await context.params;
  return getApi().remove(request, id);
}
