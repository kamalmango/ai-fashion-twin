"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PhotoUpload } from "@/components/twin/photo-upload";

type Step = "upload" | "training" | "complete";

export default function CreateTwinPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("upload");
  const [photos, setPhotos] = useState<File[]>([]);
  const [twinName, setTwinName] = useState("My Twin");
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const canTrain = photos.length >= 10;

  const handleStartTraining = async () => {
    if (!canTrain) return;

    setIsLoading(true);
    setError(null);
    setStep("training");

    try {
      // Upload photos
      const formData = new FormData();
      formData.append("name", twinName);
      photos.forEach((photo) => {
        formData.append("photos", photo);
      });

      const uploadRes = await fetch("/api/twin/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        throw new Error("Failed to upload photos");
      }

      const { twinId } = await uploadRes.json();

      // Start training
      const trainRes = await fetch("/api/twin/train", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ twinId }),
      });

      if (!trainRes.ok) {
        throw new Error("Failed to start training");
      }

      // Poll for status
      const pollInterval = setInterval(async () => {
        const statusRes = await fetch(`/api/twin/${twinId}/status`);
        const { status, progress: p } = await statusRes.json();

        setProgress(p || 0);

        if (status === "ready") {
          clearInterval(pollInterval);
          setStep("complete");
          setIsLoading(false);
        } else if (status === "failed") {
          clearInterval(pollInterval);
          setError("Training failed. Please try again.");
          setStep("upload");
          setIsLoading(false);
        }
      }, 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStep("upload");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="border-b border-zinc-800 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Dashboard
          </Link>
          <div className="text-sm text-zinc-500">Step {step === "upload" ? "1" : step === "training" ? "2" : "3"} of 3</div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-12">
        {step === "upload" && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Create Your Digital Twin</h1>
              <p className="text-zinc-400">
                Upload 10-20 photos of yourself. The more variety, the better your
                twin will capture your likeness.
              </p>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Twin name input */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Twin Name
              </label>
              <input
                type="text"
                value={twinName}
                onChange={(e) => setTwinName(e.target.value)}
                placeholder="My Twin"
                className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-lg
                         text-white placeholder-zinc-500 focus:outline-none focus:border-lime-400"
              />
            </div>

            {/* Photo upload */}
            <PhotoUpload onPhotosChange={setPhotos} minPhotos={10} maxPhotos={20} />

            {/* Train button */}
            <button
              onClick={handleStartTraining}
              disabled={!canTrain || isLoading}
              className={`
                w-full py-4 rounded-xl font-semibold text-lg transition-all
                ${
                  canTrain
                    ? "bg-lime-400 text-black hover:bg-lime-300"
                    : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                }
              `}
            >
              {isLoading ? "Starting..." : "Train My Twin"}
            </button>
          </div>
        )}

        {step === "training" && (
          <div className="text-center space-y-8 py-12">
            <div className="w-24 h-24 mx-auto bg-lime-400/10 rounded-full flex items-center justify-center">
              <div className="w-16 h-16 border-4 border-lime-400 border-t-transparent rounded-full animate-spin" />
            </div>

            <div>
              <h1 className="text-3xl font-bold mb-2">Training Your Twin</h1>
              <p className="text-zinc-400">
                This usually takes 5-10 minutes. Feel free to leave this page —
                we'll notify you when it's ready.
              </p>
            </div>

            <div className="max-w-md mx-auto">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-zinc-400">Progress</span>
                <span className="text-lime-400">{progress}%</span>
              </div>
              <div className="h-3 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-lime-400 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="text-zinc-500 text-sm">
              Training with {photos.length} photos...
            </div>
          </div>
        )}

        {step === "complete" && (
          <div className="text-center space-y-8 py-12">
            <div className="w-24 h-24 mx-auto bg-lime-400 rounded-full flex items-center justify-center">
              <svg
                className="w-12 h-12 text-black"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            <div>
              <h1 className="text-3xl font-bold mb-2">Your Twin is Ready!</h1>
              <p className="text-zinc-400">
                "{twinName}" has been created. You can now generate unlimited
                professional photoshoots.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/dashboard/generate"
                className="px-8 py-4 bg-lime-400 text-black font-semibold rounded-xl hover:bg-lime-300 transition-colors"
              >
                Generate Photoshoot
              </Link>
              <Link
                href="/dashboard"
                className="px-8 py-4 bg-zinc-800 text-white font-semibold rounded-xl hover:bg-zinc-700 transition-colors"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
