"use client";

import { useLanguage } from "@/lib/LanguageContext";
import { motion } from "framer-motion";
import { Database, Zap, Share2, Lock, Mail, ShieldCheck } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] },
  }),
};

const listItemVariants = {
  hidden: { opacity: 0, x: -12 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.35, delay: i * 0.08 },
  }),
};

export default function PrivacyPage() {
  const { t } = useLanguage();
  const p = t.privacy;

  const collectItems = [p.collectItem1, p.collectItem2, p.collectItem3];
  const useItems = [p.useItem1, p.useItem2, p.useItem3];

  const sections = [
    {
      icon: Database,
      title: p.collectTitle,
      color: "from-blue-500 to-indigo-500",
      accent: "border-blue-500/30 bg-blue-500/5",
      items: collectItems,
    },
    {
      icon: Zap,
      title: p.useTitle,
      color: "from-amber-500 to-yellow-500",
      accent: "border-amber-500/30 bg-amber-500/5",
      items: useItems,
    },
    {
      icon: Share2,
      title: p.sharingTitle,
      color: "from-pink-500 to-rose-500",
      accent: "border-pink-500/30 bg-pink-500/5",
      desc: p.sharingDesc,
    },
    {
      icon: Lock,
      title: p.securityTitle,
      color: "from-emerald-500 to-green-500",
      accent: "border-emerald-500/30 bg-emerald-500/5",
      desc: p.securityDesc,
    },
    {
      icon: Mail,
      title: p.contactTitle,
      color: "from-purple-500 to-violet-500",
      accent: "border-purple-500/30 bg-purple-500/5",
      desc: p.contactDesc,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="relative overflow-hidden mb-6">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/15 via-teal-600/8 to-transparent pointer-events-none" />
        <div className="absolute -top-32 -right-16 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-16 left-0 w-64 h-64 bg-teal-600/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto px-6 pt-20 pb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium mb-6"
          >
            <ShieldCheck className="w-3 h-3" />
            Privacy & Data
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight"
          >
            {p.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-muted-foreground text-lg max-w-2xl leading-relaxed"
          >
            {p.subtitle}
          </motion.p>

          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            style={{ transformOrigin: "left" }}
            className="mt-8 h-px bg-gradient-to-r from-emerald-500 via-teal-500 to-transparent"
          />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 pb-20">
        {/* Intro card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="relative rounded-2xl border border-border bg-card/50 backdrop-blur-sm p-6 mb-10 overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-teal-500/5 rounded-2xl pointer-events-none" />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent" />
          <p className="relative text-muted-foreground leading-relaxed text-base">{p.intro}</p>
        </motion.div>

        {/* Sections */}
        <div className="space-y-5">
          {sections.map((section, i) => {
            const Icon = section.icon;
            return (
              <motion.div
                key={section.title}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
                variants={fadeUp}
                className={`rounded-2xl border ${section.accent} backdrop-blur-sm p-6 overflow-hidden`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className={`p-2 rounded-xl bg-gradient-to-br ${section.color} shadow-lg`}
                  >
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <h2 className="text-base font-semibold text-foreground">{section.title}</h2>
                </div>

                {section.items ? (
                  <ul className="space-y-2">
                    {section.items.map((item, j) => (
                      <motion.li
                        key={j}
                        custom={j}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        variants={listItemVariants}
                        className="flex items-start gap-2.5 text-sm text-muted-foreground"
                      >
                        <span
                          className={`mt-1.5 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-gradient-to-br ${section.color}`}
                        />
                        {item}
                      </motion.li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground leading-relaxed">{section.desc}</p>
                )}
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
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
          <p className="text-muted-foreground text-sm">{p.footerNote}</p>
        </motion.div>
      </div>
    </div>
  );
}
