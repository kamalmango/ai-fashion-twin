"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { OutfitGrid } from "@/components/outfits/outfit-grid";
import { Outfit, Pose, Scene, Twin } from "@/types/database";

type Step = "outfit" | "pose" | "scene" | "generating" | "complete";

export default function GeneratePage() {
  const [step, setStep] = useState<Step>("outfit");
  const [twins, setTwins] = useState<Twin[]>([]);
  const [poses, setPoses] = useState<Pose[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);

  const [selectedTwin, setSelectedTwin] = useState<Twin | null>(null);
  const [selectedOutfit, setSelectedOutfit] = useState<Outfit | null>(null);
  const [selectedPose, setSelectedPose] = useState<Pose | null>(null);
  const [selectedScene, setSelectedScene] = useState<Scene | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [twinsRes, posesRes, scenesRes] = await Promise.all([
      fetch("/api/twin"),
      fetch("/api/poses"),
      fetch("/api/scenes"),
    ]);

    const [twinsData, posesData, scenesData] = await Promise.all([
      twinsRes.json(),
      posesRes.json(),
      scenesRes.json(),
    ]);

    setTwins(twinsData.twins?.filter((t: Twin) => t.status === "ready") || []);
    setPoses(posesData.poses || []);
    setScenes(scenesData.scenes || []);

    // Auto-select first ready twin
    if (twinsData.twins?.length > 0) {
      const readyTwin = twinsData.twins.find((t: Twin) => t.status === "ready");
      if (readyTwin) setSelectedTwin(readyTwin);
    }
  };

  const handleGenerate = async () => {
    if (!selectedTwin || !selectedOutfit || !selectedPose || !selectedScene) {
      return;
    }

    setIsGenerating(true);
    setStep("generating");
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          twinId: selectedTwin.id,
          outfitId: selectedOutfit.id,
          poseId: selectedPose.id,
          sceneId: selectedScene.id,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Generation failed");
      }

      const { generationId } = await res.json();

      // Poll for completion
      const pollInterval = setInterval(async () => {
        const statusRes = await fetch(`/api/generate/${generationId}/status`);
        const { status, resultUrl } = await statusRes.json();

        if (status === "completed" && resultUrl) {
          clearInterval(pollInterval);
          setGeneratedImage(resultUrl);
          setStep("complete");
          setIsGenerating(false);
        } else if (status === "failed") {
          clearInterval(pollInterval);
          setError("Generation failed. Please try again.");
          setStep("outfit");
          setIsGenerating(false);
        }
      }, 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStep("outfit");
      setIsGenerating(false);
    }
  };

  const resetAndStartOver = () => {
    setSelectedOutfit(null);
    setSelectedPose(null);
    setSelectedScene(null);
    setGeneratedImage(null);
    setStep("outfit");
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="border-b border-zinc-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Dashboard
          </Link>

          {/* Step indicator */}
          <div className="flex items-center gap-2">
            {["outfit", "pose", "scene"].map((s, i) => (
              <div key={s} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                    ${step === s || (step === "generating" && i < 3) || step === "complete"
                      ? "bg-lime-400 text-black"
                      : "bg-zinc-800 text-zinc-500"
                    }`}
                >
                  {i + 1}
                </div>
                {i < 2 && (
                  <div className={`w-8 h-0.5 ${
                    (step === "pose" && i === 0) ||
                    (step === "scene" && i <= 1) ||
                    step === "generating" ||
                    step === "complete"
                      ? "bg-lime-400"
                      : "bg-zinc-800"
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* No twin warning */}
        {twins.length === 0 && step === "outfit" && (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto bg-zinc-800 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold mb-2">No Twin Created Yet</h2>
            <p className="text-zinc-400 mb-6">You need to create your digital twin first.</p>
            <Link
              href="/dashboard/twin/create"
              className="inline-flex px-6 py-3 bg-lime-400 text-black font-semibold rounded-xl hover:bg-lime-300 transition-colors"
            >
              Create Your Twin
            </Link>
          </div>
        )}

        {/* Step 1: Select Outfit */}
        {step === "outfit" && twins.length > 0 && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold mb-2">Choose an Outfit</h1>
              <p className="text-zinc-400">Select what you want to wear in your photoshoot</p>
            </div>

            <OutfitGrid
              onSelect={(outfit) => setSelectedOutfit(outfit)}
              selectedId={selectedOutfit?.id}
            />

            <div className="flex justify-end">
              <button
                onClick={() => setStep("pose")}
                disabled={!selectedOutfit}
                className={`px-8 py-3 rounded-xl font-semibold transition-colors ${
                  selectedOutfit
                    ? "bg-lime-400 text-black hover:bg-lime-300"
                    : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                }`}
              >
                Next: Choose Pose
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Select Pose */}
        {step === "pose" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold mb-2">Choose a Pose</h1>
              <p className="text-zinc-400">How do you want to pose in your photo?</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {poses.map((pose) => (
                <button
                  key={pose.id}
                  onClick={() => setSelectedPose(pose)}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    selectedPose?.id === pose.id
                      ? "border-lime-400 bg-lime-400/10"
                      : "border-zinc-800 hover:border-zinc-600"
                  }`}
                >
                  <div className="aspect-square bg-zinc-800 rounded-lg mb-3 flex items-center justify-center">
                    <span className="text-3xl">🧍</span>
                  </div>
                  <p className="text-sm font-medium">{pose.name}</p>
                  <p className="text-xs text-zinc-500 capitalize">{pose.category}</p>
                </button>
              ))}
            </div>

            <div className="flex justify-between">
              <button
                onClick={() => setStep("outfit")}
                className="px-6 py-3 text-zinc-400 hover:text-white transition-colors"
              >
                ← Back
              </button>
              <button
                onClick={() => setStep("scene")}
                disabled={!selectedPose}
                className={`px-8 py-3 rounded-xl font-semibold transition-colors ${
                  selectedPose
                    ? "bg-lime-400 text-black hover:bg-lime-300"
                    : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                }`}
              >
                Next: Choose Scene
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Select Scene */}
        {step === "scene" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold mb-2">Choose a Scene</h1>
              <p className="text-zinc-400">Select the background for your photoshoot</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {scenes.map((scene) => (
                <button
                  key={scene.id}
                  onClick={() => setSelectedScene(scene)}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    selectedScene?.id === scene.id
                      ? "border-lime-400 bg-lime-400/10"
                      : "border-zinc-800 hover:border-zinc-600"
                  }`}
                >
                  <div className="aspect-video bg-zinc-800 rounded-lg mb-3 flex items-center justify-center">
                    <span className="text-2xl">🏞️</span>
                  </div>
                  <p className="text-sm font-medium">{scene.name}</p>
                  <p className="text-xs text-zinc-500 capitalize">{scene.category}</p>
                </button>
              ))}
            </div>

            <div className="flex justify-between">
              <button
                onClick={() => setStep("pose")}
                className="px-6 py-3 text-zinc-400 hover:text-white transition-colors"
              >
                ← Back
              </button>
              <button
                onClick={handleGenerate}
                disabled={!selectedScene}
                className={`px-8 py-3 rounded-xl font-semibold transition-colors ${
                  selectedScene
                    ? "bg-lime-400 text-black hover:bg-lime-300"
                    : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                }`}
              >
                Generate Photo (1 credit)
              </button>
            </div>
          </div>
        )}

        {/* Generating */}
        {step === "generating" && (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6">
              <div className="w-full h-full border-4 border-lime-400 border-t-transparent rounded-full animate-spin" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Generating Your Photo</h1>
            <p className="text-zinc-400">This usually takes 15-30 seconds...</p>
          </div>
        )}

        {/* Complete */}
        {step === "complete" && generatedImage && (
          <div className="space-y-6">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-2">Your Photo is Ready!</h1>
              <p className="text-zinc-400">Looking great! Download or generate another.</p>
            </div>

            <div className="max-w-2xl mx-auto">
              <img
                src={generatedImage}
                alt="Generated photoshoot"
                className="w-full rounded-2xl"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href={generatedImage}
                download
                className="px-8 py-3 bg-lime-400 text-black font-semibold rounded-xl hover:bg-lime-300 transition-colors text-center"
              >
                Download Photo
              </a>
              <button
                onClick={resetAndStartOver}
                className="px-8 py-3 bg-zinc-800 text-white font-semibold rounded-xl hover:bg-zinc-700 transition-colors"
              >
                Generate Another
              </button>
              <Link
                href="/dashboard/gallery"
                className="px-8 py-3 border border-zinc-700 text-white font-semibold rounded-xl hover:bg-zinc-800 transition-colors text-center"
              >
                View Gallery
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
