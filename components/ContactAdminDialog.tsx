"use client";

import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Loader2, Mail, Send } from "lucide-react";

type Errors = { name?: string; email?: string; message?: string };

export default function ContactAdminDialog() {
  const [open, setOpen]       = useState(false);
  const [name, setName]       = useState("");
  const [email, setEmail]     = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors]   = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = (): Errors => {
    const e: Errors = {};
    if (!name.trim())    e.name    = "Name is required";
    if (!email.trim())   e.email   = "Email is required";
    else if (!email.includes("@")) e.email = "Enter a valid email";
    if (!message.trim()) e.message = "Message is required";
    return e;
  };

  const reset = () => {
    setName(""); setEmail(""); setMessage("");
    setErrors({}); setSuccess(false);
  };

  const handleOpenChange = (v: boolean) => {
    setOpen(v);
    if (!v) reset();
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setErrors({});
    setSending(true);
    try {
      const res = await fetch("/api/contact-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setErrors({ message: data?.error || "Failed to send. Please try again." });
        return;
      }
      setSuccess(true);
    } catch {
      setErrors({ message: "Network error. Please try again." });
    } finally {
      setSending(false);
    }
  };

  const inputCls = (key: keyof Errors) =>
    errors[key] ? "border-red-500 focus-visible:ring-red-500" : "";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button className="flex items-center gap-2 text-sm hover:text-amber-400 transition-colors">
          <Mail size={16} />
          Email
        </button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        {success ? (
          <div className="flex flex-col items-center text-center py-8 space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            </div>
            <DialogHeader>
              <DialogTitle className="text-xl">Message Sent!</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">
              Thank you for reaching out. We'll get back to you as soon as possible.
            </p>
            <Button
              className="bg-amber-500 hover:bg-amber-600 text-white"
              onClick={() => handleOpenChange(false)}
            >
              Close
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Contact Us</DialogTitle>
            </DialogHeader>

            <div className="space-y-4 pt-2">
              <div>
                <Label>Name <span className="text-red-500">*</span></Label>
                <Input
                  value={name}
                  onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: undefined })); }}
                  placeholder="Your name"
                  className={inputCls("name")}
                />
                {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
              </div>

              <div>
                <Label>Email <span className="text-red-500">*</span></Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: undefined })); }}
                  placeholder="your@email.com"
                  className={inputCls("email")}
                />
                {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
              </div>

              <div>
                <Label>Message <span className="text-red-500">*</span></Label>
                <Textarea
                  value={message}
                  onChange={(e) => { setMessage(e.target.value); setErrors((p) => ({ ...p, message: undefined })); }}
                  placeholder="Write your message here..."
                  rows={5}
                  className={inputCls("message")}
                />
                {errors.message && <p className="text-xs text-red-500 mt-1">{errors.message}</p>}
              </div>

              <Button
                onClick={handleSubmit}
                disabled={sending}
                className="w-full bg-amber-500 hover:bg-amber-600 text-white"
              >
                {sending
                  ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Sending...</>
                  : <><Send className="w-4 h-4 mr-2" />Send Message</>
                }
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
