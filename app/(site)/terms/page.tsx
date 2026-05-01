"use client";

import { useLanguage } from "@/lib/LanguageContext";
import { motion } from "framer-motion";
import { Monitor, UserCheck, ListChecks, FileText, RefreshCw } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] },
  }),
};

const sectionIcons = [Monitor, UserCheck, ListChecks, FileText, RefreshCw];
const sectionAccents = [
  "border-blue-500/40 bg-blue-500/5",
  "border-purple-500/40 bg-purple-500/5",
  "border-amber-500/40 bg-amber-500/5",
  "border-emerald-500/40 bg-emerald-500/5",
  "border-rose-500/40 bg-rose-500/5",
];
const iconColors = [
  "text-blue-400",
  "text-purple-400",
  "text-amber-400",
  "text-emerald-400",
  "text-rose-400",
];

export default function TermsPage() {
  const { t } = useLanguage();
  const tr = t.terms;

  const sections = [
    { title: tr.platformUseTitle, desc: tr.platformUseDesc },
    { title: tr.userResponsibilityTitle, desc: tr.userResponsibilityDesc },
    { title: tr.listingsTitle, desc: tr.listingsDesc },
    { title: tr.contentTitle, desc: tr.contentDesc },
    { title: tr.changesTitle, desc: tr.changesDesc },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="relative overflow-hidden mb-6">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/15 via-blue-600/10 to-transparent pointer-events-none" />
        <div className="absolute -top-24 right-0 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-0 left-1/4 w-64 h-64 bg-blue-600/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto px-6 pt-20 pb-16">
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-medium mb-6"
          >
            <FileText className="w-3 h-3" />
            Legal
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight"
          >
            {tr.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-muted-foreground text-lg max-w-2xl leading-relaxed"
          >
            {tr.subtitle}
          </motion.p>

          {/* Progress bar decoration */}
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            style={{ transformOrigin: "left" }}
            className="mt-8 h-px bg-gradient-to-r from-purple-500 via-blue-500 to-transparent"
          />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 pb-20">
        {/* Table of contents hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="flex flex-wrap gap-2 mb-10"
        >
          {sections.map((s, i) => (
            <span
              key={i}
              className="px-3 py-1 rounded-full text-xs border border-border text-muted-foreground bg-card/40"
            >
              {i + 1}. {s.title}
            </span>
          ))}
        </motion.div>

        {/* Sections */}
        <div className="space-y-5">
          {sections.map((section, i) => {
            const Icon = sectionIcons[i];
            return (
              <motion.div
                key={section.title}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
                variants={fadeUp}
                className={`group relative rounded-2xl border ${sectionAccents[i]} backdrop-blur-sm p-6 overflow-hidden`}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 flex flex-col items-center gap-2">
                    <div className={`p-2 rounded-xl bg-card border border-border ${iconColors[i]}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-muted-foreground/50 tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-foreground mb-2">{section.title}</h2>
                    <p className="text-muted-foreground text-sm leading-relaxed">{section.desc}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Footer note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="relative mt-10 rounded-2xl border border-border bg-card/30 p-6 text-center overflow-hidden"
        >
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />
          <p className="text-muted-foreground text-sm">{tr.footerNote}</p>
        </motion.div>
      </div>
    </div>
  );
}
