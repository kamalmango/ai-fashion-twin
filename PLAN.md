# AI Fashion Twin - Product Requirements Document

## Executive Summary

**Product Name:** AI Fashion Twin

**One-Liner:** Create your AI digital twin and generate unlimited professional fashion photoshoots without ever stepping into a studio.

**Target Market:** B2C — Aspiring and professional models who need affordable, diverse portfolio content

**Market Opportunity:**
- AI-generated fashion photography market: **$2.01B in 2025** → **$6.12B by 2029** (32.5% CAGR)
- Virtual try-on market: **$15.18B in 2025** → **$48.10B by 2030** (25.95% CAGR)

---

## Problem Statement

### The Pain Points

| Pain Point | Evidence |
|------------|----------|
| **High costs** | Professional portfolio shoots cost **$500-$1,000+** per session |
| **Limited variety** | One shoot = one look. Models need multiple styles to stand out |
| **Time-consuming** | Booking, traveling, shooting, editing — weeks for a handful of images |
| **Competition** | Thousands of aspiring models compete — diverse portfolios are essential |

### The Core Insight

> "Models don't need more photoshoots. They need more *photos*."

**Gap in market:** No B2C product lets models create professional portfolio shots using their OWN likeness at scale.

---

## Target Users

### Primary Persona: "Aspiring Amy"
- **Age:** 18-28
- **Situation:** Wants to start modeling but can't afford professional shoots
- **Budget:** < $50/month for portfolio tools
- **Goals:** Build diverse portfolio, get agency attention, book gigs

### Secondary Persona: "Professional Priya"
- **Age:** 22-35
- **Situation:** Signed model who wants to expand portfolio variety
- **Goals:** Show clients she can do different looks without expensive shoots

---

## Product Vision

### The Experience

```
1. UPLOAD       → 10-20 photos of yourself
2. TRAIN        → AI creates your personal "digital twin"
3. BROWSE       → Explore outfit catalog OR upload your own clothes
4. GENERATE     → Select pose, scene, lighting, outfit → AI generates image
5. REFINE       → Adjust, regenerate, perfect
6. EXPORT       → Download high-res images for portfolio
```

---

## Features

### Feature 1: Digital Twin Creation (MVP Priority)
**Description:** Upload photos → AI creates your photorealistic digital twin

**User Stories:**
- As an aspiring model, I want to upload my photos and create a digital version of myself, so that I can generate professional shots without hiring a photographer
- As a user, I want the AI to accurately capture my face, skin tone, and body type, so that generated images actually look like me

**Acceptance Criteria:**
- [ ] Upload 10-20 images (enforced minimum)
- [ ] Progress indicator during twin training
- [ ] Preview of twin before finalizing
- [ ] Training completes in < 10 minutes

---

### Feature 2: Virtual Try-On / Outfit Selection
**Description:** Browse outfit catalog or upload custom clothes → Apply to your twin

**User Stories:**
- As a model, I want to browse a catalog of outfits by style, so that I can create diverse portfolio looks
- As a user, I want to upload photos of specific clothes I own, so that I can see myself wearing them

**Acceptance Criteria:**
- [ ] Outfit catalog with 50+ items at launch
- [ ] Filter by style, color, formality
- [ ] Upload custom garment photos

---

### Feature 3: Photoshoot Generation
**Description:** Select pose, scene, lighting → Generate final image

**User Stories:**
- As a model, I want to choose from professional photography poses, so that my generated images look like real editorial shots
- As a user, I want to select different backgrounds (studio, urban, nature), so that I can show versatility

**Acceptance Criteria:**
- [ ] 20+ pose templates at launch
- [ ] 10+ scene/background options
- [ ] 5+ lighting presets
- [ ] Generate image in < 30 seconds

---

### Feature 4: Gallery & Export
**Description:** View all generated shots → Download high-res for portfolio

**User Stories:**
- As a model, I want to save all my generated images in one place
- As a user, I want to download images in high resolution (2K+)

**Acceptance Criteria:**
- [ ] Gallery view with thumbnails
- [ ] Download in 2K and 4K resolution
- [ ] Organize into collections/albums

---

### Feature 5: User Accounts & Authentication
**Description:** Sign up, log in, manage subscription

**User Stories:**
- As a new user, I want to sign up with email or Google
- As a returning user, I want my twin and images saved to my account

**Acceptance Criteria:**
- [ ] Email/password signup
- [ ] Google OAuth
- [ ] Credit/usage tracking

---

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS + shadcn/ui
- **Auth**: Clerk
- **Database**: Supabase (PostgreSQL)
- **AI/ML**: Replicate (SDXL LoRA for twin training)
- **Image Storage**: Cloudinary or Supabase Storage
- **Deployment**: Vercel

---

## MVP Scope

### In Scope
- User authentication (Clerk)
- Single twin creation flow
- 10 preset outfits
- 5 preset poses/scenes
- Basic image generation
- Gallery with download
- Simple credit system

### Out of Scope (Future)
- Custom garment upload
- Video generation
- Social sharing
- Mobile app

---

## Business Model

| Tier | Price | Credits/mo |
|------|-------|------------|
| **Free Trial** | $0 | 5 images |
| **Starter** | $19/mo | 50 images |
| **Pro** | $49/mo | 200 images |
| **Unlimited** | $99/mo | Unlimited |

---

## Success Metrics

**North Star:** Monthly Active Creators (users generating 5+ images/month)

| Metric | Target (Month 3) |
|--------|------------------|
| Signups | 5,000 |
| Trial → Paid conversion | 8% |
| Monthly churn | < 10% |

---

## Current Sprint

- [ ] Feature 1: Digital Twin Creation
- [ ] Feature 2: Virtual Try-On
- [ ] Feature 3: Photoshoot Generation
- [ ] Feature 4: Gallery & Export
- [ ] Feature 5: User Accounts

---

*Created at Claude Code Masterclass Barcelona 2026*
