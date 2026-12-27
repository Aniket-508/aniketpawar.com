import { readFile } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-static";

export const GET = async () =>
  new Response(
    await readFile(path.join(process.cwd(), "cli/aniket.mjs"), "utf-8"),
    {
      headers: {
        "Content-Disposition": 'attachment; filename="aniket.mjs"',
        "Content-Type": "text/javascript; charset=utf-8",
      },
    }
  );
