import { Webhook } from "svix";
import { headers } from "next/headers";
import { WebhookEvent } from "@clerk/nextjs/server";
import { createServerSupabase } from "@/lib/supabase";

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    throw new Error("Please add CLERK_WEBHOOK_SECRET to .env");
  }

  // Get the headers
  const headerPayload = await headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response("Missing svix headers", { status: 400 });
  }

  // Get the body
  const payload = await req.json();
  const body = JSON.stringify(payload);

  // Verify the webhook
  const wh = new Webhook(WEBHOOK_SECRET);
  let evt: WebhookEvent;

  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error("Webhook verification failed:", err);
    return new Response("Webhook verification failed", { status: 400 });
  }

  const supabase = createServerSupabase();

  // Handle the webhook event
  switch (evt.type) {
    case "user.created": {
      const { id, email_addresses, first_name, last_name, image_url } = evt.data;
      const email = email_addresses[0]?.email_address;

      await supabase.from("users").insert({
        clerk_id: id,
        email,
        first_name,
        last_name,
        avatar_url: image_url,
        credits: 5, // Free trial credits
        tier: "free",
      });

      console.log(`User created: ${id}`);
      break;
    }

    case "user.updated": {
      const { id, email_addresses, first_name, last_name, image_url } = evt.data;
      const email = email_addresses[0]?.email_address;

      await supabase
        .from("users")
        .update({
          email,
          first_name,
          last_name,
          avatar_url: image_url,
        })
        .eq("clerk_id", id);

      console.log(`User updated: ${id}`);
      break;
    }

    case "user.deleted": {
      const { id } = evt.data;

      await supabase.from("users").delete().eq("clerk_id", id);

      console.log(`User deleted: ${id}`);
      break;
    }
  }

  return new Response("Webhook processed", { status: 200 });
}
