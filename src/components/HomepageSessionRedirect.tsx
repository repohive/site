"use client";

import { useEffect } from "react";
import { homepageReturnPath } from "@/lib/homepage-return";
import { PLATFORM_URL, SITE_URL } from "@/lib/urls";

const MARKETING_ORIGIN = "https://repohive.stashdev.com";
const PLATFORM_ORIGIN = "https://platform.repohive.stashdev.com";
const SESSION_ENDPOINT = `${PLATFORM_ORIGIN}/api/v1/auth/me`;
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const NO_USER = "00000000-0000-0000-0000-000000000000";

function object(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function nonzeroId(value: unknown): boolean {
  return typeof value === "string" && UUID.test(value) && value !== NO_USER;
}

function isCookieSession(value: unknown): boolean {
  const session = object(value);
  // A service/dev-auth fallback may return 200 with a zero user UUID.
  if (!session || session.access_token !== null) return false;
  return nonzeroId(object(session.user)?.id) && nonzeroId(object(session.tenant)?.id);
}

export function HomepageSessionRedirect() {
  useEffect(() => {
    const { location } = window;
    if (
      location.origin !== MARKETING_ORIGIN
      || SITE_URL !== MARKETING_ORIGIN
      || PLATFORM_URL !== PLATFORM_ORIGIN
      || location.pathname !== "/"
    ) return;

    const path = homepageReturnPath(location.search);
    if (path === null) return;
    const destination = PLATFORM_ORIGIN + path;
    const startingHref = location.href;
    const controller = new AbortController();
    const abort = () => controller.abort();
    const deadline = window.setTimeout(abort, 2500);
    window.addEventListener("pagehide", abort, { once: true });
    window.addEventListener("popstate", abort, { once: true });

    const pageIsHidden = () => document.visibilityState === "hidden";

    async function checkSession() {
      try {
        if (
          controller.signal.aborted
          || location.href !== startingHref
          || pageIsHidden()
        ) return;
        const response = await fetch(SESSION_ENDPOINT, {
          method: "GET",
          mode: "cors",
          credentials: "include",
          cache: "no-store",
          redirect: "error",
          referrerPolicy: "no-referrer",
          signal: controller.signal,
        });
        const contentType = response.headers.get("content-type")?.split(";", 1)[0]?.trim().toLowerCase();
        if (
          response.status !== 200
          || response.redirected
          || response.url !== SESSION_ENDPOINT
          || contentType !== "application/json"
        ) return;
        if (
          isCookieSession(await response.json())
          && !controller.signal.aborted
          && location.href === startingHref
          && !pageIsHidden()
        ) location.replace(destination);
      } catch {
        // Marketing remains public when session verification is unavailable.
      } finally {
        window.clearTimeout(deadline);
      }
    }

    // Let a cleaned-up mount leave before it can start a credentialed read.
    queueMicrotask(() => { void checkSession(); });
    return () => {
      window.removeEventListener("pagehide", abort);
      window.removeEventListener("popstate", abort);
      window.clearTimeout(deadline);
      abort();
    };
  }, []);

  return null;
}
