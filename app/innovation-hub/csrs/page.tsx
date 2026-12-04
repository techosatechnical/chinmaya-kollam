import React from "react";
import { TenantPageShell } from "@/components/TenantPageShell";
import { ImageLightboxGrid } from "@/components/pages/ImageLightboxGrid";
import { requireActiveSchool } from "@/lib/data/get-active-school";
import { getSchoolPageContent } from "@/lib/data/school-repository";

interface CsrsVisit {
  id: string;
  title: string;
  description?: string;
  images: Array<{ id: string; src: string; title?: string }>;
}

export default async function CSRSPage() {
  const school = await requireActiveSchool();
  const page = await getSchoolPageContent(school.id, "innovation-csrs");
  const data = (page?.data ?? {}) as {
    body?: string;
    visits?: CsrsVisit[];
  };
  const body = data.body ?? "";
  const visits = Array.isArray(data.visits) ? data.visits : [];
  const hasContent = Boolean(body.trim()) || visits.length > 0;

  return (
    <TenantPageShell school={school}>
      {/* Hero */}
      <section className="relative pt-32 pb-14 md:pt-40 md:pb-16 bg-dark-surface text-white flex flex-col items-center justify-center border-b border-white/10 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={page?.heroImage || "/image/about3.webp"}
            alt="CSRS background"
            className="w-full h-full object-cover opacity-30 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/60 via-slate-950/50 to-slate-950/90" />
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-white/15 bg-white/10 backdrop-blur-md mb-6 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
            <span className="text-xs font-bold tracking-[0.2em] text-white uppercase">
              {page?.badge || "Innovation Hub"}
            </span>
          </div>

          <h1 className="py-2 text-4xl sm:text-6xl md:text-8xl font-extrabold tracking-tighter mb-4 bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-200 drop-shadow-lg">
            {page?.title || "CSRS"}
          </h1>
          <p className="text-base sm:text-lg md:text-2xl max-w-2xl mx-auto text-slate-200 font-medium tracking-tight drop-shadow-md">
            {page?.subtitle || "Chinmaya Social Responsibility Scheme"}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="bg-slate-50/70 py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {!hasContent ? (
            <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-200/80 p-8 sm:p-12 md:p-16 max-w-2xl mx-auto text-center">
              <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
                Content Coming Soon
              </h2>
              <p className="text-slate-600 text-base sm:text-lg">
                We are currently updating the details for our CSRS initiatives at {school.name}. Please check back later.
              </p>
            </div>
          ) : (
            <>
              {body.trim() && (
                <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-200/80 p-8 md:p-12 max-w-4xl mx-auto text-center relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-blue via-accent to-brand-blue" />
                  <p className="text-slate-600 text-base sm:text-lg leading-relaxed whitespace-pre-line">
                    {body}
                  </p>
                </div>
              )}

              {visits.map((visit, idx) => {
                const validImages = (visit.images ?? []).filter((img) => Boolean(img.src));
                return (
                  <div
                    key={visit.id}
                    className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200/80 p-6 sm:p-10 space-y-8 relative overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-blue to-accent" />

                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-100 pb-6">
                      <div className="space-y-2.5">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold uppercase tracking-widest">
                          <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                          Initiative {String(idx + 1).padStart(2, "0")}
                        </div>
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight text-slate-900">
                          {visit.title}
                        </h2>
                        {visit.description && (
                          <p className="text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed">
                            {visit.description}
                          </p>
                        )}
                      </div>

                      {validImages.length > 0 && (
                        <span className="inline-flex items-center self-start sm:self-end px-3.5 py-1.5 rounded-full bg-slate-900 text-white text-xs font-bold tracking-wide shrink-0">
                          {validImages.length} {validImages.length === 1 ? "Photo" : "Photos"}
                        </span>
                      )}
                    </div>

                    {validImages.length > 0 && (
                      <ImageLightboxGrid
                        items={validImages.map((img) => ({
                          id: img.id,
                          src: img.src,
                          title: img.title || visit.title,
                        }))}
                        variant="grid-3"
                        aspectClass="aspect-4/3"
                      />
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>
      </section>
    </TenantPageShell>
  );
}
