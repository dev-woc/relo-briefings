# Relo Briefings

A content product: free sample relocation briefing + paid custom-briefing
order intake for people moving to a new city or neighborhood.

**Live site:** see repo description / deployment URL below.

## What this repo contains

- `index.html` — the full landing page: a free, detailed sample briefing
  ("Moving to Austin, TX") plus the paid-briefing pitch, pricing stub
  ($39 / $59 / $79), and the order-intake form.
- `api/order.js` — Vercel serverless function. Receives the order form
  POST and opens a GitHub Issue in this repo (labeled `new-order`,
  `needs-fulfillment`) with the customer's details, so orders land
  somewhere a human (or agent) actually sees them.
- `vercel.json` — deployment config for the static page + serverless API.

## How orders flow

1. Visitor fills out the form (destination city, timeline, household
   size, email, tier interest, specific questions).
2. Browser POSTs JSON to `/api/order`.
3. The function validates input, then creates a GitHub Issue via the
   GitHub REST API using a `GITHUB_TOKEN` repo secret (fine-grained PAT
   with `Issues: write` on this repo) set as a Vercel environment
   variable.
4. No payment is collected yet — pricing is a stub. The confirmation
   message tells the customer we'll follow up by email with payment
   instructions.

## Fulfilling a custom briefing (research checklist)

When a `new-order` issue comes in, work through this checklist and
reply to the customer by email once the report is done. Budget roughly
1–3 hours of research per briefing depending on tier.

### 1. Intake review
- [ ] Read the destination city/neighborhood, timeline, household size,
      tier, and specific questions from the issue.
- [ ] If the destination is ambiguous (common city name, no state), email
      to confirm before starting.

### 2. Commute patterns
- [ ] Identify the metro's main highway/transit chokepoints (search
      "[city] traffic worst corridor", local DOT site, Google Maps at
      peak vs. off-peak for the customer's likely commute pair if known).
- [ ] Note transit availability (does the city have real rail/BRT, or is
      it car-dependent?).
- [ ] Note bike/walk infrastructure quality in the candidate neighborhoods.

### 3. Cost of living
- [ ] Pull current rent ranges from a live listings site (Zillow,
      Apartments.com, Redfin) for the specific neighborhoods in scope —
      do not reuse old cached numbers.
- [ ] State income tax (yes/no, rate) and property tax rate for the
      specific county/city.
- [ ] Median home price or rent, sourced and dated in the report.

### 4. Utility setup
- [ ] Identify the electric utility or whether it's a deregulated
      choice market (if Texas, point to powertochoose.org; otherwise
      find the equivalent incumbent utility).
- [ ] Water/wastewater provider and typical setup process/timing.
- [ ] Internet providers serving the specific address if given (ask the
      customer for the address or at least ZIP if not provided).
- [ ] Gas provider if applicable.
- [ ] DMV/driver's license and vehicle registration requirements and
      typical wait times for that state.

### 5. School districts (always caveated)
- [ ] Identify the relevant district(s) for the neighborhoods in scope.
- [ ] Pull current ratings from the state education agency (not just
      third-party ranking sites) and note that boundaries can change.
- [ ] Explicitly tell the customer to confirm the exact attendance zone
      for any specific address with the district directly before
      buying/signing a lease based on schools.

### 6. Neighborhood vibe
- [ ] For each neighborhood in scope: who lives there, price point,
      walkability, dining/retail character, any clear trend (gentrifying,
      family-heavy, high-rise, etc.).
- [ ] Pull from local subreddits, Niche.com, city planning docs, and
      recent local news for texture — cross-check at least two sources.
- [ ] Flag anything that's a fast-changing situation (e.g., new transit
      line under construction, major employer moving in/out).

### 7. Specific questions
- [ ] Directly answer whatever the customer wrote in "specific
      questions" — this is often the highest-value part of the report.

### 8. Write and deliver
- [ ] Write the final report in the same structure as the Austin sample
      (commute / cost of living / utilities / schools / vibe / direct
      answers), clearly marking anything still illustrative vs. verified.
- [ ] Email the report + a reminder to verify address-specific details
      locally before final decisions.
- [ ] Close the GitHub issue with a short note and link/attach the
      delivered report for recordkeeping.

## Local development

```bash
npm install -g vercel   # if not already installed
vercel dev
```

## Deployment

Deployed on Vercel. Required environment variable:

- `GITHUB_TOKEN` — a token with `Issues: write` scope on
  `dev-woc/relo-briefings`, set in the Vercel project's Environment
  Variables settings (not committed to the repo).

## Disclaimer

The sample Austin briefing blends verified, broadly-stable facts (no
state income tax, I-35 congestion, muni-owned Austin Energy, etc.) with
illustrative figures for anything that changes often (specific rents,
toll rates, home prices). Those spots are explicitly flagged in the
page itself. Paid briefings replace every flagged estimate with
numbers sourced for the customer's actual target date and address.
