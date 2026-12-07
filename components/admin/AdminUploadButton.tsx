"use client";

import React, { useRef, useState } from "react";
import { Upload } from "lucide-react";

interface AdminUploadButtonProps {
  schoolId: string;
  folder: "images" | "documents" | "logos" | "videos";
  accept?: string;
  label?: string;
  multiple?: boolean;
  getToken: () => Promise<string>;
  onUploaded: (url: string) => void;
  onError?: (message: string) => void;
}

export function AdminUploadButton({
  schoolId,
  folder,
  accept = "image/jpeg,image/png,image/webp,image/avif",
  label = "Upload",
  multiple = false,
  getToken,
  onUploaded,
  onError,
}: AdminUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    setUploading(true);
    try {
      const token = await getToken();

      for (const file of files) {
        // 1. Request a signed direct-to-Storage upload URL (bypasses Next.js / Vercel body size limits)
        const prepRes = await fetch(`/api/admin/schools/${schoolId}/upload`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: "prepare",
            folder,
            fileName: file.name,
            contentType: file.type,
            sizeBytes: file.size,
          }),
        });
        const prepData = (await prepRes.json().catch(() => ({}))) as {
          uploadUrl?: string;
          storagePath?: string;
          error?: string;
        };
        if (!prepRes.ok || !prepData.uploadUrl || !prepData.storagePath) {
          throw new Error(prepData.error || "Failed to prepare upload");
        }

        // 2. Upload file bytes directly to Firebase Storage
        const putRes = await fetch(prepData.uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        });
        if (!putRes.ok) {
          throw new Error(`Storage upload failed (${putRes.status})`);
        }

        // 3. Make file public and get final URL
        const finRes = await fetch(`/api/admin/schools/${schoolId}/upload`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: "finalize",
            storagePath: prepData.storagePath,
          }),
        });
        const finData = (await finRes.json().catch(() => ({}))) as {
          url?: string;
          error?: string;
        };
        if (!finRes.ok || !finData.url) {
          throw new Error(finData.error || "Failed to finalize upload");
        }

        onUploaded(finData.url);
      }
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={handleFileChange}
        disabled={uploading}
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg disabled:opacity-50 cursor-pointer shrink-0 transition-colors"
      >
        <Upload className="w-3.5 h-3.5" />
        {uploading ? "Uploading..." : label}
      </button>
    </>
  );
}
