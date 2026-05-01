"use client";

import { useLanguage } from "@/lib/LanguageContext";
import { motion } from "framer-motion";
import { ShoppingBag, Target, HeadphonesIcon, ShieldCheck } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] },
  }),
};

const sections = [
  { icon: ShoppingBag, color: "from-blue-500 to-cyan-500", key: "whatWeOffer" },
  { icon: Target, color: "from-purple-500 to-pink-500", key: "ourGoal" },
  { icon: HeadphonesIcon, color: "from-amber-500 to-orange-500", key: "support" },
  { icon: ShieldCheck, color: "from-emerald-500 to-teal-500", key: "responsibility" },
] as const;

export default function AboutPage() {
  const { t } = useLanguage();
  const a = t.about;

  const sectionData = [
    { title: a.whatWeOfferTitle, desc: a.whatWeOfferDesc },
    { title: a.ourGoalTitle, desc: a.ourGoalDesc },
    { title: a.supportTitle, desc: a.supportDesc },
    { title: a.responsibilityTitle, desc: a.responsibilityDesc },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="relative overflow-hidden mb-6">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-purple-600/10 to-transparent pointer-events-none" />
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -top-16 right-0 w-72 h-72 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto px-6 pt-20 pb-16">
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            Sahal Marketplace
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight"
          >
            {a.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-muted-foreground text-lg max-w-2xl leading-relaxed"
          >
            {a.subtitle}
          </motion.p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 pb-20">
        {/* Intro */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="relative rounded-2xl border border-border bg-card/50 backdrop-blur-sm p-6 mb-12"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-2xl pointer-events-none" />
          <p className="relative text-muted-foreground leading-relaxed text-base">{a.intro}</p>
        </motion.div>

        {/* Sections grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {sectionData.map((section, i) => {
            const { icon: Icon, color } = sections[i];
            return (
              <motion.div
                key={section.title}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                variants={fadeUp}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="group relative rounded-2xl border border-border bg-card/50 backdrop-blur-sm p-6 overflow-hidden cursor-default"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-transparent to-card/30 rounded-2xl pointer-events-none" />
                <div
                  className={`absolute -right-8 -bottom-8 w-32 h-32 bg-gradient-to-br ${color} opacity-5 rounded-full blur-2xl group-hover:opacity-10 transition-opacity duration-500 pointer-events-none`}
                />

                <div className={`inline-flex p-2.5 rounded-xl bg-gradient-to-br ${color} mb-4`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>

                <h2 className="text-lg font-semibold text-foreground mb-2">{section.title}</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">{section.desc}</p>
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
          className="relative rounded-2xl border border-border bg-card/30 p-6 text-center overflow-hidden"
        >
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
          <p className="text-muted-foreground text-sm">{a.footerNote}</p>
        </motion.div>
      </div>
    </div>
  );
}
