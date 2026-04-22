"use client";

import { useState, useRef } from "react";
import { Mail, Phone, Send, User, Briefcase, Building2, MapPin, Loader2, FileUp } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";

type JobApplicationDialogProps = {
  job: {
    id: number;
    companyName: string;
    contactPerson: string;
    email: string;
    jobPosition: string;
    workLocation: string;
  };
};

export default function JobApplicationDialog({ job }: JobApplicationDialogProps) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const cvInputRef = useRef<HTMLInputElement>(null);
  const [selectedCv, setSelectedCv] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    coverLetter: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { id, value } = e.target;
    setFormData((current) => ({ ...current, [id]: value }));
  };

  const handleCvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;

    if (!file) {
      setSelectedCv(null);
      return;
    }

    const allowedTypes = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];

    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Invalid CV format",
        description: "Please upload a PDF, DOC, or DOCX file.",
        variant: "destructive",
      });
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "CV too large",
        description: "Please upload a file smaller than 5MB.",
        variant: "destructive",
      });
      e.target.value = "";
      return;
    }

    setSelectedCv(file);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.fullName.trim() || !formData.email.trim() || !selectedCv) {
      toast({
        title: "Missing required fields",
        description: "Please fill in your name, email, and upload your CV before sending.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const payload = new FormData();
      payload.append("jobId", String(job.id));
      payload.append("fullName", formData.fullName);
      payload.append("email", formData.email);
      payload.append("phone", formData.phone);
      payload.append("coverLetter", formData.coverLetter);

      if (selectedCv) {
        payload.append("cvFile", selectedCv);
      }

      const response = await fetch("/api/job-application", {
        method: "POST",
        body: payload,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not send application.");
      }

      toast({
        title: "Application sent",
        description: "Your application has been sent to the employer's email.",
      });

      setFormData({
        fullName: "",
        email: "",
        phone: "",
        coverLetter: "",
      });
      setSelectedCv(null);
      setOpen(false);
    } catch (error: any) {
      toast({
        title: "Application failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full bg-[var(--navy)] text-white hover:bg-[var(--navy-light)]">
          Apply Now
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Apply for this job</DialogTitle>
          <DialogDescription>
            Your application will be sent directly to the employer by email.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4 text-sm text-[var(--text-secondary)] space-y-2">
          <div className="flex items-center gap-2 text-[var(--text-primary)] font-semibold">
            <Briefcase className="w-4 h-4 text-amber-600" />
            {job.jobPosition}
          </div>
          <div className="flex flex-wrap gap-4">
            <span className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4" />
              {job.companyName}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              {job.workLocation}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Mail className="w-4 h-4" />
            Sendes to {job.email}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fullName" className="flex items-center gap-2">
                <User className="w-4 h-4 text-amber-600" /> Full name
              </Label>
              <Input
                id="fullName"
                placeholder="Your full name"
                required
                value={formData.fullName}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-600" /> Email address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                required
                value={formData.email}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone" className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-amber-600" /> Phone number
            </Label>
            <Input
              id="phone"
              placeholder="+252 61..."
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="coverLetter" className="flex items-center gap-2">
              <Send className="w-4 h-4 text-amber-600" /> Cover letter
            </Label>
            <Textarea
              id="coverLetter"
              placeholder="Write a short message about why you are a good fit for the role..."
              className="min-h-[180px]"
              value={formData.coverLetter}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <FileUp className="w-4 h-4 text-amber-600" /> CV upload <span className="text-amber-600">*</span>
            </Label>
            <div
              onClick={() => cvInputRef.current?.click()}
              className="cursor-pointer rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg-secondary)] px-4 py-5 text-sm text-[var(--text-secondary)] hover:border-amber-500 transition-colors"
            >
              {selectedCv ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="font-medium text-[var(--text-primary)] truncate">{selectedCv.name}</span>
                  <span className="text-xs text-amber-600 shrink-0">Change file</span>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <span>Click to upload your CV</span>
                  <span className="text-xs text-[var(--text-secondary)] shrink-0">PDF, DOC, DOCX up to 5MB</span>
                </div>
              )}
              <input
                ref={cvInputRef}
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={handleCvChange}
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full py-6 bg-[var(--navy)] text-white hover:bg-[var(--navy-light)]"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" /> Sending application...
              </span>
            ) : (
              "Send Application"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}