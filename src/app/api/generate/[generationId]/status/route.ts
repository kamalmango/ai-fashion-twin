import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase";
import Replicate from "replicate";

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

export async function GET(
  req: Request,
  { params }: { params: Promise<{ generationId: string }> }
) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { generationId } = await params;

  try {
    const supabase = createServerSupabase();

    // Get user
    const { data: user } = await supabase
      .from("users")
      .select("id")
      .eq("clerk_id", userId)
      .single();

    // Get generation
    const { data: generation } = await supabase
      .from("generations")
      .select("*")
      .eq("id", generationId)
      .eq("user_id", user?.id)
      .single();

    if (!generation) {
      return NextResponse.json({ error: "Generation not found" }, { status: 404 });
    }

    // If already complete or failed, return stored status
    if (generation.status === "completed" || generation.status === "failed") {
      return NextResponse.json({
        status: generation.status,
        resultUrl: generation.result_url,
      });
    }

    // Check Replicate prediction status
    if (generation.replicate_prediction_id) {
      try {
        const prediction = await replicate.predictions.get(
          generation.replicate_prediction_id
        );

        if (prediction.status === "succeeded" && prediction.output) {
          const resultUrl = Array.isArray(prediction.output)
            ? prediction.output[0]
            : prediction.output;

          await supabase
            .from("generations")
            .update({
              status: "completed",
              result_url: resultUrl,
            })
            .eq("id", generationId);

          return NextResponse.json({
            status: "completed",
            resultUrl,
          });
        } else if (prediction.status === "failed") {
          await supabase
            .from("generations")
            .update({ status: "failed" })
            .eq("id", generationId);

          return NextResponse.json({
            status: "failed",
            error: prediction.error,
          });
        }
      } catch (replicateError) {
        console.error("Replicate status error:", replicateError);
      }
    }

    return NextResponse.json({
      status: generation.status,
    });
  } catch (error) {
    console.error("Status error:", error);
    return NextResponse.json(
      { error: "Failed to get status" },
      { status: 500 }
    );
  }
}
