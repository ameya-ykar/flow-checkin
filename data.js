// Flow Check-in (Wispr Flow V1 — Zero-Scraping Edition)
// Vertical datasets: Engineering (R&D Tax Credits) & Legal/Consulting (Billable Hours)

window.FLOW_VERTICALS = {
  engineering: {
    key: "engineering",
    name: "Engineering (Asana / Jira • R&D)",
    systemName: "Asana",
    tasksTitle: "Asana Tasks (R&D Locked)",
    tagHeader: "R&D (Locked)",
    positiveTag: "R&D Qualified",
    hours: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
    tasks: [
      {
        id: "AS-101",
        name: "OAuth Token Refresh & Login Session Fix",
        project: "Auth Core",
        tag: "R&D Qualified",
        keywords: ["oauth", "token", "tok", "refresh", "session"]
      },
      {
        id: "AS-102",
        name: "Login UI Error States & SSO Redirect",
        project: "Auth Core",
        tag: "Non-R&D",
        keywords: ["sso", "redirect", "banner", "error state", "login ui"]
      },
      {
        id: "AS-204",
        name: "Billing Cleanup & Legacy Invoice Migration",
        project: "Billing",
        tag: "Non-R&D",
        keywords: ["billing", "invoice", "stripe", "tax", "legacy", "archive"]
      },
      {
        id: "AS-305",
        name: "API Rate Limiter Benchmark",
        project: "Platform Reliability",
        tag: "R&D Qualified",
        keywords: ["rate limiter", "benchmark", "redis", "k6", "burst", "p99"]
      },
      {
        id: "AS-410",
        name: "Onboarding Docs & Runbook Update",
        project: "Engineering Ops",
        tag: "Non-R&D",
        keywords: ["onboarding", "runbook", "runbk", "docs", "readme"]
      }
    ],
    initialCheckIns: {
      "09:00": "k6 redis burst load tst + shared p99 chart",
      "10:00": "login fix",
      "11:00": "patched refresh tok lock, unit tsts green"
    },
    quickSamples: [
      { label: "+ 14:00 Billing cleanup", hour: "14:00", text: "ran staging dry run for legacy invoice archival" },
      { label: "+ 15:00 Two tasks (ambiguous)", hour: "15:00", text: "billing tax check + quick readme tweak" },
      { label: "+ 16:00 Runbook docs", hour: "16:00", text: "runbk rollback steps documented" }
    ]
  },

  consulting: {
    key: "consulting",
    name: "Legal & Consulting (Clio / Harvest • Billable)",
    systemName: "Clio",
    tasksTitle: "Client Matters (Billable Locked)",
    tagHeader: "Billing (Locked)",
    positiveTag: "Billable",
    hours: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
    tasks: [
      {
        id: "MAT-401",
        name: "Acme M&A Share Purchase Agreement",
        project: "Corporate M&A",
        tag: "Billable",
        keywords: ["acme", "spa", "m&a", "redline", "indemnity", "purchase"]
      },
      {
        id: "MAT-402",
        name: "EU AI Act Regulatory Advisory Memo",
        project: "Tech Regulation",
        tag: "Billable",
        keywords: ["ai act", "regulatory", "memo", "gdpr", "compliance"]
      },
      {
        id: "MAT-409",
        name: "Q1 Client Pitch & Proposal Deck",
        project: "Business Dev",
        tag: "Non-Billable",
        keywords: ["pitch", "proposal", "deck", "rfp"]
      },
      {
        id: "MAT-415",
        name: "Internal Practice Group Sync",
        project: "Internal",
        tag: "Non-Billable",
        keywords: ["internal", "practice", "admin", "staffing"]
      }
    ],
    initialCheckIns: {
      "09:00": "redlined indemnity clause on acme spa",
      "10:00": "client call",
      "11:00": "drafted eu ai act compliance memo section 3"
    },
    quickSamples: [
      { label: "+ 14:00 Acme SPA markup", hour: "14:00", text: "finalized acme purchase agreement comments" },
      { label: "+ 15:00 Two matters (ambiguous)", hour: "15:00", text: "gdpr memo note + q1 proposal deck edits" },
      { label: "+ 16:00 Practice sync", hour: "16:00", text: "internal practice staffing sync" }
    ]
  }
};
