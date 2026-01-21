import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const style = searchParams.get("style");
  const color = searchParams.get("color");

  const supabase = createServerSupabase();

  let query = supabase
    .from("outfits")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (category) {
    query = query.eq("category", category);
  }
  if (style) {
    query = query.eq("style", style);
  }
  if (color) {
    query = query.eq("color", color);
  }

  const { data: outfits, error } = await query;

  if (error) {
    return NextResponse.json({ error: "Failed to fetch outfits" }, { status: 500 });
  }

  return NextResponse.json({ outfits });
}
