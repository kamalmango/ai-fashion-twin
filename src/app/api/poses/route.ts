import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase";

export async function GET() {
  const supabase = createServerSupabase();

  const { data: poses, error } = await supabase
    .from("poses")
    .select("*")
    .eq("is_active", true)
    .order("name");

  if (error) {
    return NextResponse.json({ error: "Failed to fetch poses" }, { status: 500 });
  }

  return NextResponse.json({ poses });
}
