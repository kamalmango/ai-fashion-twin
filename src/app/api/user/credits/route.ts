import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase";

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServerSupabase();

  const { data: user, error } = await supabase
    .from("users")
    .select("credits, tier")
    .eq("clerk_id", userId)
    .single();

  if (error) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({
    credits: user.credits,
    tier: user.tier,
  });
}

export async function POST(req: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { amount = 1 } = await req.json();
  const supabase = createServerSupabase();

  // Get current credits
  const { data: user, error: fetchError } = await supabase
    .from("users")
    .select("credits")
    .eq("clerk_id", userId)
    .single();

  if (fetchError || !user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (user.credits < amount) {
    return NextResponse.json({ error: "Insufficient credits" }, { status: 400 });
  }

  // Deduct credits
  const { error: updateError } = await supabase
    .from("users")
    .update({ credits: user.credits - amount })
    .eq("clerk_id", userId);

  if (updateError) {
    return NextResponse.json({ error: "Failed to deduct credits" }, { status: 500 });
  }

  return NextResponse.json({
    credits: user.credits - amount,
    deducted: amount,
  });
}
