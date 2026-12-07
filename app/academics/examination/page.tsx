import React from "react";
import { Calendar, GraduationCap, FileText, ExternalLink } from "lucide-react";
import { TenantPageShell } from "@/components/TenantPageShell";
import { requireActiveSchool } from "@/lib/data/get-active-school";
import { getSchoolPageContent } from "@/lib/data/school-repository";

interface ExaminationEntry {
  id?: string;
  title?: string;
  dateLabel?: string;
  classes?: string;
  description?: string;
  attachmentUrl?: string;
}

export default async function ExaminationPage() {
  const school = await requireActiveSchool();
  const page = await getSchoolPageContent(school.id, "examination");
  const rawData = (page?.data ?? {}) as {
    body?: string;
    exams?: ExaminationEntry[];
  };
  const body = (rawData.body ?? "").trim();
  const exams = Array.isArray(rawData.exams)
    ? rawData.exams.filter((ex) => ex && (ex.title || ex.dateLabel || ex.description || ex.attachmentUrl))
    : [];

  return (
    <TenantPageShell school={school}>
      <section className="relative pt-32 pb-10 md:pt-40 md:pb-10 bg-dark-surface text-white flex flex-col items-center justify-center border-b border-white/10">
        <div className="absolute inset-0 z-0">
          <img
            src={page?.heroImage || "/image/academics.webp"}
            alt="Examination background"
            className="w-full h-full object-cover opacity-30"
          />
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <h1 className="py-2 text-4xl sm:text-6xl md:text-8xl font-extrabold tracking-tighter mb-4 bg-clip-text text-transparent bg-white drop-shadow-lg">
            {page?.title || "Examination"}
          </h1>
          <p className="text-lg md:text-2xl max-w-2xl mx-auto text-white font-medium tracking-tight drop-shadow-md">
            {page?.subtitle ||
              `Schedules, guidelines, and results information for ${school.name}.`}
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 lg:px-8 py-12 md:py-20 space-y-10">
        {exams.length > 0 && (
          <div className="space-y-6">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Examinations &amp; Schedules
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {exams.map((exam, idx) => (
                <div
                  key={exam.id || `exam-${idx}`}
                  className="bg-white rounded-xl shadow-md shadow-slate-200/60 border border-slate-200 p-6 flex flex-col justify-between gap-4 hover:shadow-lg transition-shadow"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {exam.dateLabel && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 text-xs font-semibold">
                          <Calendar className="w-3.5 h-3.5" />
                          {exam.dateLabel}
                        </span>
                      )}
                      {exam.classes && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold">
                          <GraduationCap className="w-3.5 h-3.5" />
                          {exam.classes}
                        </span>
                      )}
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 leading-snug">
                      {exam.title || "Examination"}
                    </h3>

                    {exam.description && (
                      <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                        {exam.description}
                      </p>
                    )}
                  </div>

                  {exam.attachmentUrl && (
                    <div className="pt-3 border-t border-slate-100">
                      <a
                        href={exam.attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        View Timetable / Circular
                        <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {body && (
          <div className="bg-white rounded-xl shadow-xl shadow-slate-200/50 border border-slate-200 p-6 sm:p-10 md:p-12 max-w-3xl mx-auto text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
              Examination Guidelines
            </h2>
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed whitespace-pre-line">
              {body}
            </p>
          </div>
        )}

        {exams.length === 0 && !body && (
          <div className="bg-white rounded-md shadow-xl shadow-slate-200/50 border border-slate-200 p-6 sm:p-10 md:p-16 max-w-2xl mx-auto text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Content Coming Soon</h2>
            <p className="text-slate-600 text-lg">
              We are currently updating our examination details for {school.name}. Please check back later.
            </p>
          </div>
        )}
      </section>
    </TenantPageShell>
  );
}
