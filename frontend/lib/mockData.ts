import { Lead } from "./types";

export const DEMO_LEADS: Lead[] = [
  {
    id: "lead-verve-cloud",
    companyName: "VerveCloud Systems",
    domain: "vervecloud.io",
    industry: "B2B SaaS / Cloud Infrastructure",
    location: "Austin, TX",
    employeeRange: "120-250",
    description:
      "Automated FinOps and cloud cost-governance platform helping mid-market engineering teams cut Kubernetes waste.",
    score: 94,
    matchSummary:
      "Strong ICP fit: actively hiring 4 enterprise AEs, expanding into EMEA, and recently launched a multi-cloud billing module.",
    scoreBreakdown: [
      {
        label: "ICP & Industry Fit",
        points: 28,
        maxPoints: 30,
        reason: "Mid-market B2B SaaS (120-250 employees) selling to engineering & finance.",
      },
      {
        label: "Buying Signal Strength",
        points: 34,
        maxPoints: 35,
        reason: "3 high-intent signals detected across careers, press, and product pages.",
      },
      {
        label: "Web Evidence Depth",
        points: 20,
        maxPoints: 20,
        reason: "Verified across 4 crawled pages using Olostep Scrapes & Crawls.",
      },
      {
        label: "Tech Stack Readiness",
        points: 12,
        maxPoints: 15,
        reason: "Uses HubSpot, Segment, and AWS; no outbound intent tooling detected.",
      },
    ],
    signals: [
      {
        id: "sig-1",
        category: "hiring",
        title: "Hiring 4 Enterprise Account Executives",
        detail:
          "Careers page lists 4 open AE roles focused on outbound pipeline generation in North America and EMEA.",
        confidence: 96,
        sourceUrl: "https://vervecloud.io/careers",
        sourceMethod: "Crawls",
        detectedAt: "2 days ago",
      },
      {
        id: "sig-2",
        category: "expansion",
        title: "Opening London EMEA Hub",
        detail:
          "Recent blog announcement confirms new London office and Q1 EMEA go-to-market push.",
        confidence: 91,
        sourceUrl: "https://vervecloud.io/blog/emea-expansion",
        sourceMethod: "Scrapes",
        detectedAt: "5 days ago",
      },
      {
        id: "sig-3",
        category: "product_launch",
        title: "Launched Kubernetes Cost Autopilot v2",
        detail:
          "Product changelog highlights enterprise tier launch targeting Fortune 1000 DevOps teams.",
        confidence: 89,
        sourceUrl: "https://vervecloud.io/changelog",
        sourceMethod: "Answers",
        detectedAt: "1 week ago",
      },
    ],
    evidence: [
      {
        id: "ev-1",
        url: "https://vervecloud.io/careers",
        pageTitle: "Careers at VerveCloud — Join Our GTM Team",
        snippet:
          "We are scaling our revenue team rapidly with 4 Enterprise AE openings and a dedicated Sales Development Lead to build outbound pipeline.",
        method: "Crawls",
        extractedAt: "Verified today",
      },
      {
        id: "ev-2",
        url: "https://vervecloud.io/blog/emea-expansion",
        pageTitle: "VerveCloud Expands to London to Serve European FinOps Teams",
        snippet:
          "Following 3x ARR growth in North America, we are opening our London hub to support enterprise customers across the UK and DACH.",
        method: "Scrapes",
        extractedAt: "Verified today",
      },
    ],
    outreach: {
      tone: "consultative",
      subject: "Scaling VerveCloud's EMEA outbound for Kubernetes Autopilot v2",
      body: `Hi Sarah,

Congrats on VerveCloud's London expansion and the Kubernetes Cost Autopilot v2 launch—saw you're also bringing on 4 Enterprise AEs to build out outbound pipeline.

When teams scale into EMEA with a new enterprise tier, reps often lose hours manually researching which DevOps orgs are actively adopting multi-cloud Kubernetes.

We built Leadora to automate that research—detecting hiring, tech-stack, and expansion signals with verified web evidence so your new AEs can focus on closing.

Open to a quick 12-minute walkthrough this week?

Best,
Alex`,
    },
    status: "new",
  },
  {
    id: "lead-pulseops",
    companyName: "PulseOps Health",
    domain: "pulseops.ai",
    industry: "HealthTech / Workflow Automation",
    location: "Boston, MA",
    employeeRange: "50-120",
    description:
      "AI-assisted prior-authorization and patient intake automation for multi-location outpatient clinics.",
    score: 88,
    matchSummary:
      "High intent: recently raised Series A, adopting modern data stack, and hiring clinical partnerships leads.",
    scoreBreakdown: [
      {
        label: "ICP & Industry Fit",
        points: 26,
        maxPoints: 30,
        reason: "Fast-growing B2B HealthTech (50-120 employees) selling to clinic networks.",
      },
      {
        label: "Buying Signal Strength",
        points: 30,
        maxPoints: 35,
        reason: "Active hiring in partnerships + new EHR integration launch.",
      },
      {
        label: "Web Evidence Depth",
        points: 19,
        maxPoints: 20,
        reason: "Verified via Olostep Maps local clinic directory & site crawl.",
      },
      {
        label: "Tech Stack Readiness",
        points: 13,
        maxPoints: 15,
        reason: "Migrating CRM workflows to HubSpot + Snowflake.",
      },
    ],
    signals: [
      {
        id: "sig-4",
        category: "tech_adoption",
        title: "Adopting Snowflake & HubSpot RevOps Stack",
        detail:
          "RevOps Engineer job posting specifies building automated lead enrichment pipelines in HubSpot.",
        confidence: 92,
        sourceUrl: "https://pulseops.ai/jobs/revops-engineer",
        sourceMethod: "Scrapes",
        detectedAt: "3 days ago",
      },
      {
        id: "sig-5",
        category: "hiring",
        title: "Hiring Regional Clinic Partnerships Managers",
        detail:
          "Expanding outbound motion across Northeast and Midwest outpatient groups.",
        confidence: 87,
        sourceUrl: "https://pulseops.ai/careers",
        sourceMethod: "Crawls",
        detectedAt: "6 days ago",
      },
    ],
    evidence: [
      {
        id: "ev-3",
        url: "https://pulseops.ai/jobs/revops-engineer",
        pageTitle: "RevOps Engineer — PulseOps Health",
        snippet:
          "Own our outbound data enrichment, intent scoring, and CRM automation across HubSpot and Snowflake to support 40+ clinic network rollouts.",
        method: "Scrapes",
        extractedAt: "Verified today",
      },
      {
        id: "ev-4",
        url: "https://pulseops.ai/integrations",
        pageTitle: "EHR Integrations | PulseOps",
        snippet:
          "Now supporting bi-directional sync with Athenahealth and Epic for multi-site outpatient practices.",
        method: "Maps",
        extractedAt: "Verified today",
      },
    ],
    outreach: {
      tone: "consultative",
      subject: "Automating clinic outbound research for PulseOps's RevOps stack",
      body: `Hi Marcus,

Noticed PulseOps is hiring a RevOps Engineer to build outbound enrichment around HubSpot and Snowflake—and expanding your clinic partnerships team across the Northeast.

Pinpointing which outpatient networks are actively switching EHRs or expanding locations usually takes hours of manual digging.

Leadora surfaces those exact buying signals with source-backed evidence ready for your HubSpot workflows. Worth sharing a 2-minute sample list for Northeast clinics?

Best,
Alex`,
    },
    status: "new",
  },
  {
    id: "lead-ledgerstack",
    companyName: "LedgerStack",
    domain: "ledgerstack.com",
    industry: "FinTech / B2B Payments",
    location: "New York, NY",
    employeeRange: "200-500",
    description:
      "Real-time treasury reconciliation and embedded B2B invoicing APIs for marketplace platforms.",
    score: 82,
    matchSummary:
      "Solid fit: launched embedded invoicing API and hiring Solutions Architects in NYC.",
    scoreBreakdown: [
      {
        label: "ICP & Industry Fit",
        points: 25,
        maxPoints: 30,
        reason: "200-500 employee B2B FinTech targeting software marketplaces.",
      },
      {
        label: "Buying Signal Strength",
        points: 27,
        maxPoints: 35,
        reason: "New API product launch + Solutions Architect hiring.",
      },
      {
        label: "Web Evidence Depth",
        points: 18,
        maxPoints: 20,
        reason: "Verified via Olostep Answers & developer docs scrape.",
      },
      {
        label: "Tech Stack Readiness",
        points: 12,
        maxPoints: 15,
        reason: "Enterprise sales motion with Salesforce & Outreach.",
      },
    ],
    signals: [
      {
        id: "sig-6",
        category: "product_launch",
        title: "Released Embedded B2B Invoicing API",
        detail:
          "New developer docs and press release targeting vertical SaaS marketplaces.",
        confidence: 90,
        sourceUrl: "https://ledgerstack.com/docs/invoicing-api",
        sourceMethod: "Answers",
        detectedAt: "4 days ago",
      },
      {
        id: "sig-7",
        category: "hiring",
        title: "Hiring 3 Enterprise Solutions Architects",
        detail:
          "Supporting technical pre-sales for new vertical SaaS customers.",
        confidence: 84,
        sourceUrl: "https://ledgerstack.com/careers",
        sourceMethod: "Crawls",
        detectedAt: "1 week ago",
      },
    ],
    evidence: [
      {
        id: "ev-5",
        url: "https://ledgerstack.com/docs/invoicing-api",
        pageTitle: "Embedded B2B Invoicing API — LedgerStack Docs",
        snippet:
          "Launch net-30 terms and automated reconciliation inside your B2B marketplace in under 10 days.",
        method: "Answers",
        extractedAt: "Verified today",
      },
    ],
    outreach: {
      tone: "direct",
      subject: "Vertical SaaS prospects for LedgerStack's new Invoicing API",
      body: `Hi Elena,

Saw LedgerStack just shipped the Embedded B2B Invoicing API and is hiring Solutions Architects in NYC.

If your GTM team is targeting vertical SaaS marketplaces adding net-30 payments, Leadora can automatically identify platforms hiring fintech PMs or updating their billing docs—complete with source evidence.

Happy to send over 10 qualified marketplace leads we found this morning. Interested?

Best,
Alex`,
    },
    status: "reviewed",
  },
  {
    id: "lead-cargo-mesh",
    companyName: "CargoMesh Logistics",
    domain: "cargomesh.io",
    industry: "Supply Chain / Logistics SaaS",
    location: "Chicago, IL",
    employeeRange: "80-150",
    description:
      "Predictive freight visibility and warehouse dock-scheduling software for 3PL operators.",
    score: 74,
    matchSummary:
      "Moderate-high fit: expanding Midwest 3PL coverage and adopting AI routing.",
    scoreBreakdown: [
      {
        label: "ICP & Industry Fit",
        points: 22,
        maxPoints: 30,
        reason: "Mid-market logistics SaaS with regional 3PL buyer persona.",
      },
      {
        label: "Buying Signal Strength",
        points: 24,
        maxPoints: 35,
        reason: "Regional expansion in Midwest + new warehouse partner program.",
      },
      {
        label: "Web Evidence Depth",
        points: 17,
        maxPoints: 20,
        reason: "Verified via Olostep Maps & company newsroom.",
      },
      {
        label: "Tech Stack Readiness",
        points: 11,
        maxPoints: 15,
        reason: "Standard CRM setup; growing outbound SDR team.",
      },
    ],
    signals: [
      {
        id: "sig-8",
        category: "expansion",
        title: "Midwest 3PL Partner Network Expansion",
        detail:
          "Added 14 new distribution hubs across Illinois, Ohio, and Michigan.",
        confidence: 85,
        sourceUrl: "https://cargomesh.io/news/midwest-hubs",
        sourceMethod: "Maps",
        detectedAt: "1 week ago",
      },
    ],
    evidence: [
      {
        id: "ev-6",
        url: "https://cargomesh.io/news/midwest-hubs",
        pageTitle: "CargoMesh Adds 14 Midwest Distribution Hubs",
        snippet:
          "Our expanded Midwest footprint helps 3PL operators cut dock wait times by 32%.",
        method: "Maps",
        extractedAt: "Verified today",
      },
    ],
    outreach: {
      tone: "executive",
      subject: "Supporting CargoMesh's Midwest 3PL expansion",
      body: `Hi David,

Congratulations on adding 14 Midwest distribution hubs at CargoMesh.

As your team targets regional 3PLs, identifying operators actively expanding warehouse capacity or hiring operations directors makes outbound far more relevant.

Leadora automates that discovery using live web research and delivers ready-to-send outreach backed by verified links. Open to a brief look?

Best,
Alex`,
    },
    status: "new",
  },
];
