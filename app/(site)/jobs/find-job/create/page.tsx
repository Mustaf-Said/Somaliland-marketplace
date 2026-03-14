"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Briefcase, MapPin, User, Mail, GraduationCap, Info, Image as ImageIcon, ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/api/supabaseClient";

export default function CreateJobSeekerAdPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    jobTitle: "",
    location: "",
    experience: "",
    skills: "",
    info: "",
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
          description: "Please sign in to post an advertisement.",
          variant: "destructive",
        });
        router.push("/auth");
        return;
      }

      let photoUrl = "";
      if (selectedFile) {
        const uploadedUrl = await uploadImage(selectedFile);
        if (!uploadedUrl) {
          toast({
            title: "Upload failed",
            description: "Could not upload your photo. Continuing without it.",
            variant: "destructive",
          });
        } else {
          photoUrl = uploadedUrl;
        }
      }

      const { error } = await supabase
        .from("job_seeker_ads")
        .insert([
          {
            user_id: user.id,
            full_name: formData.fullName,
            email: formData.email,
            job_title: formData.jobTitle,
            skills: formData.skills,
            years_of_experience: formData.experience,
            preferred_location: formData.location,
            additional_info: formData.info,
            photo_url: photoUrl,
          }
        ]);

      if (error) throw error;

      toast({
        title: "Advertisement Created",
        description: "Your job seeker advertisement has been posted successfully.",
      });
      
      router.push("/jobs/find-employee");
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
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Link
        href="/jobs/find-job"
        className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-amber-600 transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Find Job
      </Link>

      <div className="mb-10">
        <h1 className="text-3xl font-black text-[var(--text-primary)] mb-2">Create Job Seeker Ad</h1>
        <p className="text-[var(--text-secondary)]">Tell employers about yourself and what kind of role you are looking for.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 bg-[var(--bg-card)] p-8 rounded-3xl border border-[var(--border)] shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="fullName" className="flex items-center gap-2">
              <User className="w-4 h-4 text-amber-600" /> Full Name
            </Label>
            <Input 
              id="fullName" 
              placeholder="e.g. Ahmed Jama" 
              required 
              value={formData.fullName}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-amber-600" /> Email Address
            </Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="e.g. ahmed@example.com" 
              required 
              value={formData.email}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="jobTitle" className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-amber-600" /> Position Wanted
            </Label>
            <Input 
              id="jobTitle" 
              placeholder="e.g. Senior Accountant" 
              required 
              value={formData.jobTitle}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="location" className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-600" /> Preferred Location
            </Label>
            <Input 
              id="location" 
              placeholder="e.g. Hargeisa or Remote" 
              required 
              value={formData.location}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="experience" className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-amber-600" /> Years of Experience
            </Label>
            <Input 
              id="experience" 
              placeholder="e.g. 5 Years" 
              required 
              value={formData.experience}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="skills" className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-amber-600" /> Skills
            </Label>
            <Input 
              id="skills" 
              placeholder="e.g. React, Node.js, SQL" 
              required 
              value={formData.skills}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="info" className="flex items-center gap-2">
            <Info className="w-4 h-4 text-amber-600" /> Additional Information / About You
          </Label>
          <Textarea
            id="info"
            placeholder="Tell employers more about your background and what you bring to the table..."
            className="min-h-[150px]"
            required
            value={formData.info}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-amber-600" /> Profile Photo (Optional)
          </Label>
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-[var(--border)] rounded-xl p-8 text-center hover:border-amber-500 transition-colors cursor-pointer overflow-hidden relative"
          >
            {previewUrl ? (
              <img src={previewUrl} alt="Preview" className="max-h-40 mx-auto rounded-lg object-cover" />
            ) : (
              <>
                <ImageIcon className="w-8 h-8 mx-auto text-[var(--text-secondary)] mb-2" />
                <p className="text-sm text-[var(--text-secondary)]">Click to upload or drag and drop</p>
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
          ) : "Submit Advertisement"}
        </Button>
      </form>
    </div>
  );
}
