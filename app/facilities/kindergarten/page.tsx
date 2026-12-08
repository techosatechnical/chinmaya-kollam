import React from "react";
import { TenantPageShell } from "@/components/TenantPageShell";
import { ImageLightboxGrid } from "@/components/pages/ImageLightboxGrid";
import { requireActiveSchool } from "@/lib/data/get-active-school";
import { getSchoolPageContent } from "@/lib/data/school-repository";

export default async function KindergartenPage() {
  const school = await requireActiveSchool();
  const page = await getSchoolPageContent(school.id, "facilities-kindergarten");
  const heading = (page?.data?.heading as string | undefined) || "A Strong Foundation";
  const images = (page?.data?.images as string[] | undefined) ?? ["/facilities/kindergarden.jpg"];
  const paragraphs = (page?.data?.paragraphs as string[] | undefined) ?? [
    "The play school of the Vidyalaya initiates tiny buds to an atmosphere of fun filled learning.",
    "The Kindergarten provides a strong foundation for kids to move further and develop their innate talents and skills. Through engaging activities, creative play, and a nurturing environment, we ensure that every child's early education is joyful and highly enriching.",
  ];

  return (
    <TenantPageShell school={school}>
      <section className="relative pt-32 pb-10 md:pt-40 md:pb-10 bg-dark-surface text-white overflow-hidden flex flex-col items-center justify-center border-b border-white/10">
        <div className="absolute inset-0 z-0">
          <img
            src={page?.heroImage || "/facilities/kindergarden.jpg"}
            alt="Kindergarten background"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <h1 className="py-2 text-4xl sm:text-6xl md:text-8xl font-extrabold tracking-tighter mb-4 bg-clip-text text-transparent bg-white drop-shadow-lg">
            {page?.title || "Kindergarten"}
          </h1>
          <p className="text-lg md:text-2xl max-w-2xl mx-auto text-white font-medium tracking-tight drop-shadow-md">
            {page?.subtitle ||
              `Providing a strong foundation for kids at ${school.name} to develop their innate talents.`}
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 lg:px-8 py-10">
        <div className="bg-white shadow-xl shadow-slate-200/50 border border-slate-200 p-8 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative rounded-md overflow-hidden shadow-2xl">
              <img
                src={images[0] || "/facilities/kindergarden.jpg"}
                alt="Kindergarten Children"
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
                  id: `kindergarten-extra-${i}`,
                  src,
                  title: page?.title || "Kindergarten",
                }))}
            />
          </div>
        )}
      </section>
    </TenantPageShell>
  );
}
