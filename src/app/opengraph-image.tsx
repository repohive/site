import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "RepoHive — Autonomous Multi-Bot Codebase Maintenance";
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
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "10px",
              backgroundColor: "#181816",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#C23E1B",
              fontSize: "26px",
              fontWeight: 700,
            }}
          >
            ⬡
          </div>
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
