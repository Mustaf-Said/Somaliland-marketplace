"use client";

import CreateAdForm from "@/components/dashboard/CreateAdForm";
import { Card, CardContent } from "@/components/ui/card";

export default function PostAdPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-black text-[var(--text-primary)]">Post Ad</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Guests and members can submit car, house, land, and other listings. Every ad is reviewed by admin before it becomes public.
        </p>
      </div>

      <Card className="border border-[var(--border)]">
        <CardContent className="p-6">
          <CreateAdForm guestSuccessRedirectUrl="/post-ad/success" />
        </CardContent>
      </Card>
    </div>
  );
}
