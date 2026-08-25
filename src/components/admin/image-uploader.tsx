"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";

const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

interface Props {
  bucket: "product-images" | "brand-logos";
  value: string[];
  onChange: (urls: string[]) => void;
  multiple?: boolean;
  label: string;
}

export function ImageUploader({ bucket, value, onChange, multiple = false, label }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);

    const list = Array.from(files);
    for (const file of list) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError("Formato no permitido. Usá JPG, PNG, WEBP o AVIF.");
        return;
      }
      if (file.size > MAX_SIZE_BYTES) {
        setError("Cada imagen debe pesar menos de 5MB.");
        return;
      }
    }

    setUploading(true);
    const supabase = createClient();
    const uploadedUrls: string[] = [];

    for (const file of list) {
      const ext = file.name.split(".").pop();
      const path = `${crypto.randomUUID()}.${ext}`;

      const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file, {
        cacheControl: "3600",
        upsert: false,
      });

      if (uploadError) {
        setError(uploadError.message);
        setUploading(false);
        return;
      }

      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      uploadedUrls.push(data.publicUrl);
    }

    setUploading(false);
    onChange(multiple ? [...value, ...uploadedUrls] : uploadedUrls);
    if (inputRef.current) inputRef.current.value = "";
  }

  function removeAt(idx: number) {
    onChange(value.filter((_, i) => i !== idx));
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-ink-700">{label}</span>

      <div className="flex flex-wrap gap-3">
        {value.map((url, idx) => (
          <div key={url + idx} className="relative h-24 w-24 overflow-hidden rounded-control border border-ink-200 bg-ink-50">
            <Image src={url} alt="" fill sizes="96px" className="object-contain p-1.5" />
            <button
              type="button"
              onClick={() => removeAt(idx)}
              className="absolute right-1 top-1 rounded-full bg-ink-900/70 p-1 text-white hover:bg-red-600"
              aria-label="Quitar imagen"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}

        <button
          type="button"
          disabled={uploading || (!multiple && value.length >= 1)}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-control border-2 border-dashed border-ink-200 text-ink-400 transition-colors hover:border-brand-400 hover:text-brand-600",
            (uploading || (!multiple && value.length >= 1)) && "pointer-events-none opacity-50"
          )}
        >
          {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
          <span className="text-[11px] font-medium">{uploading ? "Subiendo..." : "Subir"}</span>
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_TYPES.join(",")}
        multiple={multiple}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <p className="text-xs text-ink-400">JPG, PNG, WEBP o AVIF · hasta 5MB por imagen.</p>
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
