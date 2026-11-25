# AI Fake News & Media Analyzer - Frontend

Modern, responsive cybersecurity & intelligence dashboard built with React 18, Vite, Tailwind CSS, Lucide icons, and Recharts.

## Features

- **Dark Cyber & Navy Theme**: Professional aesthetic with glassmorphism, glowing badges, and custom scrollbars
- **Landing Page**: Complete hero presentation, feature showcase, pipeline methodology, and call-to-actions
- **Interactive Dashboard**: Real-time telemetry, 7-day credibility area chart, media format donut chart, recent evaluations
- **Text & Article Analyzer**: Dual mode for raw text inputs or live URL scraping with SSRF protection
- **Image Authenticity & ELA**: Drag-and-drop file upload with live preview and deep forensic results
- **Video Verification & Keyframe Inspector**: Background task polling with animated progress bar and keyframe gallery
- **Institutional Fact Checker**: Claim corroboration with supporting vs contradicting citations and live links
- **History & Archive**: Search, filter by format/verdict, modal detail view, and record deletion
- **Analyst Profile**: Account management, security updates, and session control

## Running Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs on `http://localhost:5173`, proxying `/api` requests to FastAPI on port 8000.
To produce production bundle:
```bash
npm run build
```
