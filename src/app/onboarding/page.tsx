"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Building2, Check, MapPin, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { FounderProfession, FounderProfile } from "@/lib/Session";
import { loadLoginName, SessionCookies, saveProfile, setCookie } from "@/lib/Session";

type Step = 1 | 2 | 3;

function ProfessionPill({
  value,
  selected,
  onSelect,
}: {
  value: FounderProfession;
  selected: boolean;
  onSelect: (v: FounderProfession) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      className={[
        "flex-1 rounded-lg border px-3 py-3 text-left text-sm transition-colors",
        selected
          ? "border-[#00FF41]/40 bg-[#00FF41]/10 text-white"
          : "border-white/10 bg-black/30 text-white/70 hover:bg-white/5",
      ].join(" ")}
    >
      <div className="font-medium">{value}</div>
      <div className="mt-1 text-xs text-white/45">
        {value === "SDE"
          ? "Software / product builder"
          : value === "Creative"
            ? "Designer / writer / creator"
            : "Advisory / coaching / services"}
      </div>
    </button>
  );
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);

  const [name, setName] = useState("");
  const [profession, setProfession] = useState<FounderProfession>("SDE");
  const [digital95, setDigital95] = useState(true);
  const [city, setCity] = useState("");

  useEffect(() => {
    const n = loadLoginName();
    if (n && !name.trim()) setName(n);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const canNext = useMemo(() => {
    if (step === 1) return name.trim().length >= 2 && !!profession;
    if (step === 2) return true;
    if (step === 3) return city.trim().length >= 2;
    return false;
  }, [step, name, profession, city]);

  function next() {
    if (!canNext) return;
    if (step === 1) return setStep(2);
    if (step === 2) return setStep(3);

    const profile: FounderProfile = {
      name: name.trim(),
      profession,
      digital95,
      city: city.trim(),
    };
    saveProfile(profile);
    setCookie(SessionCookies.onboarded, "1");
    router.push("/");
  }

  function back() {
    if (step === 1) return router.push("/login");
    if (step === 2) return setStep(1);
    if (step === 3) return setStep(2);
  }

  return (
    <div className="min-h-full bg-black text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-5 py-12 sm:px-8">
        <Card className="w-full max-w-2xl border-white/10 bg-white/3">
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/80">
                <Sparkles className="h-3.5 w-3.5 text-[#00FF41]" />
                Personalized onboarding
              </div>
              <Badge className="bg-white/10 text-white/80 hover:bg-white/10">
                Step {step} / 3
              </Badge>
            </div>
            <CardTitle className="text-xl font-semibold tracking-tight">
              Let’s set up your dashboard
            </CardTitle>
            <div className="text-sm text-white/60">
              Takes ~30 seconds. You can change this later.
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {step === 1 ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-medium text-white/70">What’s your name?</div>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-white/40">
                      <Building2 className="h-4 w-4" />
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
                  <div className="text-xs font-medium text-white/70">What do you do?</div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <ProfessionPill
                      value="SDE"
                      selected={profession === "SDE"}
                      onSelect={setProfession}
                    />
                    <ProfessionPill
                      value="Creative"
                      selected={profession === "Creative"}
                      onSelect={setProfession}
                    />
                    <ProfessionPill
                      value="Consultant"
                      selected={profession === "Consultant"}
                      onSelect={setProfession}
                    />
                  </div>
                </div>
              </div>
            ) : step === 2 ? (
              <div className="space-y-4">
                <div className="text-sm text-white/70">
                  Did you earn more than <span className="text-white">95%</span> of your income digitally?
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setDigital95(true)}
                    className={[
                      "rounded-lg border px-4 py-4 text-left transition-colors",
                      digital95
                        ? "border-[#00FF41]/40 bg-[#00FF41]/10"
                        : "border-white/10 bg-black/30 hover:bg-white/5",
                    ].join(" ")}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-medium">Yes</div>
                      {digital95 ? <Check className="h-4 w-4 text-[#00FF41]" /> : null}
                    </div>
                    <div className="mt-1 text-xs text-white/50">
                      Helps qualify 44ADA up to ₹75L receipts.
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDigital95(false)}
                    className={[
                      "rounded-lg border px-4 py-4 text-left transition-colors",
                      !digital95
                        ? "border-amber-400/30 bg-amber-400/5"
                        : "border-white/10 bg-black/30 hover:bg-white/5",
                    ].join(" ")}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-medium">No</div>
                      {!digital95 ? <Check className="h-4 w-4 text-amber-200" /> : null}
                    </div>
                    <div className="mt-1 text-xs text-white/50">
                      We’ll still estimate, but 44ADA eligibility is not assumed.
                    </div>
                  </button>
                </div>

                <div className="rounded-lg border border-white/10 bg-black/20 p-3 text-xs text-white/55">
                  This toggle only affects the 44ADA eligibility flag and messaging. Calculations remain “fast-estimate” mode.
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-sm text-white/70">Which city are you building from?</div>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-white/40">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <Input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., Bengaluru"
                    className="h-12 border-white/10 bg-black/40 pl-10 text-white placeholder:text-white/20 focus-visible:ring-[#00FF41]/40"
                  />
                </div>
                <div className="rounded-lg border border-white/10 bg-black/20 p-3 text-xs text-white/55">
                  Used only for personalization in your PDF report.
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-2">
              <Button
                variant="secondary"
                onClick={back}
                className="h-11 border border-white/10 bg-white/5 text-white hover:bg-white/10"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Button
                disabled={!canNext}
                onClick={next}
                className="h-11 bg-[#00FF41] text-black hover:bg-[#00FF41]/90 disabled:opacity-40"
              >
                {step === 3 ? "Finish" : "Continue"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

