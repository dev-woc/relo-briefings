// api/order.js
// Vercel serverless function: receives custom-briefing order intake form
// submissions and opens a GitHub Issue in dev-woc/relo-briefings so the
// fulfillment workflow (see README) can pick it up.

const OWNER = "dev-woc";
const REPO = "relo-briefings";

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ ok: false, error: "Method not allowed" });
    return;
  }

  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    res.status(500).json({ ok: false, error: "Server not configured (missing GITHUB_TOKEN)" });
    return;
  }

  let body = req.body;
  if (!body || typeof body === "string") {
    try {
      body = JSON.parse(body || "{}");
    } catch (e) {
      body = {};
    }
  }

  const {
    destinationCity = "",
    movingTimeline = "",
    householdSize = "",
    email = "",
    tier = "",
    specificQuestions = "",
    honeypot = "",
  } = body;

  // Basic spam trap: if the hidden honeypot field is filled, silently accept.
  if (honeypot) {
    res.status(200).json({ ok: true });
    return;
  }

  // Minimal validation
  const errors = [];
  if (!destinationCity.trim()) errors.push("destinationCity is required");
  if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("a valid email is required");

  if (errors.length) {
    res.status(400).json({ ok: false, error: errors.join("; ") });
    return;
  }

  const title = `New briefing order: ${destinationCity.trim()}`;
  const bodyMd = [
    `### New custom relocation briefing request`,
    ``,
    `| Field | Value |`,
    `|---|---|`,
    `| Destination city | ${destinationCity.trim()} |`,
    `| Moving timeline | ${movingTimeline.trim() || "_not specified_"} |`,
    `| Household size | ${householdSize.trim() || "_not specified_"} |`,
    `| Email | ${email.trim()} |`,
    `| Requested tier | ${tier.trim() || "_not specified_"} |`,
    ``,
    `**Specific questions / context:**`,
    ``,
    specificQuestions.trim() ? specificQuestions.trim() : "_none provided_",
    ``,
    `---`,
    `_Submitted via relo-briefings order form at ${new Date().toISOString()}_`,
  ].join("\n");

  try {
    const ghRes = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/issues`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        "User-Agent": "relo-briefings-order-intake",
      },
      body: JSON.stringify({
        title,
        body: bodyMd,
        labels: ["new-order", "needs-fulfillment"],
      }),
    });

    if (!ghRes.ok) {
      const text = await ghRes.text();
      console.error("GitHub issue creation failed", ghRes.status, text);
      res.status(502).json({ ok: false, error: "Failed to record order. Please try again or email us directly." });
      return;
    }

    const issue = await ghRes.json();
    res.status(200).json({ ok: true, issueNumber: issue.number, issueUrl: issue.html_url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: "Unexpected server error" });
  }
};
