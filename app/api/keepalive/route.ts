import { createServerClient } from "@/lib/supabase-server";
import { NextRequest } from "next/server";

// Daily check-in. Supabase pauses a free database after a quiet week, and
// while it is paused the planner comes up empty and sign-in fails in the apps.
// Vercel calls this once a day (see vercel.json) so the database always has
// recent activity. It reads one row from a few tables and returns no data.

export const dynamic = "force-dynamic";

const TABLES = ["clients", "tasks", "user_settings"];

export async function GET(req: NextRequest) {
  // If a CRON_SECRET is set in Vercel, only Vercel's own call gets through.
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServerClient();
  const failed: string[] = [];
  for (const table of TABLES) {
    try {
      const { error } = await supabase.from(table).select("*").limit(1);
      if (error) failed.push(table);
    } catch {
      failed.push(table);
    }
  }

  // A 500 here shows up in Vercel's cron log, which is how a pause gets noticed.
  if (failed.length === TABLES.length) {
    return Response.json({ ok: false, error: "Database unreachable" }, { status: 500 });
  }
  return Response.json({ ok: true, checked: TABLES.length - failed.length });
}
