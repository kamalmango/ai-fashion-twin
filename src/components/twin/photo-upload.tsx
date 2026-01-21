"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";

interface PhotoUploadProps {
  onPhotosChange: (photos: File[]) => void;
  maxPhotos?: number;
  minPhotos?: number;
}

export function PhotoUpload({
  onPhotosChange,
  maxPhotos = 20,
  minPhotos = 10,
}: PhotoUploadProps) {
  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const newPhotos = [...photos, ...acceptedFiles].slice(0, maxPhotos);
      setPhotos(newPhotos);
      onPhotosChange(newPhotos);

      // Create previews
      const newPreviews = newPhotos.map((file) => URL.createObjectURL(file));
      setPreviews(newPreviews);
    },
    [photos, maxPhotos, onPhotosChange]
  );

  const removePhoto = (index: number) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    setPhotos(newPhotos);
    onPhotosChange(newPhotos);

    // Revoke old URL and update previews
    URL.revokeObjectURL(previews[index]);
    const newPreviews = previews.filter((_, i) => i !== index);
    setPreviews(newPreviews);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".webp"],
    },
    maxFiles: maxPhotos - photos.length,
    disabled: photos.length >= maxPhotos,
  });

  const progress = (photos.length / minPhotos) * 100;
  const isReady = photos.length >= minPhotos;

  return (
    <div className="space-y-6">
      {/* Progress indicator */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-zinc-400">
            {photos.length} of {minPhotos} minimum photos
          </span>
          <span className={isReady ? "text-lime-400" : "text-zinc-500"}>
            {isReady ? "Ready to train!" : `Need ${minPhotos - photos.length} more`}
          </span>
        </div>
        <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              isReady ? "bg-lime-400" : "bg-zinc-600"
            }`}
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      </div>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer
          transition-colors duration-200
          ${
            isDragActive
              ? "border-lime-400 bg-lime-400/5"
              : photos.length >= maxPhotos
              ? "border-zinc-700 bg-zinc-900/50 cursor-not-allowed"
              : "border-zinc-700 hover:border-zinc-600 bg-zinc-900/50"
          }
        `}
      >
        <input {...getInputProps()} />
        <div className="space-y-4">
          <div className="w-16 h-16 mx-auto bg-zinc-800 rounded-2xl flex items-center justify-center">
            <svg
              className="w-8 h-8 text-zinc-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          {isDragActive ? (
            <p className="text-lime-400">Drop your photos here...</p>
          ) : photos.length >= maxPhotos ? (
            <p className="text-zinc-500">Maximum photos reached</p>
          ) : (
            <>
              <p className="text-zinc-300">
                Drag & drop photos here, or click to select
              </p>
              <p className="text-zinc-500 text-sm">
                JPG, PNG or WebP • Max {maxPhotos} photos
              </p>
            </>
          )}
        </div>
      </div>

      {/* Photo grid */}
      {previews.length > 0 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3">
          {previews.map((preview, index) => (
            <div key={index} className="relative group aspect-square">
              <img
                src={preview}
                alt={`Upload ${index + 1}`}
                className="w-full h-full object-cover rounded-lg"
              />
              <button
                onClick={() => removePhoto(index)}
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full
                         flex items-center justify-center opacity-0 group-hover:opacity-100
                         transition-opacity"
              >
                <svg
                  className="w-4 h-4 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Tips */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <h4 className="font-medium text-sm mb-2">Tips for best results:</h4>
        <ul className="text-zinc-400 text-sm space-y-1">
          <li>• Use clear, well-lit photos of your face</li>
          <li>• Include different angles (front, side, 3/4 view)</li>
          <li>• Vary your expressions slightly</li>
          <li>• Avoid heavy filters or makeup changes</li>
          <li>• Include some full-body shots if possible</li>
        </ul>
      </div>
    </div>
  );
}
