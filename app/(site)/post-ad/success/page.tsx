"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/lib/LanguageContext";

export default function PostAdSuccessPage() {
  const { t } = useLanguage();
  const p = t.postAd;

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-8 text-center">
        <div className="flex justify-center mb-3">
          <Badge className="bg-amber-100 text-amber-800 border-0">{p.successBadge}</Badge>
        </div>
        <CheckCircle2 className="w-14 h-14 mx-auto text-emerald-500" />
        <h1 className="text-3xl font-black text-[var(--text-primary)] mt-4">{p.successTitle}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-3 max-w-xl mx-auto">{p.successDesc}</p>
        <p className="text-xs text-[var(--text-secondary)] mt-2">{p.successReview}</p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild className="bg-amber-500 hover:bg-amber-600 text-white">
            <Link href="/post-ad">{p.postAnother}</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/auth">{p.createAccount}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
