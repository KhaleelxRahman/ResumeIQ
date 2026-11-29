# 02 — Resume Checker Competitor Analysis (10 Market Products)

**Access Date:** 2026-11-29  
**Purpose:** Evaluate how existing resume checkers score, monetize, gate features, and handle privacy so ResumeIQ avoids manipulative UX and fills real student needs transparently.

---

## 1. Competitor Comparison Matrix

| Product | Primary Positioning | Scoring Model (Publicly Observed) | Free Tier Capability | Export Gate / Monetization Catch | Privacy / Data Notes |
|---|---|---|---|---|---|
| **Jobscan** | JD-vs-Resume keyword match | 0–100% Match Rate (hard skills, soft skills, searchability) | ~5 free scans/month | Monthly subscription (~$49.95/mo or ~$24.95/mo annual) | Commercial cloud account storage; user deletion available |
| **Resume Worded** | Writing & impact coaching | General score across ~30 criteria (action verbs, brevity, metrics) | Free top-level score; detailed line-by-line fixes gated | ~$19–$49/mo subscription | Account-based cloud storage with profile deletion |
| **Teal** | Job tracker + builder + JD matcher | Real-time JD keyword match + structural tips | Free builder, job tracker, basic matching | Teal+ (~$29/30 days) for unlimited AI & deep matching | Account storage; user export/deletion supported |
| **Rezi** | AI writing + strict ATS templates | Real-time "Rezi Score" focused on zero-error formatting & content | Basic builder free; AI writer/pro exports gated | ~$29/mo or ~$149 lifetime | Encrypted storage; states no third-party recruiter resale |
| **Enhancv** | Design-first builder + content check | ~19-criterion layout, cliché, and section heuristic check | Limited trial / preview free | ~$11–$30+/mo depending on billing cycle | GDPR-compliant cloud deletion controls |
| **SkillSyncer** | Dedicated JD keyword scanner | Calculated JD match score + missing hard/soft skill breakdown | 1 PDF resume export; **2 job match scans/week** | Hard weekly scan limit drives paid upgrade | Standard commercial account storage |
| **Resume.io** | Fast visual template builder | Basic template structure (not deep JD scoring) | 1 resume preview; **TXT download only** | PDF/DOCX downloads require paid plan/trial | Recurring billing trap noted in public user reviews |
| **Kickresume** | AI builder + ATS checker | Separate paid ATS Resume Checker score | Unlimited PDF/DOCX on **4 basic templates**; student verification via ISIC/UNiDAYS | Dedicated ATS checker & AI writer locked behind Premium | Account-managed storage |
| **Zety** | Guided step-by-step wizard | General score checking sections, verbs, spelling, length | Free editing & checker score; **TXT download only** | PDF/Word export blocked behind subscription paywall | Commercial user account storage |
| **Novorésumé** | HR-structured 1-page templates | Free ATS parsing simulation check | Free PDF download strictly capped at **1 page** | Multi-page CVs and advanced styling require paid tier | Commercial account storage |

---

## 2. Key Lessons for ResumeIQ

1. **Avoid Bait-and-Switch Export Paywalls:** Products like Resume.io and Zety allow full editing before blocking PDF/DOCX downloads behind a subscription. ResumeIQ adheres to a **student-first, free-first** model with genuine ATS-safe PDF export and full downloadable ReportLab audit reports at no cost.
2. **Avoid Conflating Keyword Overlap with Actual Hiring Probability:** Dedicated scanners (Jobscan, SkillSyncer) popularize a single "Match Rate %". Without distinguishing **mandatory vs. preferred** requirements or **demonstrated project/experience evidence vs. skills-list-only keywords**, candidates are incentivized to stuff keywords unnaturally.
3. **Avoid Hardcoded 1-Page Penalties:** Tools like Novorésumé tie 1-page limits to monetization tiers. Academic and research-heavy student resumes (e.g., publications, hackathons, multiple projects) legitimately span 1–2 pages.
4. **Workspace-Isolated Ephemeral Privacy:** Unlike commercial tools requiring persistent signups and marketing funnels, ResumeIQ uses workspace-isolated tokens, masks PII (`r***@example.edu`), discards uploaded binaries immediately after extraction, and supports instant cascading deletion.
