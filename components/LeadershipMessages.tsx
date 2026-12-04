"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { X } from "lucide-react";
import type { SchoolConfig } from "@/lib/types/school";

interface LeadershipMessagesProps {
  messages: SchoolConfig["leadershipMessages"];
}

export function LeadershipMessages({ messages }: LeadershipMessagesProps) {
  const [activeMessage, setActiveMessage] = useState<string | null>(null);

  if (messages.length === 0) return null;

  const selected = messages.find((m) => m.id === activeMessage);

  const gridColsClass =
    messages.length === 1
      ? "grid-cols-1 max-w-2xl mx-auto"
      : messages.length === 2
        ? "grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14"
        : messages.length === 3
          ? "grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12"
          : "grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8";

  const isCompactRow = messages.length >= 3;

  return (
    <section className="py-10 bg-[#F5F5F5]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-10 max-w-[1380px]">
        <div className={`grid items-stretch ${gridColsClass}`}>
          {messages.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              className="flex flex-col items-center min-w-0"
            >
              <h3 className="text-brand-blue font-bold text-sm md:text-base tracking-wider uppercase mb-6 text-center">
                {item.title}
              </h3>

              <div
                className={`w-full flex flex-col sm:flex-row h-auto ${
                  isCompactRow ? "sm:h-[260px] lg:h-[280px]" : "sm:h-[320px]"
                } shadow-xl rounded-md overflow-hidden group cursor-pointer`}
                onClick={() => setActiveMessage(item.id)}
              >
                <div
                  className={`w-full sm:w-1/2 bg-brand-blue-deep ${
                    isCompactRow ? "p-4 lg:p-5" : "p-8"
                  } flex items-center justify-center relative overflow-hidden`}
                >
                  <div className="absolute inset-0 bg-blue-900/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div
                    className={`border border-white/70 ${
                      isCompactRow ? "px-3.5 py-2" : "px-6 py-2"
                    } flex items-center gap-2 group-hover:border-white transition-colors duration-300 relative z-10`}
                  >
                    <span className="text-white text-[11px] sm:text-xs font-bold tracking-[0.16em] whitespace-nowrap">
                      READ MESSAGE
                    </span>
                    <span className="text-white text-xs font-bold transition-transform duration-300 group-hover:translate-x-1">
                      &gt;
                    </span>
                  </div>
                </div>

                <div className="w-full aspect-[4/5] max-h-96 sm:aspect-auto sm:max-h-none sm:w-1/2 relative sm:h-full overflow-hidden bg-slate-200 flex items-center justify-center">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className={`object-cover ${
                        item.id === "principal" ? "object-[center_20%]" : "object-top"
                      } group-hover:scale-105 transition-transform duration-700 ease-out`}
                    />
                  ) : (
                    <span className="text-3xl font-bold text-slate-400 select-none">
                      {(item.name?.[0] || "P").toUpperCase()}
                    </span>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setActiveMessage(null)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-md shadow-2xl flex flex-col md:flex-row z-10"
            >
              <div className="w-full md:w-2/5 h-64 md:h-auto relative hidden md:block">
                <Image
                  src={selected.image}
                  alt={selected.name}
                  fill
                  className="object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent flex flex-col justify-end p-6">
                  <h4 className="text-white font-bold text-xl">{selected.name}</h4>
                  <p className="text-blue-200 font-medium text-sm">{selected.role}</p>
                </div>
              </div>

              <div className="w-full md:w-3/5 p-6 sm:p-8 md:p-10 relative">
                <button
                  onClick={() => setActiveMessage(null)}
                  aria-label="Close message"
                  className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="md:hidden mb-6 flex items-center gap-4">
                  <div className="w-16 h-16 relative rounded-full overflow-hidden shrink-0 border-2 border-brand-blue-deep">
                    <Image src={selected.image} alt={selected.name} fill className="object-cover object-top" />
                  </div>
                  <div>
                    <h4 className="text-slate-900 font-bold text-lg leading-tight">{selected.name}</h4>
                    <p className="text-brand-blue-deep font-medium text-sm">{selected.role}</p>
                  </div>
                </div>

                <h3 className="text-brand-blue-deep font-bold text-xs tracking-widest uppercase mb-6 pb-4 border-b border-slate-100">
                  {selected.title}
                </h3>

                <div className="prose prose-slate text-slate-600 leading-relaxed text-[15px]">
                  {selected.greeting && (
                    <p className="mb-4 font-bold text-slate-800">{selected.greeting}</p>
                  )}
                  {selected.paragraphs.map((p, idx) => (
                    <p key={idx} className={idx < selected.paragraphs.length - 1 ? "mb-4" : ""}>
                      {p}
                    </p>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
