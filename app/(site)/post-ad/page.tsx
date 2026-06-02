"use client";

import { useEffect, useState } from "react";
import CreateAdForm from "@/components/dashboard/CreateAdForm";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/lib/LanguageContext";
import { supabase } from "@/api/supabaseClient";
import { Button } from "@/components/ui/Button";
import { Loader2, LogIn } from "lucide-react";
import Link from "next/link";

export default function PostAdPage() {
  const { t, language } = useLanguage();
  const [userId, setUserId] = useState<string | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data?.user?.id ?? null);
      setLoadingAuth(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  if (loadingAuth) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--text-secondary)]" />
      </div>
    );
  }

  if (!userId) {
    const noAccountMessage =
      language === "so"
        ? "Waxaad u baahantahay akoon si aad xayeysiis ku darishid."
        : "You need an account to post an ad. Please create an account or sign in to continue.";

    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-black text-[var(--text-primary)]">{t.postAd.pageTitle}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">{t.postAd.pageSubtitle}</p>
        </div>
        <Card className="border border-[var(--border)]">
          <CardContent className="p-10 flex flex-col items-center text-center space-y-5">
            <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center">
              <LogIn className="w-7 h-7 text-amber-600" />
            </div>
            <p className="text-[var(--text-secondary)] text-sm max-w-sm">{noAccountMessage}</p>
            <Button asChild className="bg-amber-500 hover:bg-amber-600 text-white">
              <Link href="/auth">{t.postAd.createAccount}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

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
