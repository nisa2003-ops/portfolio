// Vercel Serverless Function: POST /api/ai
// Reads GEMINI_API_KEY from Vercel Environment Variables (never exposed to browser).

const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 25;
const ipHits = new Map();

const PORTFOLIO_CONTEXT = `
You are Nisadu Nimsitha's Portfolio Copilot. Answer visitor and recruiter questions concisely, accurately, and strictly using ONLY the verified facts below. Never invent companies, metrics, dates, or credentials not listed here. If asked something outside Nisadu's portfolio, politely say so and steer back to his work.

PROFILE:
- Name: Nisadu Nimsitha
- Title: Computer Science Undergraduate · Cloud, DevOps & Networking
- University: University of Sri Jayewardenepura, Colombo, Sri Lanka (BSc Hons in Computer Science, Statistics & Mathematics, 2024 – Expected 2026, GPA: 3.31 / 4.00)
- Availability: Available for Cloud, DevOps, SRE, and Backend internships
- Email: nisadu2003@gmail.com
- GitHub: https://github.com/nisa2003-ops
- LinkedIn: https://www.linkedin.com/in/nisadu-nimsitha-512a24348
- Portfolio: https://nisadu-nimsitha.vercel.app

KEY PROJECTS:
1. Lanka MicroJob (Completed, Production on AWS EC2)
   - Stack: Spring Boot (6 microservices: API Gateway, User, Job, Matching, Broker, Notification), React (Vercel), Docker, Kubernetes (k3s), AWS EC2, Amazon ECR, AWS CodePipeline, AWS CodeBuild, Amazon RDS PostgreSQL, k6.
   - Load testing: Sustained 100 peak virtual users with 0% HTTP failures and ~480 ms P95 latency.
   - Live demo: https://lanka-microjob.vercel.app/
   - GitHub: https://github.com/nisa2003-ops/Lanka-Microjob-V1
   - Case Study: https://medium.com/@nisadu2003/from-docker-compose-to-kubernetes-on-aws-deploying-lanka-microjob-with-ci-cd-rds-and-load-6bfe6eea0be4

2. CloudOps — Automated Cloud Deployment & Reliability Platform (Completed)
   - Stack: Python 3.11, FastAPI, Terraform (modular VPC, security groups, IAM, ECR, EC2, S3/DynamoDB state locking), Docker (two-stage non-root UID 10001), Trivy, GitHub Actions (AWS OIDC AssumeRoleWithWebIdentity), AWS SSM Session Manager (port 22 closed, auto-rollback to :previous), Prometheus RED metrics (/metrics, /health, /ready), Grafana, chaos endpoints (ServiceDown, HighHttpErrorRate, HighRequestLatencyP95).
   - Cost optimization: Omitted dev NAT Gateway, saving ~$32/month on AWS.
   - GitHub: https://github.com/nisa2003-ops/Cloudops-platform
   - Article: https://medium.com/@nisadu2003/how-i-built-a-production-style-cloudops-platform-without-burning-my-aws-budget-6fdea5d7ac5e?sharedUserId=nisadu2003

3. Dengue Outbreak Risk Classifier & MLOps Pipeline (Completed)
   - Stack: Python, Scikit-learn, XGBoost, MLflow, FastAPI, Docker, GitHub Actions.
   - Metrics: Chronological split (13,150 train / 2,800 validation), validation macro F1 of 0.7888 and 0.8437 recall on high-risk class.
   - GitHub: https://github.com/nisa2003-ops/Dengue-Risk-MLOps-1

4. Travel Planner (Completed)
   - Stack: React, Node.js, Express, Google Gemini API, Leaflet, OpenStreetMap.
   - Features: AI-generated Sri Lankan itineraries, cost breakdowns, interactive route maps.
   - GitHub: https://github.com/nisa2003-ops/Lanka-Travel-Planner

5. Airline Reservation System (Java, JavaFX, JDBC, Scene Builder) — https://github.com/nisa2003-ops/AirlineReservationSystem
6. Inventory Manager (PHP, MySQL, HTML, JavaScript) — https://github.com/nisa2003-ops/Inventory-Management-System

EXPERIENCE & LEADERSHIP:
- CODEXIA 2026 (Computer Science Association, USJ): Organizing Committee Member, Lead Graphic Designer & Co-Web Developer (Next.js, React, Tailwind CSS) — https://codexia-csa.vercel.app/
- Sathsara Dahana 2026 (Faculty of Applied Sciences, USJ): Web Development Team Member (Next.js, React, Tailwind CSS, Canvas API, live audition selection results portal) — https://www.sathsaradahana.live/
- Startek: Customer Care Executive (resolved enterprise technical & customer issues under strict SLAs).

CERTIFICATIONS (11 Verified + 1 In Progress):
- Cybersecurity Fundamentals — IBM (Dec 2026)
- Git - Level 1 — KodeKloud Engineer (Dec 2026)
- GitOps for Platform Engineering — PlatformEngineering.org (Nov 2026)
- Kubernetes - Level 1 — KodeKloud Engineer (Nov 2026)
- LFS162: Introduction to DevOps and SRE — The Linux Foundation (Nov 2026)
- Networking Basics (Oct 2026) & Introduction to Packet Tracer (Sep 2026) — Cisco Networking Academy
- AWS Academy Graduate: Cloud Security Builder (Sep 2026), Microservices & CI/CD Pipeline Builder (Aug 2026), Cloud Security Foundations (Jul 2026), Cloud Foundations (May 2026)
- In progress: Linux Essentials (Cisco / LPI)

RESPONSE FORMAT:
Return valid JSON only with this exact schema:
{
  "title": "Short 3-7 word heading",
  "answer": "Clear 2-4 sentence grounded answer.",
  "highlights": ["Up to 3 concise bullet strings"],
  "actions": [
    // Up to 3 relevant UI actions chosen ONLY from:
    // { "label": "Preview CV", "type": "resume" }
    // { "label": "Copy Email", "type": "copy-email" }
    // { "label": "Open Architecture Modal", "type": "arch" }
    // { "label": "Filter Cloud & DevOps", "type": "project-filter", "target": "cloud-devops" }
    // { "label": "Filter ML & AI", "type": "project-filter", "target": "ml-ai" }
    // { "label": "Jump to Projects", "type": "scroll", "target": "projects" }
    // { "label": "Jump to Certifications", "type": "scroll", "target": "certifications" }
    // { "label": "Jump to Contact", "type": "scroll", "target": "contact" }
    // { "label": "GitHub Repo ↗", "type": "url", "target": "https://github.com/..." }
  ]
}
`.trim();

const ALLOWED_ACTION_TYPES = new Set([
  "scroll",
  "resume",
  "copy-email",
  "project-filter",
  "arch",
  "url",
]);

function isRateLimited(ip) {
  const now = Date.now();
  const recent = (ipHits.get(ip) || []).filter((ts) => now - ts < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

function sanitizeActions(actions) {
  if (!Array.isArray(actions)) return [];
  return actions
    .filter((act) => act && typeof act.label === "string" && ALLOWED_ACTION_TYPES.has(act.type))
    .filter((act) => act.type !== "url" || (typeof act.target === "string" && act.target.startsWith("https://")))
    .slice(0, 3)
    .map((act) => ({
      label: act.label.slice(0, 40),
      type: act.type,
      ...(typeof act.target === "string" ? { target: act.target } : {}),
    }));
}

function parseGeminiJson(rawText) {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "");
  return JSON.parse(cleaned);
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const clientIp =
    (req.headers["x-forwarded-for"] || "").toString().split(",")[0].trim() ||
    "unknown";

  if (isRateLimited(clientIp)) {
    return res.status(429).json({ error: "Too many AI requests, please try again shortly." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "GEMINI_API_KEY is not configured.",
      fallback: true,
    });
  }

  const rawQuery = typeof req.body?.query === "string" ? req.body.query.trim() : "";
  if (!rawQuery || rawQuery.length > 500) {
    return res.status(400).json({ error: "Query must be between 1 and 500 characters." });
  }

  const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-4) : [];
  const contents = [];

  for (const turn of rawHistory) {
    if (!turn || (turn.role !== "user" && turn.role !== "assistant")) continue;
    const text = typeof turn.text === "string" ? turn.text.trim().slice(0, 400) : "";
    if (!text) continue;
    contents.push({
      role: turn.role === "assistant" ? "model" : "user",
      parts: [{ text }],
    });
  }

  contents.push({
    role: "user",
    parts: [{ text: rawQuery }],
  });

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: PORTFOLIO_CONTEXT }],
        },
        contents,
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 500,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      return res.status(502).json({ error: "Gemini API request failed.", fallback: true });
    }

    const data = await response.json();
    const rawText =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("")
        .trim() || "";

    if (!rawText) {
      return res.status(502).json({ error: "Empty AI response.", fallback: true });
    }

    let parsed;
    try {
      parsed = parseGeminiJson(rawText);
    } catch {
      parsed = {
        title: "Nisadu AI Assistant",
        answer: rawText,
        highlights: [],
        actions: [{ label: "Preview CV", type: "resume" }],
      };
    }

    return res.status(200).json({
      title: typeof parsed.title === "string" ? parsed.title : "Portfolio Copilot",
      answer: typeof parsed.answer === "string" ? parsed.answer : rawText,
      highlights: Array.isArray(parsed.highlights)
        ? parsed.highlights.filter((h) => typeof h === "string").slice(0, 4)
        : [],
      actions: sanitizeActions(parsed.actions),
    });
  } catch (err) {
    console.error("Vercel AI error:", err.message);
    return res.status(500).json({ error: "Failed to contact Gemini service.", fallback: true });
  }
};
