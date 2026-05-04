"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Search, Users, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import JobSeekerCard from "@/components/jobs/JobSeekerCard";
import { supabase } from "@/api/supabaseClient";
import { useLanguage } from "@/lib/LanguageContext";

export default function FindEmployeePage() {
  const { t } = useLanguage();
  const j = t.jobs;
  const [searchTerm, setSearchTerm] = useState("");
  const [seekers, setSeekers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSeekers();
  }, []);

  const fetchSeekers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("job_seeker_ads")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setSeekers(data || []);
    } catch (error) {
      console.error("Error fetching seekers:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSeekers = seekers.filter(seeker =>
    seeker.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    seeker.job_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    seeker.preferred_location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black text-[var(--text-primary)] mb-2 flex items-center gap-3">
            <Users className="w-10 h-10 text-amber-600" />
            {j.findEmployeeTitle}
          </h1>
          <p className="text-[var(--text-secondary)]">{j.findEmployeeSubtitle}</p>
        </div>
        <Link href="/jobs/find-employee/create">
          <Button className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-6 px-8 rounded-2xl shadow-lg shadow-amber-600/20 transition-all flex items-center gap-2">
            <Plus className="w-5 h-5" />
            {j.createJobAd}
          </Button>
        </Link>
      </div>

      <div className="bg-[var(--bg-card)] p-6 rounded-3xl border border-[var(--border)] mb-12 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)]" />
            <Input
              placeholder={j.searchPlaceholderEmployee}
              className="pl-12 py-6 rounded-xl border-[var(--border)] focus:ring-amber-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1 py-6 rounded-xl border-[var(--border)]">
              {j.filters}
            </Button>
            <Button className="flex-1 py-6 rounded-xl bg-[var(--navy)] text-white hover:bg-[var(--navy-light)]">
              {j.search}
            </Button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-12 h-12 text-amber-600 animate-spin mb-4" />
          <p className="text-[var(--text-secondary)] font-medium">{j.loadingTalent}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSeekers.length > 0 ? (
            filteredSeekers.map((seeker, index) => (
              <JobSeekerCard 
                key={seeker.id} 
                seeker={{
                  id: seeker.id.toString(),
                  fullName: seeker.full_name,
                  jobTitle: seeker.job_title,
                  location: seeker.preferred_location,
                  skills: seeker.skills.split(",").map((s: string) => s.trim()),
                  experience: seeker.years_of_experience,
                  about: seeker.additional_info,
                  photo: seeker.photo_url,
                  email: seeker.email
                }} 
                index={index} 
              />
            ))
          ) : (
            <div className="col-span-full py-20 text-center">
              <div className="w-20 h-20 bg-[var(--bg-secondary)] rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-10 h-10 text-[var(--text-secondary)]" />
              </div>
              <h3 className="text-xl font-bold text-[var(--text-primary)]">{j.noCandidatesFound}</h3>
              <p className="text-[var(--text-secondary)]">{j.noCandidatesDesc}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
