"use client";

import { MessageCircle, Facebook, Twitter } from "lucide-react";
import ContactAdminDialog from "@/components/ContactAdminDialog";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createPageUrl } from "@/utils";
import { supabase } from "@/api/supabaseClient";
import {
  Home, ShoppingBag, Briefcase, CloudSun,
  User, LogOut, Menu, X, ChevronDown, Sun, Moon,
  LayoutDashboard, Shield, PlusCircle,
  Newspaper,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import Image from "next/image";
import { PresenceProvider } from "@/lib/PresenceContext";
import { LanguageProvider, useLanguage, type Lang } from "@/lib/LanguageContext";
import AppDownloadBanner from "@/components/AppDownloadBanner";

// ─── Inner layout (needs access to language context) ────────────────────────

function SiteLayoutInner({ children }: { children: ReactNode }) {
  const { lang, setLang, t } = useLanguage();

  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const pathname = usePathname();

  const pathSegment = pathname === "/" ? "Home" : pathname.replace(/^\//, "").split("/")[0];

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async (currentUser: any) => {
      if (!currentUser) {
        setProfile(null);
        setIsLoadingProfile(false);
        setProfileError(null);
        return;
      }

      setIsLoadingProfile(true);
      setProfileError(null);

      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("id, full_name, role, email")
          .eq("id", currentUser.id)
          .single();

        if (error || !data) {
          console.warn("⚠️ User authenticated but profile not found:", currentUser.email);
          setProfileError(t.profile.notMember);
          await supabase.auth.signOut();
          if (isMounted) {
            setUser(null);
            setProfile(null);
          }
          setIsLoadingProfile(false);
          return;
        }

        if (isMounted) {
          /*   console.log("✅ Profile loaded:", data.full_name, `(${data.role})`); */
          setProfile(data);
        }
      } catch (err) {
        console.error("Profile load error:", err);
        setProfileError(t.profile.loadError);
        await supabase.auth.signOut();
        if (isMounted) {
          setUser(null);
          setProfile(null);
        }
      } finally {
        if (isMounted) {
          setIsLoadingProfile(false);
        }
      }
    };

    const loadUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!isMounted) return;
      if (error) {
        setUser(null);
        setProfile(null);
        setIsLoadingProfile(false);
        return;
      }
      setUser(data.user || null);
      await loadProfile(data.user);
    };

    loadUser();
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      loadProfile(session?.user || null);
    });

    return () => {
      isMounted = false;
      window.removeEventListener("scroll", handleScroll);
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const navItems = [
    { label: t.nav.home, page: "Home", icon: Home },
    { label: t.nav.weather, page: "Weather", icon: CloudSun },
    { label: t.nav.postAd, page: "PostAd", icon: PlusCircle },
    {
      label: t.nav.marketplace, icon: ShoppingBag, children: [
        { label: t.nav.marketplaceCars, page: "MarketplaceCars" },
        { label: t.nav.marketplaceHouses, page: "MarketplaceHouses" },
        { label: t.nav.marketplaceLand, page: "MarketplaceLand" },
        { label: t.nav.marketplaceOther, page: "MarketplaceOther" },
      ],
    },
    {
      label: t.nav.jobs, icon: Briefcase, children: [
        { label: t.nav.findJob, page: "Jobs/FindJob" },
        { label: t.nav.findEmployee, page: "Jobs/FindEmployee" },
      ],
    },
  ];

  const isActive = (page: string) => page.toLowerCase() === pathSegment.toLowerCase();

  const otherLang: Lang = lang === "so" ? "en" : "so";

  return (
    <PresenceProvider userId={user?.id || null}>
      <div className={`min-h-screen ${darkMode ? "dark" : ""}`}>
        <style>{`
        :root {
          --bg-primary: #ffffff;
          --bg-secondary: #f8fafc;
          --bg-card: #ffffff;
          --text-primary: #0f172a;
          --text-secondary: #64748b;
          --accent: #f59e0b;
          --accent-hover: #d97706;
          --border: #e2e8f0;
          --navy: #0f172a;
          --navy-light: #1e293b;
        }
        .dark {
          --bg-primary: #0f172a;
          --bg-secondary: #1e293b;
          --bg-card: #1e293b;
          --text-primary: #f8fafc;
          --text-secondary: #94a3b8;
          --border: #334155;
        }
      `}</style>

        <div className="bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen transition-colors duration-300">
          {profileError && (
            <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 px-4 py-3 shadow-md">
              <div className="max-w-7xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <p className="text-sm font-medium text-red-800 dark:text-red-200">{profileError}</p>
                </div>
                <button
                  onClick={() => setProfileError(null)}
                  className="text-red-500 hover:text-red-700 dark:hover:text-red-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ── Top bar ── */}
          <div className="bg-[var(--navy)] text-white/80 text-xs py-2 px-4">
            <div className="max-w-7xl mx-auto flex justify-between items-center">
              <span suppressHydrationWarning>
                {mounted
                  ? new Date().toLocaleDateString("en-US", {
                    weekday: "long", year: "numeric", month: "long", day: "numeric",
                  })
                  : ""}
              </span>
              <div className="flex items-center gap-4">
                {/* Language toggle – desktop only */}
                <button
                  onClick={() => setLang(otherLang)}
                  className="hidden lg:flex items-center gap-1 hover:text-[var(--accent)] transition-colors font-semibold tracking-wide uppercase text-[11px]"
                  title={otherLang === "en" ? "Switch to English" : "U beddel Soomaali"}
                >
                  {otherLang.toUpperCase()}
                </button>

                {/* Dark mode toggle – desktop only */}
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="hidden lg:block hover:text-[var(--accent)] transition-colors"
                >
                  {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                </button>

                <span>
                  {t.topBar.welcome},{" "}
                  {profile?.full_name ? profile.full_name : t.topBar.guest}
                  {/*  {profile?.role && ` (${profile.role})`} */}
                </span>
              </div>
            </div>
          </div>

          {/* ── Header ── */}
          <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? "bg-[var(--bg-primary)]/95 backdrop-blur-xl shadow-lg" : "bg-[var(--bg-primary)] shadow-sm"}`}>
            <div className="max-w-7xl mx-auto px-4">
              <div className="flex items-center justify-between h-12 md:h-14 lg:h-16">
                <Link href={createPageUrl("Home")} className="flex items-center h-full">
                  <Image
                    src="/logo2.png"
                    width={200}
                    height={100}
                    className="h-10 sm:h-12 md:h-16 lg:h-20 w-auto object-contain"
                    style={{
                      width: 'auto',
                    }}
                    priority
                    alt="Sahal Logo"
                  />
                </Link>

                <nav className="hidden lg:flex items-center gap-1">
                  {navItems.map((item) =>
                    item.children ? (
                      <DropdownMenu key={item.label}>
                        <DropdownMenuTrigger className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-all">
                          <item.icon className="w-4 h-4" />
                          {item.label}
                          <ChevronDown className="w-3.5 h-3.5" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-48">
                          {item.children.map((child) => (
                            <DropdownMenuItem key={child.page} asChild>
                              <Link href={createPageUrl(child.page)} className="cursor-pointer">
                                {child.label}
                              </Link>
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ) : (
                      <Link
                        key={item.page}
                        href={createPageUrl(item.page!)}
                        className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${isActive(item.page!)
                          ? "text-amber-600 bg-amber-50 dark:bg-amber-500/10"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                          }`}
                      >
                        <item.icon className="w-4 h-4" />
                        {item.label}
                      </Link>
                    )
                  )}
                </nav>

                <div className="flex items-center gap-2">
                  {user && profile?.role?.toLowerCase().trim() === "admin" && (
                    <Link href={createPageUrl("AdminPanel")}>
                      <Button
                        variant="ghost"
                        size="icon"
                        title={t.user.adminPanel}
                        className="text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/10"
                      >
                        <Shield className="w-4.5 h-4.5" />
                      </Button>
                    </Link>
                  )}

                  {user ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="relative">
                          <User className="w-4.5 h-4.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56">
                        <div className="px-3 py-2">
                          <p className="text-sm font-semibold">{profile?.full_name || "User"}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link href={createPageUrl("Dashboard")} className="cursor-pointer">
                            <LayoutDashboard className="w-4 h-4 mr-2" />
                            {t.user.dashboard}
                          </Link>
                        </DropdownMenuItem>
                        {profile?.role?.toLowerCase().trim() === "admin" && (
                          <DropdownMenuItem asChild>
                            <Link href={createPageUrl("AdminPanel")} className="cursor-pointer">
                              <Shield className="w-4 h-4 mr-2" />
                              {t.user.adminPanel}
                            </Link>
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => supabase.auth.signOut()}
                          className="text-red-600 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4 mr-2" />
                          {t.user.signOut}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <Button
                      variant="ghost"
                      size="icon"
                      title={t.user.signIn}
                      className="text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/10"
                      onClick={() => {
                        window.location.href = "/auth";
                      }}
                    >
                      <User className="w-4.5 h-4.5" />
                    </Button>
                  )}

                  <Button
                    variant="ghost"
                    size="icon"
                    className="lg:hidden"
                    onClick={() => setMobileOpen(!mobileOpen)}
                  >
                    {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                  </Button>
                </div>
              </div>
            </div>

            {/* ── Mobile menu ── */}
            {mobileOpen && (
              <div className="lg:hidden border-t border-[var(--border)] bg-[var(--bg-primary)] animate-in slide-in-from-top-2">
                <div className="px-4 py-4 space-y-1">
                  {navItems.map((item) =>
                    item.children ? (
                      <div key={item.label}>
                        <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                          {item.label}
                        </p>
                        {item.children.map((child) => (
                          <Link
                            key={child.page}
                            href={createPageUrl(child.page)}
                            onClick={() => setMobileOpen(false)}
                            className="block px-6 py-2.5 text-sm rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <Link
                        key={item.page}
                        href={createPageUrl(item.page!)}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-2 px-3 py-2.5 text-sm rounded-lg transition-colors ${isActive(item.page!)
                          ? "bg-amber-50 text-amber-600"
                          : "hover:bg-[var(--bg-secondary)]"
                          }`}
                      >
                        <item.icon className="w-4 h-4" />
                        {item.label}
                      </Link>
                    )
                  )}

                  {/* Language & dark mode toggles */}
                  <div className="border-t border-[var(--border)] mt-2 pt-3 flex items-center gap-3 px-3">
                    <button
                      onClick={() => setLang(otherLang)}
                      className="flex items-center gap-2 flex-1 py-2.5 text-sm font-semibold rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
                    >
                      {otherLang.toUpperCase() === "EN" ? "Switch to English" : "U beddel Soomaali"}
                      <span className="ml-auto text-xs uppercase tracking-wide text-amber-600 font-bold">
                        {otherLang.toUpperCase()}
                      </span>
                    </button>
                    <button
                      onClick={() => setDarkMode(!darkMode)}
                      className="p-2.5 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
                    >
                      {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </header>

          <main className="min-h-[calc(100vh-200px)]">
            {children}
          </main>

          {/* ── Footer ── */}
          <footer className="bg-[var(--navy)] text-white/70 mt-6">
            <div className="max-w-7xl mx-auto px-4 py-12">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <div>
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-amber-600 rounded-lg flex items-center justify-center">
                      <Newspaper className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-white text-lg font-black">
                      <Link href="/" className="hover:text-amber-400 transition-colors">
                        Sahal
                      </Link>
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed">{t.footer.description}</p>
                </div>

                <div>
                  <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">
                    {t.footer.marketplace}
                  </h4>
                  <div className="space-y-2">
                    <Link href={createPageUrl("MarketplaceCars")} className="block text-sm hover:text-amber-400 transition-colors">
                      {t.nav.marketplaceCars}
                    </Link>
                    <Link href={createPageUrl("MarketplaceHouses")} className="block text-sm hover:text-amber-400 transition-colors">
                      {t.nav.marketplaceHouses}
                    </Link>
                    <Link href={createPageUrl("MarketplaceLand")} className="block text-sm hover:text-amber-400 transition-colors">
                      {t.nav.marketplaceLand}
                    </Link>
                    <Link href={createPageUrl("MarketplaceOther")} className="block text-sm hover:text-amber-400 transition-colors">
                      {t.nav.marketplaceOther}
                    </Link>
                  </div>
                </div>

                <div>
                  <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">
                    {t.footer.contactUs}
                  </h4>
                  <div className="space-y-2">
                    <a
                      href="https://wa.me/+46722889588"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm hover:text-green-400 transition-colors"
                    >
                      <MessageCircle size={16} />
                      WhatsApp
                    </a>
                    <ContactAdminDialog />
                    {/*   <a
                      href="https://www.facebook.com/profile.php?id=61570746329031"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm hover:text-blue-500 transition-colors"
                    >
                      <Facebook size={16} />
                      Facebook
                    </a> */}
                    <a
                      href="https://x.com/MR4273083817955"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-all"
                    >
                      <Twitter size={16} />
                      X (Twitter)
                    </a>
                  </div>
                </div>

                <div>
                  <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">
                    {t.footer.safetyTips}
                  </h4>
                  <div className="space-y-2">
                    <span>{t.footer.safetyTip1}<br /></span>
                    <span>{t.footer.safetyTip2}<br /></span>
                    <span>{t.footer.safetyTip3}</span>
                  </div>
                </div>
              </div>

              <AppDownloadBanner />

              <div className="flex flex-row justify-between border-t border-white/10 mt-10 pt-6 text-xs">
                <div>
                  © {new Date().getFullYear()}{" "}
                  <Link
                    href="https://raygalroyal.com/"
                    target="_blank"
                    className="hover:text-amber-400 font-bold"
                  >
                    RaygalRoyal.
                  </Link>{" "}
                  {t.footer.rights}
                </div>
                <div className="flex flex-row space-x-3">
                  <Link href="/about" className="block text-sm hover:text-amber-400 transition-colors">
                    {t.footer.aboutUs}
                  </Link>
                  <Link href="/terms" className="block text-sm hover:text-amber-400 transition-colors">
                    {t.footer.terms}
                  </Link>
                  <Link href="/privacy" className="block text-sm hover:text-amber-400 transition-colors">
                    {t.footer.privacy}
                  </Link>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </PresenceProvider>
  );
}

// ─── Root export wraps everything in the LanguageProvider ────────────────────

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <SiteLayoutInner>{children}</SiteLayoutInner>
    </LanguageProvider>
  );
}
