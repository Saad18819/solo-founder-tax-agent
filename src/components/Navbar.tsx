"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { clearCookie, clearProfile, loadProfile, SessionCookies } from "@/lib/Session";

export function Navbar() {
  const router = useRouter();
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    const p = loadProfile();
    setName(p?.name ?? null);
  }, []);

  const initials = useMemo(() => {
    if (!name) return "F";
    const parts = name.trim().split(/\s+/).slice(0, 2);
    const letters = parts.map((p) => p[0]?.toUpperCase()).filter(Boolean);
    return letters.join("") || "F";
  }, [name]);

  function logout() {
    clearCookie(SessionCookies.auth);
    clearCookie(SessionCookies.onboarded);
    clearProfile();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="sticky top-0 z-30 border-b border-white/10 bg-black/70 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 text-[#00FF41]">
            <UserRound className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-tight">Solo-Founder Tax Agent</div>
            <div className="text-xs text-white/50">
              {name ? `Welcome, ${name}` : "Welcome, Founder"}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 sm:flex">
            <div className="text-xs text-white/60">Profile</div>
            <div className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 text-xs font-semibold text-white/90">
              {initials}
            </div>
          </div>
          <Button
            variant="secondary"
            onClick={logout}
            className="border border-white/10 bg-white/5 text-white hover:bg-white/10"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
}

