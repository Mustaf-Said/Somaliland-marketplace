"use client";

import { useState } from "react";
import { Mail, Send, User, Loader2, Briefcase, MapPin } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";

type ContactCandidateDialogProps = {
  seeker: {
    id: number;
    fullName: string;
    email: string;
    jobTitle: string;
    location: string;
  };
};

export default function ContactCandidateDialog({ seeker }: ContactCandidateDialogProps) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    message: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData((current) => ({ ...current, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.fullName.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast({
        title: "Missing required fields",
        description: "Please fill in your name, email, and message before sending.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const payload = new FormData();
      payload.append("seekerId", String(seeker.id));
      payload.append("fullName", formData.fullName);
      payload.append("email", formData.email);
      payload.append("message", formData.message);

      const response = await fetch("/api/contact-candidate", {
        method: "POST",
        body: payload,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not send message.");
      }

      toast({
        title: "Message sent",
        description: "Your message has been sent to the candidate by email.",
      });

      setFormData({
        fullName: "",
        email: "",
        message: "",
      });
      setOpen(false);
    } catch (error: any) {
      toast({
        title: "Message failed",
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
        <Button className="w-full mt-0 bg-amber-600 text-white hover:bg-amber-700">
          Send Email
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Contact candidate</DialogTitle>
          <DialogDescription>
            Send a message directly to the candidate by email using MailerSend.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4 text-sm text-[var(--text-secondary)] space-y-2">
          <div className="flex items-center gap-2 text-[var(--text-primary)] font-semibold">
            <User className="w-4 h-4 text-amber-600" />
            {seeker.fullName}
          </div>
          <div className="flex flex-wrap gap-4">
            <span className="flex items-center gap-1.5">
              <Briefcase className="w-4 h-4" />
              {seeker.jobTitle}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              {seeker.location}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Mail className="w-4 h-4" />
            Sendes to {seeker.email}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fullName" className="flex items-center gap-2">
                <User className="w-4 h-4 text-amber-600" /> Your name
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
                <Mail className="w-4 h-4 text-amber-600" /> Your email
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
            <Label htmlFor="message" className="flex items-center gap-2">
              <Send className="w-4 h-4 text-amber-600" /> Message
            </Label>
            <Textarea
              id="message"
              placeholder="Write your message to the candidate..."
              className="min-h-[180px]"
              required
              value={formData.message}
              onChange={handleChange}
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full py-6 bg-amber-600 text-white hover:bg-amber-700"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" /> Sending message...
              </span>
            ) : (
              "Send Email"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}