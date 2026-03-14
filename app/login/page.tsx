"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Lock, LogIn } from "lucide-react";
import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress"

// TEMP: DEVELOPMENT SITE PROTECTION – remove before production launch
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) throw signInError;

      router.push("/");
      router.refresh(); // Refresh to update server components/middleware state
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">

      <div className="absolute w-[600px] h-[600px] bg-amber-500/20 blur-[120px] rounded-full animate-pulse pointer-events-none"></div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <Card className="w-full max-w-md p-8 shadow-lg border-2">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-amber-500/10 border border-amber-500/30">
              <Lock className="w-6 h-6 text-amber-400" />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-3xl font-semibold text-center mb-3">
            Building Something Great
          </h1>

          {/* Description */}
          <p className="text-neutral-400 text-sm mb-6 leading-relaxed text-center">
            This platform is currently in production and under active development.
            Please sign in to access the development environment.
          </p>
          <div className="flex justify-center gap-2 mt-6">
            <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce"></span>
            <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce delay-150"></span>
            <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce delay-300"></span>
          </div>

          {/*      <div className="mb-8 text-center">
            <div className="mx-auto w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mb-4">
              <Lock className="w-6 h-6 text-amber-600" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Site Protected</h1>
            <p className="text-muted-foreground">
              Please log in to access the development site.
            </p>
          </div> */}

          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <Input
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white"
            >
              <LogIn className="w-4 h-4 mr-2" />
              {isLoading ? "Checking access..." : "Enter Site"}
            </Button>
          </form>

          {/* Progress */}
          <div className="mt-6">
            <p className="text-xs text-neutral-500 mb-1">
              Development Progress – 75%
            </p>
            <Progress value={75} className="w-full shadow-inner" />
          </div>

          <p className="text-xs text-neutral-500 mt-3 text-center">
            Launching soon — we are confident it will exceed expectations.
          </p>
        </Card>
      </motion.div>
    </div >
  );
}
