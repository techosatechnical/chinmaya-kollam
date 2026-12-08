import React from "react";
import { TenantPageShell } from "@/components/TenantPageShell";
import { ImageLightboxGrid } from "@/components/pages/ImageLightboxGrid";
import { requireActiveSchool } from "@/lib/data/get-active-school";
import { getSchoolPageContent } from "@/lib/data/school-repository";

export default async function ArtsCulturePage() {
  const school = await requireActiveSchool();
  const page = await getSchoolPageContent(school.id, "activities-arts");
  const heading = (page?.data?.heading as string | undefined) || "A Canvas of Expression";
  const images = (page?.data?.images as string[] | undefined) ?? [
    "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=1000&auto=format&fit=crop",
  ];
  const paragraphs = (page?.data?.paragraphs as string[] | undefined) ?? [
    `The Arts & Culture programs at ${school.name} provide a vibrant platform for students to express their creativity through painting, classical dance, music, and theatre.`,
    "By engaging with various art forms, students not only preserve and celebrate traditional heritage but also develop a profound sense of aesthetics, emotional intelligence, and cultural awareness.",
  ];

  return (
    <TenantPageShell school={school}>
      <section className="relative pt-32 pb-10 md:pt-40 md:pb-10 bg-dark-surface text-white overflow-hidden flex flex-col items-center justify-center border-b border-white/10">
        <div className="absolute inset-0 z-0">
          <img
            src={
              page?.heroImage ||
              "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?q=80&w=2000&auto=format&fit=crop"
            }
            alt="Arts background"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <h1 className="py-2 text-4xl sm:text-6xl md:text-8xl font-extrabold tracking-tighter mb-4 bg-clip-text text-transparent bg-white drop-shadow-lg">
            {page?.title || "Arts & Culture"}
          </h1>
          <p className="text-lg md:text-2xl max-w-2xl mx-auto text-white font-medium tracking-tight drop-shadow-md">
            {page?.subtitle || "Celebrating creativity, expression, and our rich cultural heritage."}
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 lg:px-8 py-10">
        <div className="bg-white rounded-md shadow-xl shadow-slate-200/50 border border-slate-200 p-8 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 text-slate-600 text-lg leading-relaxed">
              <h2 className="text-3xl font-bold text-slate-900 mb-6">{heading}</h2>
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4">
              {images[0] && (
                <img
                  src={images[0]}
                  alt="Arts highlight 1"
                  className="w-full h-64 object-cover rounded-md shadow-lg hover:scale-105 transition-transform duration-500"
                />
              )}
              {images[1] && (
                <img
                  src={images[1]}
                  alt="Arts highlight 2"
                  className="w-full h-64 object-cover rounded-md shadow-lg hover:scale-105 transition-transform duration-500 mt-8"
                />
              )}
            </div>
          </div>
        </div>
        {images.slice(2).filter(Boolean).length > 0 && (
          <div className="mt-10 space-y-6">
            <h3 className="text-2xl font-bold text-slate-900">More Highlights</h3>
            <ImageLightboxGrid
              variant="grid-3"
              aspectClass="aspect-4/3"
              items={images
                .slice(2)
                .filter(Boolean)
                .map((src, i) => ({
                  id: `arts-extra-${i}`,
                  src,
                  title: page?.title || "Arts & Culture",
                }))}
            />
          </div>
        )}
      </section>
    </TenantPageShell>
  );
}
