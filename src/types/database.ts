// Database types for AI Fashion Twin

export interface User {
  id: string;
  clerk_id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  credits: number;
  tier: "free" | "starter" | "pro" | "unlimited";
  created_at: string;
  updated_at: string;
}

export interface Twin {
  id: string;
  user_id: string;
  name: string;
  status: "pending" | "training" | "ready" | "failed";
  replicate_model_id: string | null;
  replicate_version_id: string | null;
  preview_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface TwinImage {
  id: string;
  twin_id: string;
  image_url: string;
  created_at: string;
}

export interface Outfit {
  id: string;
  name: string;
  category: "streetwear" | "formal" | "casual" | "athletic" | "editorial";
  style: string;
  color: string;
  image_url: string;
  is_active: boolean;
  created_at: string;
}

export interface Pose {
  id: string;
  name: string;
  category: "standing" | "sitting" | "walking" | "editorial";
  preview_url: string;
  prompt_modifier: string;
  is_active: boolean;
  created_at: string;
}

export interface Scene {
  id: string;
  name: string;
  category: "studio" | "urban" | "nature" | "interior";
  preview_url: string;
  prompt_modifier: string;
  is_active: boolean;
  created_at: string;
}

export interface Generation {
  id: string;
  user_id: string;
  twin_id: string;
  outfit_id: string;
  pose_id: string;
  scene_id: string;
  status: "pending" | "generating" | "completed" | "failed";
  result_url: string | null;
  replicate_prediction_id: string | null;
  credits_used: number;
  created_at: string;
}

export interface Collection {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
}

export interface CollectionImage {
  id: string;
  collection_id: string;
  generation_id: string;
  created_at: string;
}
