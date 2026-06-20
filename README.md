# YouTube Creator Hub — AI-Powered Analytics Dashboard

A premium, static-site dashboard that integrates **YouTube Data API v3**, **YouTube Analytics API v2**, and **Google Gemini AI** to deliver actionable, token-efficient recommendations for your channel.

![Dashboard](https://img.shields.io/badge/Status-Production-brightgreen) ![License](https://img.shields.io/badge/License-MIT-blue) ![APIs](https://img.shields.io/badge/APIs-YouTube%20%2B%20Gemini-red)

---

## ✨ Features

- **📊 Channel Analytics** — Views, watch time, subscriber growth with interactive Chart.js visualizations
- **💰 Revenue Tracking** — Daily estimated revenue trends and totals
- **🎯 CTR & Impressions** — Click-through rate analysis with dual-axis charts
- **🌍 Geographic Reach** — View distribution by country
- **👥 Demographics** — Audience age and gender breakdown
- **🔗 Traffic Sources** — Where your viewers come from
- **🔴 Live Stream Stats** — Active broadcasts and performance
- **🤖 AI Recommendations** — Gemini Flash-powered insights with ~1,100 tokens per call
- **🎨 Premium Dark UI** — Glassmorphism, gradient accents, micro-animations

---

## 🚀 Setup Guide

### 1. Google Cloud Console Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. **Create a new project** (or select an existing one)
3. **Enable APIs**:
   - Navigate to **APIs & Services → Library**
   - Search and enable: **YouTube Data API v3**
   - Search and enable: **YouTube Analytics API**
4. **OAuth Consent Screen**:
   - Go to **APIs & Services → OAuth consent screen**
   - Select **External** user type
   - Fill in the app name, user support email, and developer email
   - Add scopes:
     - `youtube.readonly`
     - `yt-analytics.readonly`
     - `yt-analytics-monetary.readonly`
   - Add your Google account as a **test user**
5. **Create OAuth Client ID**:
   - Go to **APIs & Services → Credentials**
   - Click **Create Credentials → OAuth client ID**
   - Application type: **Web application**
   - **Authorized JavaScript origins**: Add your GitHub Pages URL
     - `https://yourusername.github.io` (production)
     - `http://localhost` (local testing, if needed)
   - Copy the **Client ID** (you'll enter it in the dashboard settings)

### 2. Get Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Click **Get API Key** → **Create API Key**
3. Copy the key (starts with `AIza...`)

### 3. Deploy to GitHub Pages

```bash
# Create a new repository on GitHub, then:
cd "Youtube API"
git init
git add .
git commit -m "Initial commit: YouTube Creator Hub"
git branch -M main
git remote add origin https://github.com/yourusername/youtube-creator-hub.git
git push -u origin main
```

4. On GitHub, go to **Settings → Pages**
5. Set source to **Deploy from a branch** → `main` → `/ (root)`
6. Your dashboard will be live at: `https://yourusername.github.io/youtube-creator-hub/`

### 4. Configure the Dashboard

1. Open your dashboard URL
2. Click **⚙️ Settings**
3. Enter your **Google OAuth Client ID** and **Gemini API Key**
4. Click **Save Settings**
5. Click **Sign In** and authorize with Google

---

## 🏗️ Project Structure

```
├── index.html               # Main SPA entry point
├── css/
│   └── styles.css           # Complete design system
├── js/
│   ├── config.js            # API configuration & constants
│   ├── auth.js              # Google OAuth2 authentication
│   ├── youtube-data.js      # YouTube Data API v3 service
│   ├── youtube-analytics.js # YouTube Analytics API v2 service
│   ├── gemini.js            # Gemini AI (token-optimized)
│   ├── charts.js            # Chart.js visualizations
│   ├── ui.js                # UI rendering & state
│   └── app.js               # Main orchestrator
├── README.md
└── .gitignore
```

---

## 🔒 Security

- **No server-side code** — this is a purely static site
- **API keys are entered at runtime** via the UI, stored in `localStorage` only
- **OAuth Client ID is safe to expose** (it's public by design)
- **Access tokens expire** after 1 hour and require re-authentication
- **Never commit secrets** — the `.gitignore` excludes `.env` files

---

## 🤖 Gemini Token Optimization

The AI engine uses several strategies to minimize token usage:

| Strategy | Savings |
|----------|---------|
| Pre-compress analytics into ~500-token JSON | ~80% input reduction |
| Structured JSON schema output | ~60% output reduction |
| Concise system prompt (~130 tokens) | Minimal overhead |
| Single-shot calls (no chat history) | No context bloat |
| **Total per call** | **~1,100 tokens** |

---

## 📄 License

MIT License — built for YouTube creators who want data-driven growth.
