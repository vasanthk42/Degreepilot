import { getApi } from "@/lib/server/course-api.mjs";


export async function POST(request: Request) {
  return getApi().register(request);
}
