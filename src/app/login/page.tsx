"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Globe, KeyRound, Sparkles, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { saveLoginName, SessionCookies, setCookie } from "@/lib/Session";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");

  const canContinue = useMemo(() => email.trim().length > 3, [email]);

  function completeLogin() {
    setCookie(SessionCookies.auth, "1");
    saveLoginName(name);
    router.push("/onboarding");
  }

  return (
    <div className="min-h-full bg-black text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-5 py-12 sm:px-8">
        <Card className="w-full max-w-md border-white/10 bg-white/3">
          <CardHeader className="space-y-2 pb-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/80">
              <Sparkles className="h-3.5 w-3.5 text-[#00FF41]" />
              Founder Mode Access
            </div>
            <CardTitle className="text-2xl font-semibold tracking-tight">
              Welcome back, Founder
            </CardTitle>
            <div className="text-sm text-white/60">
              Sign in to unlock your personalized tax strategy report.
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-medium text-white/70">Name</div>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-white/40">
                  <UserRound className="h-4 w-4" />
                </div>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Saad"
                  className="h-12 border-white/10 bg-black/40 pl-10 text-white placeholder:text-white/20 focus-visible:ring-[#00FF41]/40"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-white/70">Email (for magic link)</div>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-white/40">
                  <KeyRound className="h-4 w-4" />
                </div>
                <Input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@studio.com"
                  className="h-12 border-white/10 bg-black/40 pl-10 text-white placeholder:text-white/20 focus-visible:ring-[#00FF41]/40"
                />
              </div>
            </div>

            <Button
              disabled={!canContinue}
              onClick={completeLogin}
              className="h-12 w-full bg-[#00FF41] text-black hover:bg-[#00FF41]/90 disabled:opacity-40"
            >
              Send magic link (mock)
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-white/10" />
              <div className="text-xs text-white/40">or</div>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <Button
              variant="secondary"
              onClick={completeLogin}
              className="h-12 w-full border border-white/10 bg-white/5 text-white hover:bg-white/10"
            >
              <Globe className="mr-2 h-4 w-4" />
              Continue with Google (mock)
            </Button>

            <div className="text-xs text-white/45">
              This uses a minimalist mock auth layer (cookie-based) — swap in Clerk later if you want real auth.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

