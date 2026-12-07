"use client";

import React, { useState, useMemo } from "react";
import { ImageLightboxGrid } from "@/components/pages/ImageLightboxGrid";
import type { AlbumPhoto } from "@/lib/types/school";

interface PhotoGalleryClientProps {
  schoolName: string;
  photos: AlbumPhoto[];
}

function getAlbumImages(photo: AlbumPhoto): string[] {
  if (Array.isArray(photo.images) && photo.images.length > 0) {
    return photo.images.filter(Boolean);
  }
  return photo.imageUrl ? [photo.imageUrl] : [];
}

export function PhotoGalleryClient({ schoolName, photos }: PhotoGalleryClientProps) {
  const [activeYear, setActiveYear] = useState("All");

  const years = useMemo(() => {
    const unique = Array.from(new Set(photos.map((p) => p.year).filter(Boolean))).sort((a, b) =>
      b.localeCompare(a)
    );
    return ["All", ...unique];
  }, [photos]);

  const filteredPhotos =
    activeYear === "All" ? photos : photos.filter((photo) => photo.year === activeYear);

  return (
    <>
      <section className="relative pt-32 pb-10 md:pt-40 md:pb-10 bg-dark-surface text-white overflow-hidden flex flex-col items-center justify-center border-b border-white/10">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1511629091441-ee46146481b6?q=80&w=2000&auto=format&fit=crop"
            alt="Gallery background"
            className="w-full h-full object-cover opacity-40"
          />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-slate-800/50 border border-slate-700 backdrop-blur-md mb-8">
            <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
            <span className="text-sm font-medium tracking-wide text-slate-300 uppercase">
              Memories &amp; Moments
            </span>
          </div>

          <h1 className="py-2 text-4xl sm:text-6xl md:text-8xl font-extrabold tracking-tighter mb-4 bg-clip-text text-transparent bg-linear-to-b from-white to-slate-400">
            Photo Gallery
          </h1>

          <p className="text-lg md:text-2xl max-w-2xl mx-auto text-slate-300 font-medium tracking-tight">
            A visual journey through the vibrant life, events, and milestones at {schoolName}.
          </p>
        </div>
      </section>

      {years.length > 1 && (
        <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200 py-4 shadow-sm">
          <div className="max-w-7xl mx-auto px-6 flex items-center justify-center gap-2 md:gap-4 flex-wrap">
            {years.map((year) => (
              <button
                key={year}
                onClick={() => setActiveYear(year)}
                className={`px-6 py-2.5 rounded-full text-sm font-bold tracking-wide transition-all duration-300 cursor-pointer ${
                  activeYear === year
                    ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20 scale-105"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                }`}
              >
                {year}
              </button>
            ))}
          </div>
        </div>
      )}

      <section className="max-w-7xl mx-auto px-6 lg:px-8 py-10 space-y-10">
        {filteredPhotos.length > 0 ? (
          filteredPhotos.map((photo, idx) => {
            const albumImages = getAlbumImages(photo);
            return (
              <div
                key={photo.id}
                className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200/80 p-6 sm:p-10 space-y-8 relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-blue to-accent" />

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-100 pb-6">
                  <div className="space-y-2.5">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold uppercase tracking-widest">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                      Album {String(idx + 1).padStart(2, "0")}
                      {photo.year ? ` • ${photo.year}` : ""}
                    </div>
                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight text-slate-900">
                      {photo.title}
                    </h2>
                  </div>

                  {albumImages.length > 0 && (
                    <span className="inline-flex items-center self-start sm:self-end px-3.5 py-1.5 rounded-full bg-slate-900 text-white text-xs font-bold tracking-wide shrink-0">
                      {albumImages.length} {albumImages.length === 1 ? "Photo" : "Photos"}
                    </span>
                  )}
                </div>

                <ImageLightboxGrid
                  items={albumImages.map((src, imgIdx) => ({
                    id: `${photo.id}-${imgIdx}`,
                    src,
                    title: photo.title,
                  }))}
                  variant="grid-3"
                  aspectClass="aspect-4/3"
                />
              </div>
            );
          })
        ) : (
          <div className="text-center py-10 bg-white rounded-md border border-slate-200">
            <h2 className="text-2xl font-bold text-slate-400">
              {photos.length === 0
                ? `Photos for ${schoolName} will be added soon.`
                : `No photos found for ${activeYear}`}
            </h2>
          </div>
        )}
      </section>
    </>
  );
}
