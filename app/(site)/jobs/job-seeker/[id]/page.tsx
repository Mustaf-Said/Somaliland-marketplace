import { getSupabaseServer } from "@/lib/supabaseServer";
import { notFound } from "next/navigation";
import { MapPin, User, Briefcase, GraduationCap, Mail, Info, ArrowLeft, Calendar } from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import moment from "moment";
import ContactCandidateDialog from "@/components/jobs/ContactCandidateDialog";

export default async function JobSeekerDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const seekerId = Number(id);

  if (!Number.isFinite(seekerId)) {
    notFound();
  }

  const supabase = getSupabaseServer();

  const { data: seeker, error } = await supabase
    .from("job_seeker_ads")
    .select("*")
    .eq("id", seekerId)
    .single();

  if (error || !seeker) {
    notFound();
  }

  const skills = seeker.skills.split(",").map((s: string) => s.trim());

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <Link
        href="/jobs/find-employee"
        className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-amber-600 transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Find Employee
      </Link>

      <div className="bg-[var(--bg-card)] rounded-3xl border border-[var(--border)] overflow-hidden shadow-sm">
        <div className="p-8 md:p-12">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-10">
            <div className="flex items-start gap-6">
              <div className="w-24 h-24 rounded-2xl bg-[var(--bg-secondary)] flex items-center justify-center overflow-hidden flex-shrink-0 border border-[var(--border)]">
                {seeker.photo_url ? (
                  <img src={seeker.photo_url} alt={seeker.full_name} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-12 h-12 text-[var(--text-secondary)]" />
                )}
              </div>
              <div>
                <h1 className="text-3xl font-black text-[var(--text-primary)] mb-2">{seeker.full_name}</h1>
                <div className="flex flex-wrap items-center gap-4 text-[var(--text-secondary)]">
                  <span className="flex items-center gap-1.5">
                    <Briefcase className="w-4 h-4" />
                    {seeker.job_title}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" />
                    {seeker.preferred_location}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    Posted {moment(seeker.created_at).fromNow()}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <Badge className="bg-emerald-500 text-white border-0 py-1 px-4 text-sm font-bold uppercase w-fit">
                Looking for Work
              </Badge>
              <p className="text-xl font-bold text-amber-600">{seeker.years_of_experience} Experience</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="md:col-span-2 space-y-10">
              <section>
                <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                  <Info className="w-5 h-5 text-amber-600" />
                  About Me / Additional Info
                </h2>
                <div className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                  {seeker.additional_info}
                </div>
              </section>

              <section>
                <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-amber-600" />
                  Skills & Expertise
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
                <h3 className="font-bold text-[var(--text-primary)] mb-4">Profile Summary</h3>
                <div className="space-y-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Preferred Location</span>
                    <span className="font-medium text-[var(--text-primary)]">{seeker.preferred_location}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Experience</span>
                    <span className="font-medium text-[var(--text-primary)]">{seeker.years_of_experience}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Desired Position</span>
                    <span className="font-medium text-[var(--text-primary)] text-right">{seeker.job_title}</span>
                  </div>
                </div>
              </div>

              <div className="bg-[var(--bg-secondary)] rounded-2xl p-6 border border-[var(--border)]">
                <h3 className="font-bold text-[var(--text-primary)] mb-4">Contact Candidate</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs text-[var(--text-secondary)]">Email Address</p>
                      <p className="text-sm font-medium">{seeker.email}</p>
                    </div>
                  </div>
                </div>
                <div className="mt-6">
                  <ContactCandidateDialog
                    seeker={{
                      id: seekerId,
                      fullName: seeker.full_name,
                      email: seeker.email,
                      jobTitle: seeker.job_title,
                      location: seeker.preferred_location,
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
