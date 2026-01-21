import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase";
import Replicate from "replicate";

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

export async function GET(
  req: Request,
  { params }: { params: Promise<{ twinId: string }> }
) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { twinId } = await params;

  try {
    const supabase = createServerSupabase();

    // Get user
    const { data: user } = await supabase
      .from("users")
      .select("id")
      .eq("clerk_id", userId)
      .single();

    // Get twin
    const { data: twin } = await supabase
      .from("twins")
      .select("*")
      .eq("id", twinId)
      .eq("user_id", user?.id)
      .single();

    if (!twin) {
      return NextResponse.json({ error: "Twin not found" }, { status: 404 });
    }

    // If already complete or failed, return stored status
    if (twin.status === "ready" || twin.status === "failed") {
      return NextResponse.json({
        status: twin.status,
        progress: twin.status === "ready" ? 100 : 0,
        previewUrl: twin.preview_url,
      });
    }

    // Check Replicate training status
    if (twin.replicate_model_id) {
      try {
        const training = await replicate.trainings.get(twin.replicate_model_id);

        let progress = 0;
        if (training.status === "processing") {
          // Estimate progress based on logs or time
          progress = 50;
        } else if (training.status === "succeeded") {
          progress = 100;

          // Update twin as ready
          await supabase
            .from("twins")
            .update({
              status: "ready",
              replicate_version_id: training.output?.version,
            })
            .eq("id", twinId);

          return NextResponse.json({
            status: "ready",
            progress: 100,
            modelVersion: training.output?.version,
          });
        } else if (training.status === "failed") {
          await supabase
            .from("twins")
            .update({ status: "failed" })
            .eq("id", twinId);

          return NextResponse.json({
            status: "failed",
            progress: 0,
            error: training.error,
          });
        }

        return NextResponse.json({
          status: twin.status,
          progress,
        });
      } catch (replicateError) {
        console.error("Replicate status error:", replicateError);
      }
    }

    return NextResponse.json({
      status: twin.status,
      progress: twin.status === "training" ? 25 : 0,
    });
  } catch (error) {
    console.error("Status error:", error);
    return NextResponse.json(
      { error: "Failed to get status" },
      { status: 500 }
    );
  }
}
