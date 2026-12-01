import { NextRequest } from "next/server";
import { getEmail } from "@/lib/api-auth";
import { createServerClient } from "@/lib/supabase-server";

// Per-account settings, so the theme and the order of the projects follow the
// user between the website and the apps (they used to live only in one
// browser's localStorage).
export async function GET(req: NextRequest) {
  const email = await getEmail(req);
  if (!email) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const supabase = createServerClient();
  const { data, error } = await supabase.from("user_settings").select("*").eq("user_email", email).maybeSingle();
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json(data ? {
    theme: data.theme ?? null,
    customColor: data.custom_color ?? null,
    staticBackground: data.static_background ?? null,
    personalColor: data.personal_color ?? null,
    displayName: data.display_name ?? null,
    // The order of the project tiles. null means none has been saved yet.
    projectOrder: Array.isArray(data.project_order) ? data.project_order : null,
  } : {});
}

export async function POST(req: NextRequest) {
  const email = await getEmail(req);
  if (!email) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const supabase = createServerClient();
  const body = await req.json();
  const row: Record<string, unknown> = { user_email: email, updated_at: new Date().toISOString() };
  if (typeof body.theme === "string") row.theme = body.theme;
  if (typeof body.customColor === "string") row.custom_color = body.customColor;
  if (typeof body.staticBackground === "boolean") row.static_background = body.staticBackground;
  if (typeof body.personalColor === "string") row.personal_color = body.personalColor;
  if (typeof body.displayName === "string") row.display_name = body.displayName.trim().slice(0, 40);
  if (Array.isArray(body.projectOrder)) {
    row.project_order = body.projectOrder
      .filter((id: unknown): id is string => typeof id === "string" && id.length <= 100)
      .slice(0, 1000);
  }
  const { error } = await supabase.from("user_settings").upsert(row);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true });
}
