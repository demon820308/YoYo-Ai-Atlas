import { cookies } from "next/headers";
import { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "comfy_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "comfy-admin";
}

function getSessionSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || `secret:${getAdminPassword()}`;
}

async function signPayload(payload: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(getSessionSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function createAdminSessionToken(): Promise<string> {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = `admin.${exp}`;
  const sig = await signPayload(payload);
  return `${payload}.${sig}`;
}

export async function verifyAdminSessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "admin") return false;
  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || exp <= Date.now()) return false;
  const payload = `${parts[0]}.${parts[1]}`;
  const expected = await signPayload(payload);
  return timingSafeEqualStr(parts[2], expected);
}

export async function isAdminSessionValid(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export async function isAdminAuthorized(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (await verifyAdminSessionToken(token)) return true;
  const headerKey = req.headers.get("x-admin-password");
  if (headerKey && timingSafeEqualStr(headerKey, getAdminPassword())) return true;
  return false;
}
