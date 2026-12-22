const HOME = "/dashboard";

/** null means stay on the public site without checking a session. */
export function homepageReturnPath(search: string): string | null {
  const params = new URLSearchParams(search);
  if (params.getAll("redirect").includes("false")) return null;

  // Match Platform's precedence. A bad or repeated r must not revive a legacy next.
  const values = params.getAll(params.has("r") ? "r" : "next");
  if (values.length !== 1) return HOME;
  const [target] = values;
  if (!target || target.length > 8192 || /[\u0000-\u0020\u007f\\#]/.test(target)
    || /%(?![a-f\d]{2})/i.test(target)) return HOME;

  // Only workspace paths and the exact setup alias can originate on Site.
  // Decode segments for validation only, retaining query bytes and repeated keys.
  const path = target.split("?", 1)[0];
  if (path === HOME || path === "/setup") return target;
  if (!path.startsWith(HOME + "/")) return HOME;
  try {
    for (const part of path.split("/").slice(2)) {
      const segment = decodeURIComponent(part);
      if (!segment || segment === "." || segment === ".." ||
          /[\u0000-\u0020\u007f\\/%?#]/.test(segment)) return HOME;
    }
  } catch {
    return HOME;
  }
  return target;
}
