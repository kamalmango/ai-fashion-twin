import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase";

export async function GET() {
  const supabase = createServerSupabase();

  const { data: scenes, error } = await supabase
    .from("scenes")
    .select("*")
    .eq("is_active", true)
    .order("name");

  if (error) {
    return NextResponse.json({ error: "Failed to fetch scenes" }, { status: 500 });
  }

  return NextResponse.json({ scenes });
}
