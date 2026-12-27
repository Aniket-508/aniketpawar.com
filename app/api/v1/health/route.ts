import { publicApi } from "@/lib/public-api";

export const GET = publicApi(() => Response.json({ status: "ok" }));
