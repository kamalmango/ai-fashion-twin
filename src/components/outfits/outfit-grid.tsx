"use client";

import { useState, useEffect } from "react";
import { Outfit } from "@/types/database";

interface OutfitGridProps {
  onSelect?: (outfit: Outfit) => void;
  selectedId?: string;
}

const CATEGORIES = [
  { value: "", label: "All" },
  { value: "streetwear", label: "Streetwear" },
  { value: "formal", label: "Formal" },
  { value: "casual", label: "Casual" },
  { value: "athletic", label: "Athletic" },
  { value: "editorial", label: "Editorial" },
];

export function OutfitGrid({ onSelect, selectedId }: OutfitGridProps) {
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");

  useEffect(() => {
    fetchOutfits();
  }, [category]);

  const fetchOutfits = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category) params.set("category", category);

    const res = await fetch(`/api/outfits?${params}`);
    const data = await res.json();
    setOutfits(data.outfits || []);
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setCategory(cat.value)}
            className={`
              px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap
              transition-colors
              ${
                category === cat.value
                  ? "bg-lime-400 text-black"
                  : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
              }
            `}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {[...Array(10)].map((_, i) => (
            <div
              key={i}
              className="aspect-[3/4] bg-zinc-800 rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : outfits.length === 0 ? (
        <div className="text-center py-12 text-zinc-500">
          No outfits found in this category
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {outfits.map((outfit) => (
            <button
              key={outfit.id}
              onClick={() => onSelect?.(outfit)}
              className={`
                group relative aspect-[3/4] rounded-xl overflow-hidden
                border-2 transition-all
                ${
                  selectedId === outfit.id
                    ? "border-lime-400 ring-2 ring-lime-400/50"
                    : "border-transparent hover:border-zinc-600"
                }
              `}
            >
              {/* Placeholder image - in production, use outfit.image_url */}
              <div className="absolute inset-0 bg-gradient-to-br from-zinc-700 to-zinc-900">
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-4xl">👔</span>
                </div>
              </div>

              {/* Overlay */}
              <div
                className={`
                absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent
                opacity-0 group-hover:opacity-100 transition-opacity
                ${selectedId === outfit.id ? "opacity-100" : ""}
              `}
              />

              {/* Info */}
              <div
                className={`
                absolute bottom-0 left-0 right-0 p-3
                transform translate-y-full group-hover:translate-y-0 transition-transform
                ${selectedId === outfit.id ? "translate-y-0" : ""}
              `}
              >
                <p className="text-sm font-medium text-white truncate">
                  {outfit.name}
                </p>
                <p className="text-xs text-zinc-400 capitalize">{outfit.category}</p>
              </div>

              {/* Selected indicator */}
              {selectedId === outfit.id && (
                <div className="absolute top-2 right-2 w-6 h-6 bg-lime-400 rounded-full flex items-center justify-center">
                  <svg
                    className="w-4 h-4 text-black"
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
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
