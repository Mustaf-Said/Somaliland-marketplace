"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Building2, User, Mail, Phone, Briefcase, GraduationCap, MapPin, DollarSign, FileText, Image as ImageIcon, ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/api/supabaseClient";

export default function CreateJobAdPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    companyName: "",
    contactPerson: "",
    email: "",
    phone: "",
    jobPosition: "",
    requiredSkills: "",
    requiredExperience: "",
    workLocation: "",
    salary: "",
    jobDescription: "",
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please select an image smaller than 5MB.",
          variant: "destructive",
        });
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const uploadImage = async (file: File): Promise<string | null> => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return null;

      const uploadData = new FormData();
      uploadData.append("file", file);

      const response = await fetch("/api/upload-image", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        body: uploadData,
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Upload failed");
      return result.url;
    } catch (error) {
      console.error("Image upload error:", error);
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Authentication required",
          description: "Please sign in to post a job advertisement.",
          variant: "destructive",
        });
        router.push("/auth");
        return;
      }

      let logoUrl = "";
      if (selectedFile) {
        const uploadedUrl = await uploadImage(selectedFile);
        if (!uploadedUrl) {
          toast({
            title: "Upload failed",
            description: "Could not upload company logo. Continuing without it.",
            variant: "destructive",
          });
        } else {
          logoUrl = uploadedUrl;
        }
      }

      const { error } = await supabase
        .from("job_ads")
        .insert([
          {
            user_id: user.id,
            company_name: formData.companyName,
            contact_person: formData.contactPerson,
            email: formData.email,
            phone: formData.phone,
            job_position: formData.jobPosition,
            required_skills: formData.requiredSkills,
            required_experience: formData.requiredExperience,
            work_location: formData.workLocation,
            salary: formData.salary,
            job_description: formData.jobDescription,
            logo_url: logoUrl,
          }
        ]);

      if (error) throw error;

      toast({
        title: "Job Ad Posted",
        description: "Your job advertisement has been posted successfully.",
      });
      
      router.push("/jobs/find-job");
      router.refresh();
    } catch (error: any) {
      console.error("Submission error:", error);
      toast({
        title: "Error",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.id]: e.target.value }));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <Link
        href="/jobs/find-employee"
        className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-amber-600 transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Find Employee
      </Link>

      <div className="mb-10">
        <h1 className="text-3xl font-black text-[var(--text-primary)] mb-2">Create Job Advertisement</h1>
        <p className="text-[var(--text-secondary)]">Post a job opening to find the best talent for your company.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 bg-[var(--bg-card)] p-8 rounded-3xl border border-[var(--border)] shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="companyName" className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-amber-600" /> Company Name
            </Label>
            <Input 
              id="companyName" 
              placeholder="e.g. TechHub Somaliland" 
              required 
              value={formData.companyName}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contactPerson" className="flex items-center gap-2">
              <User className="w-4 h-4 text-amber-600" /> Contact Person
            </Label>
            <Input 
              id="contactPerson" 
              placeholder="e.g. Mohamed Ali" 
              required 
              value={formData.contactPerson}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-amber-600" /> Email
            </Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="e.g. hr@techhub.so" 
              required 
              value={formData.email}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone" className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-amber-600" /> Mobile Phone Number
            </Label>
            <Input 
              id="phone" 
              placeholder="e.g. +252 63 XXXXXXX" 
              required 
              value={formData.phone}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="jobPosition" className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-amber-600" /> Job Position
            </Label>
            <Input 
              id="jobPosition" 
              placeholder="e.g. Senior Frontend Developer" 
              required 
              value={formData.jobPosition}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="requiredSkills" className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-amber-600" /> Required Skills
            </Label>
            <Input 
              id="requiredSkills" 
              placeholder="e.g. React, Next.js, TypeScript" 
              required 
              value={formData.requiredSkills}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="requiredExperience" className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-amber-600" /> Required Experience
            </Label>
            <Input 
              id="requiredExperience" 
              placeholder="e.g. 3+ Years" 
              required 
              value={formData.requiredExperience}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="workLocation" className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-600" /> Work Location
            </Label>
            <Input 
              id="workLocation" 
              placeholder="e.g. Hargeisa" 
              required 
              value={formData.workLocation}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="salary" className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-amber-600" /> Salary (Optional)
            </Label>
            <Input 
              id="salary" 
              placeholder="e.g. $1,500 - $2,500" 
              value={formData.salary}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="jobDescription" className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-600" /> Job Description
          </Label>
          <Textarea
            id="jobDescription"
            placeholder="Describe the role, responsibilities, and what you are looking for in a candidate..."
            className="min-h-[150px]"
            required
            value={formData.jobDescription}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-amber-600" /> Company Logo or Photo (Optional)
          </Label>
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-[var(--border)] rounded-xl p-8 text-center hover:border-amber-500 transition-colors cursor-pointer overflow-hidden relative"
          >
            {previewUrl ? (
              <img src={previewUrl} alt="Logo Preview" className="max-h-40 mx-auto rounded-lg object-cover" />
            ) : (
              <>
                <ImageIcon className="w-8 h-8 mx-auto text-[var(--text-secondary)] mb-2" />
                <p className="text-sm text-[var(--text-secondary)]">Click to upload company logo</p>
                <p className="text-xs text-[var(--text-secondary)] mt-1">PNG, JPG up to 5MB</p>
              </>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full py-6 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl transition-all disabled:opacity-50"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" /> Posting...
            </span>
          ) : "Submit Job Advertisement"}
        </Button>
      </form>
    </div>
  );
}
