export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "https://repohive.stashdev.com";

export const PLATFORM_URL =
  process.env.NEXT_PUBLIC_PLATFORM_URL?.replace(/\/+$/, "") || "https://platform.repohive.stashdev.com";

export const DOCS_URL =
  process.env.NEXT_PUBLIC_DOCS_URL?.replace(/\/+$/, "") || "https://docs.repohive.stashdev.com";

export const CONTACT_API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  `${PLATFORM_URL}/api/v1/public/contact`;
