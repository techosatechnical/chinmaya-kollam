import React from "react";
import { TenantPageShell } from "@/components/TenantPageShell";
import { ImageLightboxGrid } from "@/components/pages/ImageLightboxGrid";
import { requireActiveSchool } from "@/lib/data/get-active-school";
import { getSchoolPageContent } from "@/lib/data/school-repository";

export default async function SmartClassPage() {
  const school = await requireActiveSchool();
  const page = await getSchoolPageContent(school.id, "facilities-smart-class");
  const heading = (page?.data?.heading as string | undefined) || "Interactive Learning";
  const images = (page?.data?.images as string[] | undefined) ?? ["/facilities/smart class.jpg"];
  const paragraphs = (page?.data?.paragraphs as string[] | undefined) ?? [
    `Smart class — a digital initiative that makes learning visually appealing to the students at ${school.name} and thereby enhances their academic performance.`,
    "Smart classroom facilities have been introduced as part of an innovative method of teaching. The programme which enables the use of digital resources in addition to the chalk and talk method of teaching has succeeded in capturing the interest & enthusiasm of students.",
    "This multi-sensory learning experience improves academic performance and makes learning an enjoyable experience.",
  ];

  return (
    <TenantPageShell school={school}>
      <section className="relative pt-32 pb-10 md:pt-40 md:pb-10 bg-dark-surface text-white overflow-hidden flex flex-col items-center justify-center border-b border-white/10">
        <div className="absolute inset-0 z-0">
          <img
            src={page?.heroImage || "/facilities/smart class.jpg"}
            alt="Smart Class background"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <h1 className="py-2 text-4xl sm:text-6xl md:text-8xl font-extrabold tracking-tighter mb-4 bg-clip-text text-transparent bg-white drop-shadow-lg">
            {page?.title || "Smart Class"}
          </h1>
          <p className="text-lg md:text-2xl max-w-2xl mx-auto text-white font-medium tracking-tight drop-shadow-md">
            {page?.subtitle || "Pioneering digital education for visually appealing and effective learning."}
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 lg:px-8 py-18">
        <div className="bg-white shadow-xl shadow-slate-200/50 border border-slate-200 p-8 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative rounded-md overflow-hidden shadow-2xl">
              <img
                src={images[0] || "/facilities/smart class.jpg"}
                alt="Smart Class"
                className="w-full h-80 object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="space-y-6 text-slate-600 text-lg leading-relaxed">
              <h2 className="text-3xl font-bold text-slate-900 mb-6">{heading}</h2>
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </div>
        {images.slice(1).filter(Boolean).length > 0 && (
          <div className="mt-10 space-y-6">
            <h3 className="text-2xl font-bold text-slate-900">More Highlights</h3>
            <ImageLightboxGrid
              variant="grid-3"
              aspectClass="aspect-4/3"
              items={images
                .slice(1)
                .filter(Boolean)
                .map((src, i) => ({
                  id: `smart-class-extra-${i}`,
                  src,
                  title: page?.title || "Smart Class",
                }))}
            />
          </div>
        )}
      </section>
    </TenantPageShell>
  );
}
