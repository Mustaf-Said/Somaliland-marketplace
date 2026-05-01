"use client";

import CreateAdForm from "@/components/dashboard/CreateAdForm";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/lib/LanguageContext";

export default function PostAdPage() {
  const { t } = useLanguage();
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-black text-[var(--text-primary)]">{t.postAd.pageTitle}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          {t.postAd.pageSubtitle}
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
