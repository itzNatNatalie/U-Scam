# U-Scam

U-Scam is a scam-awareness website prototype developed for students at Universiti Teknologi PETRONAS (UTP). It brings together scam checks, campus experiences, learning activities and reporting guidance.

The project explores how these resources can be organised into one accessible website, helping students recognise suspicious situations and find relevant support.

## Project Features

### Campus Alerts

Campus Alerts combines scam information and related student stories into a single section. Stories are grouped by common scam patterns so users can compare experiences and recognise repeated tactics.

Users can search and filter by scam category, platform, language and campus location. Example stories are labelled as demo content, while community submissions are treated as unverified reports.

### Number and Bank Account Checks

Users can check phone numbers and bank account numbers through an external lookup service. Where available, results include report counts, warning flags and risk information.

The page also displays relevant campus reports and provides a direct link to Semak Mule (PDRM). A search returning no reports does not establish that a number or account is safe.

### Suspicious-Link Checks

The link checker analyses URL text for warning signs such as:

- Look-alike domain spelling.
- Misleading subdomains.
- Shortened links.
- Encoded characters and embedded destinations.
- Address structures that obscure the actual host.

Analysis takes place on the user’s device. The checker does not visit websites or follow redirects, so it cannot confirm the safety of a destination.

### “I Kena Scam” Support Page

This section organises suggested actions for situations such as transferring money, sharing passwords or OTPs, and encountering impersonation.

It includes:

- A clickable call action for 997.
- Bank and e-wallet reporting information.
- Telco reporting and escalation channels.
- UTP support contacts, including Student Affairs (SA).
- An incident-summary form.
- Checklists for tracking completed steps.

An optional next-step guide directs users to relevant information based on their situation.

### Sharing Experiences

Users can share a scam experience or flag a suspicious number. The form encourages descriptions of the scam method without including unnecessary personal information.

Submissions are unverified and should not be treated as evidence of wrongdoing.

### Learning and Demo Rewards

Short modules, scenarios and quizzes introduce common scam tactics. Demo points and a rewards catalogue illustrate a possible approach to encouraging participation.

The rewards are part of the prototype and do not represent actual redeemable benefits.

### Language Support

The interface supports English, Bahasa Melayu and Chinese, with responsive layouts for mobile and desktop use.

## Technical Overview

The interface uses HTML, CSS and JavaScript. Number and account lookups run through a server-side API function, keeping the API key outside browser code.

The Netlify export includes the frontend, a Netlify Function and deployment configuration. Link analysis runs locally using domain rules based on the Public Suffix List.

## Current Limitations

This is a prototype rather than a production reporting platform.

- Stories, reports, checklist progress and demo points are stored on the current device in the standalone version.
- Submissions are not shared across users or reviewed through a moderation system.
- Some campus content is demonstration data.
- Live lookups depend on API configuration, availability and usage limits.
- Automated checks provide warning signals rather than definitive scam assessments.

U-Scam is a student project and is not operated by PDRM, any bank, telco or social-media platform.

## Possible Further Development

Further work could include shared storage, report moderation, stronger abuse prevention and verification of campus support information with relevant university departments.
