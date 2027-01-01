import { connection } from "next/server";
import { getApi } from "@/lib/server/course-api.mjs";

export async function GET(request: Request) {
  await connection();
  return getApi().list(request);
}

export async function POST(request: Request) {
  return getApi().create(request);
}
