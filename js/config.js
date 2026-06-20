/**
 * config.js — Central Configuration
 * API endpoints, scopes, defaults, and Gemini prompts
 */

const CONFIG = {
  // Google OAuth2
  SCOPES: [
    'https://www.googleapis.com/auth/youtube.readonly',
    'https://www.googleapis.com/auth/yt-analytics.readonly',
    'https://www.googleapis.com/auth/yt-analytics-monetary.readonly'
  ].join(' '),

  // API base URLs
  YT_DATA_API: 'https://www.googleapis.com/youtube/v3',
  YT_ANALYTICS_API: 'https://youtubeanalytics.googleapis.com/v2',
  GEMINI_API: 'https://generativelanguage.googleapis.com/v1beta',

  // Default date range (last 28 days)
  get DEFAULT_START_DATE() {
    const d = new Date();
    d.setDate(d.getDate() - 28);
    return d.toISOString().split('T')[0];
  },
  get DEFAULT_END_DATE() {
    const d = new Date();
    d.setDate(d.getDate() - 1); // Analytics data is delayed by ~2 days
    return d.toISOString().split('T')[0];
  },

  // Gemini
  GEMINI_MODEL: 'gemini-2.5-flash',

  // Token-optimized system prompt (~130 tokens)
  GEMINI_SYSTEM_PROMPT: `You are a YouTube growth strategist AI. Given channel analytics JSON, return ONLY a JSON object with actionable recommendations. Be specific with numbers/times. No markdown, no explanation outside JSON. Keep each recommendation under 25 words. Focus on: upload timing, live streaming, CTR, SEO, reach, revenue.`,

  // Chart colors
  CHART_COLORS: {
    red: '#ff0033',
    cyan: '#00d4ff',
    gold: '#ffd700',
    green: '#00e676',
    purple: '#b14dff',
    orange: '#ff9100',
    pink: '#ff4d6a',
    blue: '#4d8dff',
    redAlpha: 'rgba(255, 0, 51, 0.15)',
    cyanAlpha: 'rgba(0, 212, 255, 0.15)',
    goldAlpha: 'rgba(255, 215, 0, 0.15)',
    greenAlpha: 'rgba(0, 230, 118, 0.15)',
    purpleAlpha: 'rgba(177, 77, 255, 0.15)',
  },

  // localStorage keys
  STORAGE_KEYS: {
    GEMINI_KEY: 'yt_dash_gemini_key',
    CLIENT_ID: 'yt_dash_client_id',
    ACCESS_TOKEN: 'yt_dash_access_token',
    TOKEN_EXPIRY: 'yt_dash_token_expiry',
    DATE_START: 'yt_dash_date_start',
    DATE_END: 'yt_dash_date_end',
  }
};
