"use client";

import { useRef, useState } from "react";
import { Upload, X, ImagePlus, AlertCircle } from "lucide-react";

export default function ImgbbUploader({
    images = [],
    onChange,
    maxFiles = 5,
    label = "Upload Pizza Images",
}) {
    const inputRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");

    async function handleFilesChange(e) {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;

        setError("");
        const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
        if (!apiKey) {
            setError("NEXT_PUBLIC_IMGBB_API_KEY is missing in .env.local");
            return;
        }

        const availableSlots = Math.max(0, maxFiles - images.length);
        if (availableSlots <= 0) {
            setError(`Maximum ${maxFiles} images allowed.`);
            return;
        }

        const selected = files.slice(0, availableSlots);
        setUploading(true);

        try {
            const uploadedUrls = [];

            for (const file of selected) {
                if (!file.type.startsWith("image/")) {
                    throw new Error(`"${file.name}" is not a valid image file.`);
                }
                if (file.size > 5 * 1024 * 1024) {
                    throw new Error(`"${file.name}" exceeds 5MB limit.`);
                }

                const formData = new FormData();
                formData.append("image", file);

                const res = await fetch(
                    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
                    {
                        method: "POST",
                        body: formData,
                    }
                );

                const data = await res.json();
                const url = data?.data?.display_url || data?.data?.url || "";

                if (!res.ok || !data?.success || !url) {
                    throw new Error(
                        data?.error?.message || `Failed to upload "${file.name}" to ImgBB.`
                    );
                }

                uploadedUrls.push(url);
            }

            onChange?.([...images, ...uploadedUrls]);
        } catch (err) {
            setError(err.message || "ImgBB upload failed.");
        } finally {
            setUploading(false);
            if (inputRef.current) {
                inputRef.current.value = "";
            }
        }
    }

    function removeImage(index) {
        onChange?.(images.filter((_, idx) => idx !== index));
    }

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-sm font-medium text-stone-700">
                    <ImagePlus className="h-4 w-4 text-orange-600" />
                    <span>{label}</span>
                </label>
                <span className="text-xs text-stone-500">
                    {images.length} / {maxFiles} uploaded
                </span>
            </div>

            <div
                onClick={() => !uploading && inputRef.current?.click()}
                className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-orange-200 bg-orange-50/40 px-4 py-6 text-center transition hover:border-orange-400 hover:bg-orange-50"
            >
                <Upload className="h-6 w-6 text-orange-600" />
                <p className="mt-2 text-sm font-semibold text-stone-800">
                    {uploading
                        ? "Uploading image to ImgBB..."
                        : "Click to select image(s) from your computer"}
                </p>
                <p className="mt-0.5 text-xs text-stone-500">
                    JPG, PNG, WEBP up to 5MB each
                </p>
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFilesChange}
                    className="hidden"
                />
            </div>

            {error && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {images.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {images.map((url, idx) => (
                        <div
                            key={`${idx}-${url}`}
                            className="group relative h-24 overflow-hidden rounded-xl border border-stone-200 bg-stone-100"
                        >
                            <img
                                src={url}
                                alt={`Uploaded ${idx + 1}`}
                                className="h-full w-full object-cover"
                            />
                            <button
                                type="button"
                                onClick={() => removeImage(idx)}
                                aria-label="Remove image"
                                className="absolute top-1.5 right-1.5 rounded-full bg-stone-900/80 p-1 text-white transition hover:bg-red-600"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}