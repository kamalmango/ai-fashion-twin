-- AI Fashion Twin Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (synced from Clerk via webhook)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clerk_id TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  first_name TEXT,
  last_name TEXT,
  avatar_url TEXT,
  credits INTEGER DEFAULT 5,
  tier TEXT DEFAULT 'free' CHECK (tier IN ('free', 'starter', 'pro', 'unlimited')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Twins table (AI digital twins)
CREATE TABLE twins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name TEXT DEFAULT 'My Twin',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'training', 'ready', 'failed')),
  replicate_model_id TEXT,
  replicate_version_id TEXT,
  preview_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Twin images (uploaded photos for training)
CREATE TABLE twin_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  twin_id UUID REFERENCES twins(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Outfits catalog (preset outfits)
CREATE TABLE outfits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  category TEXT CHECK (category IN ('streetwear', 'formal', 'casual', 'athletic', 'editorial')),
  style TEXT,
  color TEXT,
  image_url TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Poses catalog
CREATE TABLE poses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  category TEXT CHECK (category IN ('standing', 'sitting', 'walking', 'editorial')),
  preview_url TEXT,
  prompt_modifier TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Scenes/backgrounds catalog
CREATE TABLE scenes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  category TEXT CHECK (category IN ('studio', 'urban', 'nature', 'interior')),
  preview_url TEXT,
  prompt_modifier TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Generations (generated images)
CREATE TABLE generations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  twin_id UUID REFERENCES twins(id) ON DELETE SET NULL,
  outfit_id UUID REFERENCES outfits(id) ON DELETE SET NULL,
  pose_id UUID REFERENCES poses(id) ON DELETE SET NULL,
  scene_id UUID REFERENCES scenes(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'generating', 'completed', 'failed')),
  result_url TEXT,
  replicate_prediction_id TEXT,
  credits_used INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Collections (user-created albums)
CREATE TABLE collections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Collection images (junction table)
CREATE TABLE collection_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  collection_id UUID REFERENCES collections(id) ON DELETE CASCADE,
  generation_id UUID REFERENCES generations(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(collection_id, generation_id)
);

-- Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE twins ENABLE ROW LEVEL SECURITY;
ALTER TABLE twin_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_images ENABLE ROW LEVEL SECURITY;

-- Users can only see their own data
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (clerk_id = current_setting('request.jwt.claims')::json->>'sub');

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (clerk_id = current_setting('request.jwt.claims')::json->>'sub');

-- Twins policies
CREATE POLICY "Users can view own twins" ON twins
  FOR SELECT USING (user_id IN (SELECT id FROM users WHERE clerk_id = current_setting('request.jwt.claims')::json->>'sub'));

CREATE POLICY "Users can create twins" ON twins
  FOR INSERT WITH CHECK (user_id IN (SELECT id FROM users WHERE clerk_id = current_setting('request.jwt.claims')::json->>'sub'));

CREATE POLICY "Users can update own twins" ON twins
  FOR UPDATE USING (user_id IN (SELECT id FROM users WHERE clerk_id = current_setting('request.jwt.claims')::json->>'sub'));

CREATE POLICY "Users can delete own twins" ON twins
  FOR DELETE USING (user_id IN (SELECT id FROM users WHERE clerk_id = current_setting('request.jwt.claims')::json->>'sub'));

-- Generations policies
CREATE POLICY "Users can view own generations" ON generations
  FOR SELECT USING (user_id IN (SELECT id FROM users WHERE clerk_id = current_setting('request.jwt.claims')::json->>'sub'));

CREATE POLICY "Users can create generations" ON generations
  FOR INSERT WITH CHECK (user_id IN (SELECT id FROM users WHERE clerk_id = current_setting('request.jwt.claims')::json->>'sub'));

-- Outfits, poses, scenes are public read
ALTER TABLE outfits ENABLE ROW LEVEL SECURITY;
ALTER TABLE poses ENABLE ROW LEVEL SECURITY;
ALTER TABLE scenes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view outfits" ON outfits FOR SELECT USING (is_active = true);
CREATE POLICY "Anyone can view poses" ON poses FOR SELECT USING (is_active = true);
CREATE POLICY "Anyone can view scenes" ON scenes FOR SELECT USING (is_active = true);

-- Indexes for performance
CREATE INDEX idx_users_clerk_id ON users(clerk_id);
CREATE INDEX idx_twins_user_id ON twins(user_id);
CREATE INDEX idx_twins_status ON twins(status);
CREATE INDEX idx_generations_user_id ON generations(user_id);
CREATE INDEX idx_generations_status ON generations(status);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_twins_updated_at BEFORE UPDATE ON twins
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Seed data: Sample outfits
INSERT INTO outfits (name, category, style, color, image_url) VALUES
  ('Classic White Tee', 'casual', 'minimal', 'white', '/outfits/white-tee.jpg'),
  ('Black Leather Jacket', 'streetwear', 'edgy', 'black', '/outfits/leather-jacket.jpg'),
  ('Navy Blazer', 'formal', 'professional', 'navy', '/outfits/navy-blazer.jpg'),
  ('Floral Summer Dress', 'casual', 'feminine', 'multicolor', '/outfits/floral-dress.jpg'),
  ('Oversized Hoodie', 'streetwear', 'relaxed', 'gray', '/outfits/hoodie.jpg'),
  ('Silk Blouse', 'formal', 'elegant', 'cream', '/outfits/silk-blouse.jpg'),
  ('Denim Jacket', 'casual', 'classic', 'blue', '/outfits/denim-jacket.jpg'),
  ('Athletic Set', 'athletic', 'sporty', 'black', '/outfits/athletic-set.jpg'),
  ('Evening Gown', 'editorial', 'glamorous', 'red', '/outfits/evening-gown.jpg'),
  ('Trench Coat', 'formal', 'sophisticated', 'beige', '/outfits/trench-coat.jpg');

-- Seed data: Sample poses
INSERT INTO poses (name, category, preview_url, prompt_modifier) VALUES
  ('Confident Stand', 'standing', '/poses/confident-stand.jpg', 'standing confidently, hands on hips'),
  ('Casual Lean', 'standing', '/poses/casual-lean.jpg', 'leaning casually against wall'),
  ('Walking Forward', 'walking', '/poses/walking.jpg', 'walking towards camera'),
  ('Seated Elegant', 'sitting', '/poses/seated.jpg', 'sitting elegantly on chair'),
  ('Editorial Pose', 'editorial', '/poses/editorial.jpg', 'high fashion editorial pose');

-- Seed data: Sample scenes
INSERT INTO scenes (name, category, preview_url, prompt_modifier) VALUES
  ('White Studio', 'studio', '/scenes/white-studio.jpg', 'clean white studio background, soft lighting'),
  ('Urban Street', 'urban', '/scenes/urban.jpg', 'city street background, natural daylight'),
  ('Beach Sunset', 'nature', '/scenes/beach.jpg', 'beach at golden hour, warm sunset light'),
  ('Modern Loft', 'interior', '/scenes/loft.jpg', 'modern loft interior, natural window light'),
  ('Concrete Wall', 'studio', '/scenes/concrete.jpg', 'textured concrete wall, dramatic lighting');
