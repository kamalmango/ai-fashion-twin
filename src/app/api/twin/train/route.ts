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
    const { twinId } = await req.json();

    if (!twinId) {
      return NextResponse.json({ error: "Twin ID required" }, { status: 400 });
    }

    const supabase = createServerSupabase();

    // Verify twin belongs to user
    const { data: user } = await supabase
      .from("users")
      .select("id")
      .eq("clerk_id", userId)
      .single();

    const { data: twin } = await supabase
      .from("twins")
      .select("*, twin_images(*)")
      .eq("id", twinId)
      .eq("user_id", user?.id)
      .single();

    if (!twin) {
      return NextResponse.json({ error: "Twin not found" }, { status: 404 });
    }

    // Update status to training
    await supabase
      .from("twins")
      .update({ status: "training" })
      .eq("id", twinId);

    // Get photo URLs
    const photoUrls = twin.twin_images.map((img: { image_url: string }) => img.image_url);

    // Create a ZIP file URL for Replicate training
    // In production, you'd create a ZIP of the images and upload it
    // For now, we'll use the Replicate training API with image URLs

    // Start Replicate training
    // Using SDXL LoRA training
    const training = await replicate.trainings.create(
      "stability-ai",
      "sdxl",
      "39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b",
      {
        destination: `${process.env.REPLICATE_USERNAME}/ai-fashion-twin-${twinId.slice(0, 8)}`,
        input: {
          input_images: photoUrls.join("\n"),
          token_string: "TOK",
          caption_prefix: "a photo of TOK person, ",
          max_train_steps: 1000,
          use_face_detection_instead: true,
        },
        webhook: `${process.env.NEXT_PUBLIC_APP_URL}/api/twin/webhook`,
        webhook_events_filter: ["completed"],
      }
    );

    // Save training ID
    await supabase
      .from("twins")
      .update({
        replicate_model_id: training.id,
      })
      .eq("id", twinId);

    return NextResponse.json({
      success: true,
      trainingId: training.id,
    });
  } catch (error) {
    console.error("Training error:", error);
    return NextResponse.json(
      { error: "Failed to start training" },
      { status: 500 }
    );
  }
}
