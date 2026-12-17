import {
  OWNER,
  PROJECTS,
  CERTIFICATIONS,
  SKILL_GROUPS,
  EDUCATION,
  CAREER_JOURNEY,
} from "../../constants/data";

export const AI_SUGGESTED_PROMPTS = [
  "Why hire Nisadu for a Cloud / DevOps role?",
  "Explain the Lanka MicroJob architecture",
  "What is the CloudOps SRE platform?",
  "Summarize his AWS & Kubernetes certifications",
  "Is Nisadu available for internships?",
];

function includesAny(text, keywords) {
  return keywords.some((kw) => text.includes(kw));
}

function buildLocalAnswer(rawQuery) {
  const q = rawQuery.trim().toLowerCase();

  // 1. Hiring / Pitch / Overview
  if (
    includesAny(q, [
      "why hire",
      "hire",
      "intern",
      "available",
      "availability",
      "strength",
      "summary",
      "about nisadu",
      "who is",
      "recruiter",
      "fit",
    ])
  ) {
    return {
      title: "Cloud, DevOps & Backend Internship Fit",
      answer: `${OWNER.name} is a ${OWNER.title} at ${OWNER.university} (${OWNER.location}). Across his projects, he has deployed 6+ Spring Boot microservices on AWS EC2 with k3s and Amazon RDS (load-tested with k6 at 100 peak VUs with 0% HTTP failures), built a Terraform + GitHub Actions OIDC + Trivy + Prometheus/Grafana SRE platform (CloudOps), and holds ${CERTIFICATIONS.length} verified credentials across AWS Academy, Cisco, IBM, The Linux Foundation, KodeKloud, and PlatformEngineering.org.`,
      highlights: [
        "Production-style AWS + k3s + Terraform + OIDC CI/CD experience",
        "Observability & load testing with Prometheus, Grafana, and k6",
        "Cross-functional teamwork from CODEXIA 2026, Sathsara Dahana 2026 & Startek",
      ],
      actions: [
        { label: "Preview CV", type: "resume" },
        { label: "Go to Contact", type: "scroll", target: "contact" },
        { label: "View Cloud & DevOps Projects", type: "project-filter", target: "cloud-devops" },
      ],
    };
  }

  // 2. Lanka MicroJob
  if (includesAny(q, ["lanka", "microjob", "k3s", "spring", "k6", "rds", "codepipeline"])) {
    const proj = PROJECTS.find((p) => p.id === "lanka-microjob");
    return {
      title: "Lanka MicroJob - Microservices & k3s on AWS",
      answer: `${proj.description} ${proj.contribution} It was load-tested with k6 up to 100 concurrent virtual users with 0% HTTP failures and includes an automated GitHub → CodePipeline → CodeBuild → ECR → k3s delivery flow.`,
      highlights: proj.architecture || proj.tags,
      actions: [
        { label: "Open Architecture Modal", type: "arch" },
        { label: "Live Demo ↗", type: "url", target: proj.demo },
        { label: "Medium Case Study ↗", type: "url", target: proj.caseStudy },
      ],
    };
  }

  // 3. CloudOps
  if (includesAny(q, ["cloudops", "terraform", "oidc", "trivy", "prometheus", "grafana", "ssm", "chaos", "sre"])) {
    const proj = PROJECTS.find((p) => p.id === "cloudops");
    return {
      title: "CloudOps - Terraform IaC, OIDC CI/CD & SRE Platform",
      answer: `${proj.description} ${proj.contribution}`,
      highlights: [
        "Zero-secret GitHub Actions OIDC + Trivy vulnerability scanning",
        "Port 22 closed in favor of AWS SSM Session Manager + auto-rollback to :previous",
        "Zero-NAT dev VPC layout saving ~$32/month on AWS",
      ],
      actions: [
        { label: "Filter Cloud & DevOps", type: "project-filter", target: "cloud-devops" },
        { label: "Medium Article ↗", type: "url", target: proj.caseStudy },
        { label: "GitHub Repo ↗", type: "url", target: proj.github },
      ],
    };
  }

  // 4. Dengue / ML / AI / Travel Planner
  if (includesAny(q, ["dengue", "ml", "mlops", "mlflow", "xgboost", "machine learning", "ai", "travel", "gemini", "leaflet"])) {
    const dengue = PROJECTS.find((p) => p.id === "dengue");
    const travel = PROJECTS.find((p) => p.id === "travel");
    return {
      title: "Machine Learning, MLOps & Generative AI Work",
      answer: `In ML & AI, Nisadu built "${dengue.title}" (${dengue.description}) using Scikit-learn, MLflow, and FastAPI, as well as "${travel.title}" (${travel.description}) combining React, Node, Leaflet maps, and the Gemini API.`,
      highlights: [
        "Dengue Risk MLOps: automated training, MLflow tracking & FastAPI serving",
        "Travel Planner: Gemini API itinerary generation + Leaflet geospatial mapping",
      ],
      actions: [
        { label: "Filter ML & AI Projects", type: "project-filter", target: "ml-ai" },
        { label: "Dengue GitHub ↗", type: "url", target: dengue.github },
        { label: "Travel GitHub ↗", type: "url", target: travel.github },
      ],
    };
  }

  // 5. Certifications
  if (includesAny(q, ["cert", "credential", "aws", "cisco", "ibm", "cybersecurity", "kodekloud", "linux", "gitops", "argo", "credly"])) {
    const matchingCerts = CERTIFICATIONS.filter((c) => {
      const hay = `${c.title} ${c.platform} ${c.skills.join(" ")}`.toLowerCase();
      return q.split(/\s+/).some((word) => word.length > 2 && hay.includes(word));
    });
    const list = matchingCerts.length > 0 ? matchingCerts : CERTIFICATIONS.slice(0, 4);
    return {
      title: `Verified Credentials (${CERTIFICATIONS.length} Total)`,
      answer: `Nisadu holds ${CERTIFICATIONS.length} verified certifications across AWS Academy (4 badges), Cisco Networking Academy (2), KodeKloud Engineer (2: Kubernetes & Git Level 1), IBM (Cybersecurity Fundamentals), The Linux Foundation (LFS162 DevOps & SRE), and PlatformEngineering.org (GitOps).`,
      highlights: list.slice(0, 4).map((c) => `${c.title} - ${c.platform} (${c.date})`),
      actions: [
        { label: "Jump to Certifications", type: "scroll", target: "certifications" },
      ],
    };
  }

  // 6. Skills / Stack
  if (includesAny(q, ["skill", "stack", "tech", "tool", "language", "docker", "kubernetes", "python", "java", "react"])) {
    const matchedGroups = SKILL_GROUPS.filter((g) => {
      const hay = `${g.category} ${g.icons.map((i) => i.label).join(" ")}`.toLowerCase();
      return q.split(/\s+/).some((word) => word.length > 1 && hay.includes(word));
    });
    const groupsToShow = matchedGroups.length > 0 ? matchedGroups : SKILL_GROUPS.slice(0, 4);
    return {
      title: "Technical Toolkit",
      answer: `Nisadu's core stack spans Cloud & DevOps, Backend microservices, Databases, Machine Learning/MLOps, and React frontends.`,
      highlights: groupsToShow.map(
        (g) => `${g.category}: ${g.icons.map((i) => i.label).join(", ")}`
      ),
      actions: [
        { label: "Jump to Skills", type: "scroll", target: "skills" },
        { label: "Jump to Projects", type: "scroll", target: "projects" },
      ],
    };
  }

  // 7. Education & Experience / Leadership
  if (includesAny(q, ["education", "university", "degree", "usj", "college", "experience", "leadership", "codexia", "sathsara", "startek"])) {
    const degree = EDUCATION[0];
    return {
      title: "Education & Career Journey",
      answer: `${degree.degree} at ${degree.institution} (${degree.period}). Beyond coursework, Nisadu served as Organizing Committee Member, Lead Graphic Designer & Co-Web Developer for CODEXIA 2026, Web Development Team Member for Sathsara Dahana 2026, and Customer Care Executive at Startek.`,
      highlights: [
        ...CAREER_JOURNEY.map((c) => `${c.organization} - ${c.role}`),
      ],
      actions: [
        { label: "View Education", type: "scroll", target: "education" },
        { label: "View Experience", type: "scroll", target: "experience" },
      ],
    };
  }

  // 8. Contact / Socials / Email / CV
  if (includesAny(q, ["contact", "email", "reach", "github", "linkedin", "cv", "resume"])) {
    return {
      title: "Contact & Links",
      answer: `You can reach Nisadu directly at ${OWNER.email}, view his repositories on GitHub, connect on LinkedIn, or preview/download his CV right inside the browser.`,
      highlights: [
        `Email: ${OWNER.email}`,
        `Location: ${OWNER.location}`,
      ],
      actions: [
        { label: "Copy Email", type: "copy-email" },
        { label: "Preview CV", type: "resume" },
        { label: "Open Contact Form", type: "scroll", target: "contact" },
      ],
    };
  }

  // 9. Keyword search fallback across projects
  const tokens = q.split(/\s+/).filter((w) => w.length > 2);
  const matchedProjects = PROJECTS.filter((p) => {
    const hay = `${p.title} ${p.description} ${p.contribution} ${p.tags.join(" ")} ${(p.moreTags || []).join(" ")}`.toLowerCase();
    return tokens.some((t) => hay.includes(t));
  });

  if (matchedProjects.length > 0) {
    const top = matchedProjects[0];
    return {
      title: `Matched Project: ${top.title}`,
      answer: `${top.description} ${top.contribution}`,
      highlights: top.tags.slice(0, 6),
      actions: [
        { label: "Jump to Projects", type: "scroll", target: "projects" },
        ...(top.github ? [{ label: "GitHub Repo ↗", type: "url", target: top.github }] : []),
      ],
    };
  }

  return {
    title: "Portfolio Assistant",
    answer: `I answer questions strictly from ${OWNER.name}'s portfolio data. Try asking about his CloudOps Terraform platform, Lanka MicroJob k3s architecture, Dengue MLOps pipeline, AWS & Kubernetes certifications, or internship availability.`,
    highlights: [
      `${PROJECTS.length} documented projects across Cloud, DevOps, ML & Full Stack`,
      `${CERTIFICATIONS.length} verified certifications (AWS, Cisco, IBM, Linux Foundation, KodeKloud, GitOps)`,
    ],
    actions: [
      { label: "Preview CV", type: "resume" },
      { label: "Explore Projects", type: "scroll", target: "projects" },
    ],
  };
}

/**
 * Queries /api/ai (or custom VITE_AI_ENDPOINT) powered by Gemini and falls back
 * seamlessly to the deterministic grounded portfolio responder if unavailable.
 */
export async function askPortfolioAssistant(query, history = []) {
  const endpoint = import.meta.env?.VITE_AI_ENDPOINT || "/api/ai";
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, history }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json();
      if (data?.answer) {
        return {
          source: "live-ai",
          title: data.title || "AI Portfolio Assistant",
          answer: data.answer,
          highlights: Array.isArray(data.highlights) ? data.highlights : [],
          actions: Array.isArray(data.actions) ? data.actions : [],
        };
      }
    }
  } catch {
    // Fall back cleanly to grounded local responder
  }

  return {
    source: "grounded-local",
    ...buildLocalAnswer(query),
  };
}
