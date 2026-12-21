import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "RepoHive — maintenance bots for your GitHub repos, on RepoHive Cloud or Self-Hosted";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F7F5F0",
          color: "#141413",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <svg width="56" height="56" viewBox="0 0 32 32">
            <polygon points="20.43,9.36 23.96,15.49 29.86,15.49 29.86,8.00 23.37,4.26" fill="#181816" />
            <polygon points="16.00,0.00 9.52,3.74 12.46,8.85 19.54,8.85 22.48,3.74" fill="#181816" />
            <polygon points="8.63,4.26 2.14,8.00 2.14,15.49 8.04,15.49 11.57,9.36" fill="#181816" />
            <polygon points="2.14,16.51 2.14,24.00 8.63,27.74 11.57,22.64 8.04,16.51" fill="#181816" />
            <polygon points="9.52,28.26 16.00,32.00 22.48,28.26 19.54,23.15 12.46,23.15" fill="#181816" />
            <polygon points="23.37,27.74 29.86,24.00 29.86,16.51 23.96,16.51 20.43,22.64" fill="#181816" />
            <polygon points="23.04,16.00 19.52,9.90 12.48,9.90 8.96,16.00 12.48,22.10 19.52,22.10" fill="#C23E1B" />
          </svg>
          <span style={{ fontSize: "30px", fontWeight: 700, letterSpacing: "-0.02em" }}>
            RepoHive
          </span>
          <span
            style={{
              marginLeft: "auto",
              fontSize: "18px",
              color: "#52514C",
              border: "1px solid #DDD8CC",
              padding: "6px 14px",
              borderRadius: "999px",
            }}
          >
            repohive.stashdev.com
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "64px",
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              maxWidth: "960px",
            }}
          >
            Seven autonomous bots keeping your codebase green.
          </div>
          <div style={{ fontSize: "26px", color: "#52514C", maxWidth: "880px" }}>
            Triage, fix, review, rebase, bump dependencies, plan, and build inside
            zero-credential sandboxes with deterministic GitHub Write Gates.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "16px",
            fontSize: "18px",
            color: "#F7F5F0",
          }}
        >
          <div style={{ background: "#181816", padding: "10px 18px", borderRadius: "8px" }}>
            Zero credentials in sandboxes
          </div>
          <div style={{ background: "#C23E1B", padding: "10px 18px", borderRadius: "8px" }}>
            Policy pinned to base_sha
          </div>
          <div style={{ background: "#181816", padding: "10px 18px", borderRadius: "8px" }}>
            Self-hosted MIT &amp; Cloud
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
