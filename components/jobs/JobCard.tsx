"use client";

import { MapPin, Building2, Briefcase, Clock, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";

import Link from "next/link";

type JobCardProps = {
  job: {
    id: string;
    companyName: string;
    jobTitle: string;
    location: string;
    skills: string[];
    description: string;
    logo?: string;
    type?: string; // e.g., Full-time, Part-time
    salary?: string;
  };
  index: number;
};

export default function JobCard({ job, index }: JobCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group bg-[var(--bg-card)] rounded-2xl p-5 border border-[var(--border)] hover:shadow-xl transition-all duration-300 flex flex-col h-full"
    >
      <Link href={`/jobs/job/${job.id}`} className="flex items-start gap-4 mb-4">
        <div className="w-12 h-12 rounded-xl bg-[var(--bg-secondary)] flex items-center justify-center overflow-hidden flex-shrink-0">
          {job.logo ? (
            <img src={job.logo} alt={job.companyName} className="w-full h-full object-cover" />
          ) : (
            <Building2 className="w-6 h-6 text-[var(--text-secondary)]" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg text-[var(--text-primary)] line-clamp-1 group-hover:text-amber-600 transition-colors">
            {job.jobTitle}
          </h3>
          <p className="text-sm text-[var(--text-secondary)] flex items-center gap-1">
            <Building2 className="w-3.5 h-3.5" />
            {job.companyName}
          </p>
        </div>
      </Link>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
          <MapPin className="w-3.5 h-3.5" />
          {job.location}
        </div>
        {job.type && (
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <Clock className="w-3.5 h-3.5" />
            {job.type}
          </div>
        )}
      </div>

      <p className="text-sm text-[var(--text-secondary)] line-clamp-2 mb-4 flex-1">
        {job.description}
      </p>

      <div className="flex flex-wrap gap-1.5 mb-5">
        {job.skills.slice(0, 3).map((skill) => (
          <Badge key={skill} variant="secondary" className="text-[10px] py-0 px-2 font-medium">
            {skill}
          </Badge>
        ))}
        {job.skills.length > 3 && (
          <Badge variant="secondary" className="text-[10px] py-0 px-2 font-medium">
            +{job.skills.length - 3}
          </Badge>
        )}
      </div>

      <div className="flex items-center justify-between mt-auto pt-4 border-t border-[var(--border)]">
        <span className="text-sm font-bold text-amber-600">{job.salary || "Competitive"}</span>
        <Link href={`/jobs/job/${job.id}`}>
          <Button variant="ghost" size="sm" className="text-xs gap-1 hover:gap-2 transition-all">
            View Details <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}
