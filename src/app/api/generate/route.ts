import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase";
import Replicate from "replicate";

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

export async function POST(req: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { twinId, outfitId, poseId, sceneId } = await req.json();

    if (!twinId || !outfitId || !poseId || !sceneId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const supabase = createServerSupabase();

    // Get user and check credits
    const { data: user } = await supabase
      .from("users")
      .select("id, credits")
      .eq("clerk_id", userId)
      .single();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.credits < 1) {
      return NextResponse.json(
        { error: "Insufficient credits" },
        { status: 400 }
      );
    }

    // Get twin (verify ownership and it's ready)
    const { data: twin } = await supabase
      .from("twins")
      .select("*")
      .eq("id", twinId)
      .eq("user_id", user.id)
      .eq("status", "ready")
      .single();

    if (!twin) {
      return NextResponse.json(
        { error: "Twin not found or not ready" },
        { status: 404 }
      );
    }

    // Get outfit, pose, scene
    const [{ data: outfit }, { data: pose }, { data: scene }] = await Promise.all([
      supabase.from("outfits").select("*").eq("id", outfitId).single(),
      supabase.from("poses").select("*").eq("id", poseId).single(),
      supabase.from("scenes").select("*").eq("id", sceneId).single(),
    ]);

    if (!outfit || !pose || !scene) {
      return NextResponse.json(
        { error: "Invalid outfit, pose, or scene" },
        { status: 400 }
      );
    }

    // Create generation record
    const { data: generation, error: genError } = await supabase
      .from("generations")
      .insert({
        user_id: user.id,
        twin_id: twinId,
        outfit_id: outfitId,
        pose_id: poseId,
        scene_id: sceneId,
        status: "pending",
        credits_used: 1,
      })
      .select()
      .single();

    if (genError) {
      throw genError;
    }

    // Deduct credit
    await supabase
      .from("users")
      .update({ credits: user.credits - 1 })
      .eq("id", user.id);

    // Build prompt
    const prompt = `A professional fashion photograph of TOK person, ${pose.prompt_modifier}, wearing ${outfit.name}, ${scene.prompt_modifier}, high quality, professional photography, 8k resolution`;

    // Start Replicate prediction using the trained model
    const prediction = await replicate.predictions.create({
      version: twin.replicate_version_id,
      input: {
        prompt,
        negative_prompt: "ugly, blurry, low quality, distorted face, extra limbs",
        num_inference_steps: 30,
        guidance_scale: 7.5,
      },
      webhook: `${process.env.NEXT_PUBLIC_APP_URL}/api/generate/webhook`,
      webhook_events_filter: ["completed"],
    });

    // Update generation with prediction ID
    await supabase
      .from("generations")
      .update({
        status: "generating",
        replicate_prediction_id: prediction.id,
      })
      .eq("id", generation.id);

    return NextResponse.json({
      generationId: generation.id,
      predictionId: prediction.id,
    });
  } catch (error) {
    console.error("Generation error:", error);
    return NextResponse.json(
      { error: "Failed to start generation" },
      { status: 500 }
    );
  }
}
