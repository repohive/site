const ARCH_STEPS = [
  {
    title: "1. GitHub Webhook Event",
    detail: "issue_comment (/fix) · pull_request · check_suite · HMAC-SHA256 verified",
    box: "border-[#3b3a34] bg-[#22221f]",
    title_color: "text-[#f7f5f0]",
    sub_color: "text-[#a8a296]",
  },
  {
    title: "2. FastAPI Control Plane + Base-Commit Policy Gate",
    detail: "Reads .agents/policy.json at base_sha · Temporal workflow · Postgres RLS",
    box: "border-[#3b3a34] bg-[#22221f]",
    title_color: "text-[#f7f5f0]",
    sub_color: "text-[#a8a296]",
  },
  {
    title: "3. Zero-Credential Sandbox (Docker / ECS Fargate / E2B)",
    detail: "Clone token wiped · Allowlisted egress · Runs verify cmds via LiteLLM",
    box: "border-dashed border-[#c23e1b] bg-[#261c18]",
    title_color: "text-[#fbd5c8]",
    sub_color: "text-[#d6b4a8]",
  },
  {
    title: "4. Trusted GitHub Write Gate",
    detail: "Secret scan · Path allow/deny scope · Signed PR & guarded auto-merge",
    box: "border-[#0f766e] bg-[#172826]",
    title_color: "text-[#ccfbf1]",
    sub_color: "text-[#99f6e4]",
  },
];

export function ArchitectureDiagram() {
  return (
    <div className="arch-card rounded-xl border border-[#2f2f2b] bg-[#181816] text-[#f7f5f0] p-5 sm:p-7 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-[#2f2f2b] pb-4 mb-5">
        <div className="font-mono text-xs text-[#b8b3a6] whitespace-nowrap">
          execution-pipeline.arch
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-[#5eead4] whitespace-nowrap">
          <span className="h-2 w-2 rounded-full bg-[#14b8a6]" />
          zero-credential sandbox
        </div>
      </div>

      {/* Compact HTML flow for narrow cards: SVG text would scale down to ~6px */}
      <ol className="arch-flow-compact space-y-0">
        {ARCH_STEPS.map((step, i) => (
          <li key={step.title}>
            <div className={`rounded-lg border px-3.5 py-3 ${step.box}`}>
              <div className={`text-sm font-semibold ${step.title_color}`}>
                {step.title}
              </div>
              <div className={`mt-1 font-mono text-[11.5px] leading-relaxed ${step.sub_color}`}>
                {step.detail}
              </div>
            </div>
            {i < ARCH_STEPS.length - 1 && (
              <div
                aria-hidden="true"
                className={`mx-auto h-5 w-px ${i === 1 ? "bg-[#e05a33]" : "bg-[#8f8a7d]"}`}
              />
            )}
          </li>
        ))}
      </ol>

      <div className="arch-flow-wide">
      <svg
        viewBox="0 0 580 340"
        className="w-full h-auto"
        role="img"
        aria-label="RepoHive architecture flow from GitHub webhook through FastAPI Policy Gate and zero-credential sandbox to the trusted GitHub Write Gate"
      >
        <defs>
          <marker
            id="arrow-warm"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#8f8a7d" />
          </marker>
          <marker
            id="arrow-accent"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#e05a33" />
          </marker>
        </defs>

        {/* Step 1: GitHub Event */}
        <rect x="12" y="12" width="556" height="60" rx="8" fill="#22221f" stroke="#3b3a34" />
        <text x="28" y="36" fill="#f7f5f0" fontSize="13.5" fontWeight="600" fontFamily="var(--font-sans)">
          1. GitHub Webhook Event
        </text>
        <text x="28" y="56" fill="#a8a296" fontSize="10.5" fontFamily="var(--font-mono)">
          issue_comment (/fix) · pull_request · check_suite · HMAC-SHA256 verified
        </text>

        <line x1="290" y1="72" x2="290" y2="96" stroke="#8f8a7d" strokeWidth="1.5" markerEnd="url(#arrow-warm)" />

        {/* Step 2: FastAPI Ingress & Policy Gate */}
        <rect x="12" y="98" width="556" height="62" rx="8" fill="#22221f" stroke="#3b3a34" />
        <text x="28" y="122" fill="#f7f5f0" fontSize="13.5" fontWeight="600" fontFamily="var(--font-sans)">
          2. FastAPI Control Plane + Base-Commit Policy Gate
        </text>
        <text x="28" y="142" fill="#a8a296" fontSize="10.5" fontFamily="var(--font-mono)">
          Reads .agents/policy.json at base_sha · Temporal workflow · Postgres RLS
        </text>

        <line x1="290" y1="160" x2="290" y2="184" stroke="#e05a33" strokeWidth="1.5" markerEnd="url(#arrow-accent)" />

        {/* Step 3: Isolated Sandbox */}
        <rect x="12" y="186" width="556" height="64" rx="8" fill="#261c18" stroke="#c23e1b" strokeDasharray="5 3" />
        <text x="28" y="210" fill="#fbd5c8" fontSize="13.5" fontWeight="600" fontFamily="var(--font-sans)">
          3. Zero-Credential Sandbox (Docker / ECS Fargate / E2B)
        </text>
        <text x="28" y="230" fill="#d6b4a8" fontSize="10.5" fontFamily="var(--font-mono)">
          Clone token wiped · Allowlisted egress · Runs verify cmds via LiteLLM
        </text>

        <line x1="290" y1="250" x2="290" y2="274" stroke="#8f8a7d" strokeWidth="1.5" markerEnd="url(#arrow-warm)" />

        {/* Step 4: Trusted Write Gate */}
        <rect x="12" y="276" width="556" height="54" rx="8" fill="#172826" stroke="#0f766e" />
        <text x="28" y="299" fill="#ccfbf1" fontSize="13.5" fontWeight="600" fontFamily="var(--font-sans)">
          4. Trusted GitHub Write Gate
        </text>
        <text x="28" y="317" fill="#99f6e4" fontSize="10.5" fontFamily="var(--font-mono)">
          Secret scan · Path allow/deny scope · Signed PR &amp; guarded auto-merge
        </text>
      </svg>
      </div>

      <div className="mt-5 pt-4 border-t border-[#2f2f2b] grid grid-cols-3 gap-3 text-[11px] sm:text-xs font-mono">
        <div>
          <div className="text-[#a8a296]">Credentials in sandbox</div>
          <div className="text-[#f7f5f0] font-semibold mt-0.5">0 tokens</div>
        </div>
        <div>
          <div className="text-[#a8a296]">Policy source</div>
          <div className="text-[#f7f5f0] font-semibold mt-0.5">base_sha only</div>
        </div>
        <div>
          <div className="text-[#a8a296]">Multi-tenant DB</div>
          <div className="text-[#f7f5f0] font-semibold mt-0.5">Postgres RLS</div>
        </div>
      </div>
    </div>
  );
}
