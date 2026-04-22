import { getSupabaseServer } from "@/lib/supabaseServer";
import { notFound } from "next/navigation";
import { MapPin, Building2, Briefcase, Clock, Mail, Phone, DollarSign, GraduationCap, ArrowLeft, Calendar, User } from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import moment from "moment";
import JobApplicationDialog from "@/components/jobs/JobApplicationDialog";

export default async function JobDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const jobId = Number(id);

  if (!Number.isFinite(jobId)) {
    notFound();
  }

  const supabase = getSupabaseServer();

  const { data: job, error } = await supabase
    .from("job_ads")
    .select("*")
    .eq("id", jobId)
    .single();

  if (error || !job) {
    notFound();
  }

  const skills = job.required_skills.split(",").map((s: string) => s.trim());

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <Link
        href="/jobs/find-job"
        className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-amber-600 transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Find Job
      </Link>

      <div className="bg-[var(--bg-card)] rounded-3xl border border-[var(--border)] overflow-hidden shadow-sm">
        <div className="p-8 md:p-12">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-10">
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 rounded-2xl bg-[var(--bg-secondary)] flex items-center justify-center overflow-hidden flex-shrink-0 border border-[var(--border)]">
                {job.logo_url ? (
                  <img src={job.logo_url} alt={job.company_name} className="w-full h-full object-cover" />
                ) : (
                  <Building2 className="w-10 h-10 text-[var(--text-secondary)]" />
                )}
              </div>
              <div>
                <h1 className="text-3xl font-black text-[var(--text-primary)] mb-2">{job.job_position}</h1>
                <div className="flex flex-wrap items-center gap-4 text-[var(--text-secondary)]">
                  <span className="flex items-center gap-1.5">
                    <Building2 className="w-4 h-4" />
                    {job.company_name}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" />
                    {job.work_location}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    Posted {moment(job.created_at).fromNow()}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <Badge className="bg-amber-500 text-white border-0 py-1 px-4 text-sm font-bold uppercase w-fit">
                Full-time
              </Badge>
              <p className="text-2xl font-black text-amber-600">{job.salary || "Competitive"}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="md:col-span-2 space-y-10">
              <section>
                <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-amber-600" />
                  Job Description
                </h2>
                <div className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                  {job.job_description}
                </div>
              </section>

              <section>
                <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-amber-600" />
                  Required Skills
                </h2>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill: string) => (
                    <Badge key={skill} variant="secondary" className="py-1.5 px-4 text-sm">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </section>
            </div>

            <div className="space-y-8">
              <div className="bg-[var(--bg-secondary)] rounded-2xl p-6 border border-[var(--border)]">
                <h3 className="font-bold text-[var(--text-primary)] mb-4">Job Summary</h3>
                <div className="space-y-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Location</span>
                    <span className="font-medium text-[var(--text-primary)]">{job.work_location}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Experience</span>
                    <span className="font-medium text-[var(--text-primary)]">{job.required_experience}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Salary</span>
                    <span className="font-medium text-amber-600">{job.salary || "Competitive"}</span>
                  </div>
                </div>
              </div>

              <div className="bg-[var(--bg-secondary)] rounded-2xl p-6 border border-[var(--border)]">
                <h3 className="font-bold text-[var(--text-primary)] mb-4">Contact Information</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-secondary)]">Contact Person</p>
                      <p className="text-sm font-medium">{job.contact_person}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-secondary)]">Email Address</p>
                      <p className="text-sm font-medium">{job.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-secondary)]">Phone Number</p>
                      <p className="text-sm font-medium">{job.phone}</p>
                    </div>
                  </div>
                </div>
                <div className="mt-6">
                  <JobApplicationDialog
                    job={{
                      id: jobId,
                      companyName: job.company_name,
                      contactPerson: job.contact_person,
                      email: job.email,
                      jobPosition: job.job_position,
                      workLocation: job.work_location,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
