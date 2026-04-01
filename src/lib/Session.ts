export type FounderProfession = "SDE" | "Creative" | "Consultant";

export type FounderProfile = {
  name: string;
  profession: FounderProfession;
  digital95: boolean;
  city: string;
};

const PROFILE_KEY = "sf_profile_v1";
const LOGIN_NAME_KEY = "sf_login_name_v1";

export const SessionCookies = {
  auth: "sf_auth",
  onboarded: "sf_onboarded",
} as const;

export function setCookie(name: string, value: string, days = 365) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Expires=${expires}; Path=/; SameSite=Lax`;
}

export function clearCookie(name: string) {
  document.cookie = `${encodeURIComponent(name)}=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/; SameSite=Lax`;
}

export function saveProfile(profile: FounderProfile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function loadProfile(): FounderProfile | null {
  const raw = localStorage.getItem(PROFILE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as FounderProfile;
    if (!parsed?.name || !parsed?.profession || typeof parsed.digital95 !== "boolean" || !parsed?.city) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearProfile() {
  localStorage.removeItem(PROFILE_KEY);
}

export function saveLoginName(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return;
  localStorage.setItem(LOGIN_NAME_KEY, trimmed);
}

export function loadLoginName(): string | null {
  const v = localStorage.getItem(LOGIN_NAME_KEY);
  if (!v) return null;
  const t = v.trim();
  return t.length ? t : null;
}

export function clearLoginName() {
  localStorage.removeItem(LOGIN_NAME_KEY);
}

