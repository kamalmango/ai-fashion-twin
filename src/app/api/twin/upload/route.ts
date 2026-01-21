import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase";

export async function POST(req: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const name = formData.get("name") as string;
    const photos = formData.getAll("photos") as File[];

    if (photos.length < 10) {
      return NextResponse.json(
        { error: "Minimum 10 photos required" },
        { status: 400 }
      );
    }

    const supabase = createServerSupabase();

    // Get user from Clerk ID
    const { data: user } = await supabase
      .from("users")
      .select("id")
      .eq("clerk_id", userId)
      .single();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Create twin record
    const { data: twin, error: twinError } = await supabase
      .from("twins")
      .insert({
        user_id: user.id,
        name: name || "My Twin",
        status: "pending",
      })
      .select()
      .single();

    if (twinError) {
      throw twinError;
    }

    // Upload photos to Supabase Storage
    const uploadedUrls: string[] = [];

    for (let i = 0; i < photos.length; i++) {
      const photo = photos[i];
      const fileExt = photo.name.split(".").pop();
      const fileName = `${twin.id}/${i}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("twin-photos")
        .upload(fileName, photo);

      if (uploadError) {
        console.error(`Failed to upload photo ${i}:`, uploadError);
        continue;
      }

      const { data: urlData } = supabase.storage
        .from("twin-photos")
        .getPublicUrl(fileName);

      uploadedUrls.push(urlData.publicUrl);
    }

    // Save photo URLs to database
    const photoRecords = uploadedUrls.map((url) => ({
      twin_id: twin.id,
      image_url: url,
    }));

    await supabase.from("twin_images").insert(photoRecords);

    return NextResponse.json({
      twinId: twin.id,
      photosUploaded: uploadedUrls.length,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload photos" },
      { status: 500 }
    );
  }
}
