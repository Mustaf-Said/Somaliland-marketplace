"use client";

import { MapPin, User, Briefcase, GraduationCap, ArrowRight, Mail } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";

import Link from "next/link";

type JobSeekerCardProps = {
  seeker: {
    id: string;
    fullName: string;
    jobTitle: string;
    location: string;
    skills: string[];
    experience: string;
    about: string;
    photo?: string;
    email: string;
  };
  index: number;
};

export default function JobSeekerCard({ seeker, index }: JobSeekerCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group bg-[var(--bg-card)] rounded-2xl p-5 border border-[var(--border)] hover:shadow-xl transition-all duration-300 flex flex-col h-full"
    >
      <Link href={`/jobs/job-seeker/${seeker.id}`} className="flex items-start gap-4 mb-4">
        <div className="w-12 h-12 rounded-xl bg-[var(--bg-secondary)] flex items-center justify-center overflow-hidden flex-shrink-0">
          {seeker.photo ? (
            <img src={seeker.photo} alt={seeker.fullName} className="w-full h-full object-cover" />
          ) : (
            <User className="w-6 h-6 text-[var(--text-secondary)]" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg text-[var(--text-primary)] line-clamp-1 group-hover:text-amber-600 transition-colors">
            {seeker.fullName}
          </h3>
          <p className="text-sm text-[var(--text-secondary)] flex items-center gap-1">
            <Briefcase className="w-3.5 h-3.5" />
            {seeker.jobTitle}
          </p>
        </div>
      </Link>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
          <MapPin className="w-3.5 h-3.5" />
          {seeker.location}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
          <GraduationCap className="w-3.5 h-3.5" />
          {seeker.experience} Experience
        </div>
      </div>

      <p className="text-sm text-[var(--text-secondary)] line-clamp-2 mb-4 flex-1">
        {seeker.about}
      </p>

      <div className="flex flex-wrap gap-1.5 mb-5">
        {seeker.skills.slice(0, 3).map((skill) => (
          <Badge key={skill} variant="secondary" className="text-[10px] py-0 px-2 font-medium">
            {skill}
          </Badge>
        ))}
        {seeker.skills.length > 3 && (
          <Badge variant="secondary" className="text-[10px] py-0 px-2 font-medium">
            +{seeker.skills.length - 3}
          </Badge>
        )}
      </div>

      <div className="flex items-center justify-between mt-auto pt-4 border-t border-[var(--border)]">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600">
          <Mail className="w-3.5 h-3.5" />
          Contact Seeker
        </div>
        <Link href={`/jobs/job-seeker/${seeker.id}`}>
          <Button variant="ghost" size="sm" className="text-xs gap-1 hover:gap-2 transition-all">
            View Profile <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}
