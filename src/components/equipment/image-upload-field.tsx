"use client";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ImagePlus, Loader2, RefreshCw, Trash2, TriangleAlert } from "lucide-react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { inputCls } from "@/components/dashboard/shared";
import { cn } from "cn";

const MAX_BYTES = 8 * 1024 * 1024;

function fmtSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Equipment image picker: drag-and-drop or browse upload (via the server to
 * ImageBB) with instant local preview, plus a paste-a-URL alternative.
 * `value` is always the final hosted image URL ("" when empty).
 */
export default function ImageUploadField({
  value,
  onChange,
  onUploadingChange,
}: {
  value: string;
  onChange: (url: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string>("");
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number } | null>(null);
  const [preview, setPreview] = useState("");
  const [urlBroken, setUrlBroken] = useState(false);

  // Show the hosted image when the field already has a value (e.g. pasted URL).
  const shownPreview = preview || value;

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  function setUploadingBoth(v: boolean) {
    setUploading(v);
    onUploadingChange?.(v);
  }

  function clearPreview() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = "";
    }
    setPreview("");
    setFileInfo(null);
  }

  async function handleFile(file: File | null | undefined) {
    if (!file) return;
    setError("");
    if (!file.type.startsWith("image/")) {
      setError("That file isn’t an image — please choose a PNG, JPG, WebP or GIF.");
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(`“${file.name}” is ${fmtSize(file.size)} — images must be 8 MB or smaller.`);
      toast.error("Image must be under 8 MB");
      return;
    }
    clearPreview();
    const objectUrl = URL.createObjectURL(file);
    objectUrlRef.current = objectUrl;
    setPreview(objectUrl);
    setFileInfo({ name: file.name, size: file.size });
    setUploadingBoth(true);
    try {
      const base64 = await new Promise<string>((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(String(r.result));
        r.onerror = rej;
        r.readAsDataURL(file);
      });
      const data = await apiFetch<{ url: string }>("/uploads/image", {
        method: "POST",
        body: JSON.stringify({ imageBase64: base64, name: file.name }),
      });
      onChange(data.url);
      setPreview(data.url);
      toast.success("Image uploaded");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed — paste an image URL instead";
      setError(msg);
      toast.error(msg);
    } finally {
      setUploadingBoth(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function removeImage() {
    clearPreview();
    setError("");
    setUrlBroken(false);
    onChange("");
    if (inputRef.current) inputRef.current.value = "";
  }

  function openPicker() {
    if (!uploading) inputRef.current?.click();
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
        aria-label="Upload equipment image"
      />

      {shownPreview && !urlBroken ? (
        <div className="relative overflow-hidden rounded-2xl border border-border shadow-soft dark:border-white/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={shownPreview}
            alt="Equipment preview"
            className="h-56 w-full object-cover sm:h-64"
            onError={() => setUrlBroken(true)}
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/80 to-transparent px-4 pt-10 pb-3 text-white">
            <p className="truncate text-sm font-semibold">
              {fileInfo ? `${fileInfo.name} · ${fmtSize(fileInfo.size)}` : "Image from URL"}
            </p>
          </div>
          {!uploading && value && preview === value && (
            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold tracking-wide text-white uppercase">
              <CheckCircle2 className="size-3.5" /> Uploaded
            </span>
          )}
          {uploading && (
            <div className="absolute inset-0 grid place-items-center bg-night/60 text-white">
              <div className="text-center">
                <Loader2 className="mx-auto size-8 animate-spin text-brand" />
                <p className="mt-2 text-sm font-semibold">Uploading your image…</p>
                <div className="mx-auto mt-3 h-1.5 w-44 overflow-hidden rounded-full bg-white/25">
                  <div className="h-full w-2/3 animate-pulse rounded-full bg-brand" />
                </div>
              </div>
            </div>
          )}
          {!uploading && (
            <div className="absolute top-3 right-3 flex gap-2 print:hidden">
              <button
                type="button"
                onClick={openPicker}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3.5 py-1.5 text-xs font-bold text-forest shadow-sm transition-colors hover:bg-white"
              >
                <RefreshCw className="size-3.5" /> Replace
              </button>
              <button
                type="button"
                onClick={removeImage}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-red-500"
              >
                <Trash2 className="size-3.5" /> Remove
              </button>
            </div>
          )}
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload equipment image — drag and drop, or press Enter to browse"
          onClick={openPicker}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openPicker();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFile(e.dataTransfer.files?.[0]);
          }}
          className={cn(
            "group cursor-pointer rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all outline-none",
            dragging
              ? "scale-[1.01] border-brand bg-brand/10"
              : "border-border bg-mist/50 hover:border-brand/60 hover:bg-brand/5 focus-visible:ring-2 focus-visible:ring-brand/50 dark:border-white/15 dark:bg-muted/20",
          )}
        >
          <span
            className={cn(
              "mx-auto grid size-14 place-items-center rounded-2xl transition-colors",
              dragging ? "bg-brand text-forest" : "bg-brand/15 text-forest group-hover:bg-brand/25 dark:text-brand",
            )}
          >
            <ImagePlus className="size-7" />
          </span>
          <p className="mt-4 font-display text-base font-bold text-forest dark:text-white">
            {dragging ? "Drop your image here" : "Drag & drop your equipment image here"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            or{" "}
            <span className="font-bold text-forest underline decoration-brand decoration-2 underline-offset-4 dark:text-brand">
              browse files
            </span>{" "}
            from your device
          </p>
          <p className="mt-2 text-xs text-muted-foreground">PNG, JPG, WebP or GIF · up to 8 MB</p>
        </div>
      )}

      {urlBroken && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400" role="alert">
          <TriangleAlert className="size-3.5 shrink-0" /> This image URL couldn’t be loaded — check the link or upload a file instead.
        </p>
      )}
      {error && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400" role="alert">
          <TriangleAlert className="size-3.5 shrink-0" /> {error}
        </p>
      )}

      <div className="mt-4 flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-border dark:bg-white/10" />
        <span className="text-[11px] font-bold tracking-widest text-muted-foreground uppercase">or paste image URL</span>
        <span className="h-px flex-1 bg-border dark:bg-white/10" />
      </div>
      <input
        value={value}
        onChange={(e) => {
          setUrlBroken(false);
          clearPreview();
          onChange(e.target.value.trim());
        }}
        placeholder="https://… (direct image link)"
        className={cn(inputCls, "mt-3")}
        aria-label="Equipment image URL"
      />
    </div>
  );
}
