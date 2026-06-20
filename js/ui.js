/**
 * ui.js — UI Rendering & State Management
 * Dynamic HTML generation, formatting, toasts, loading states, tab navigation
 */

const UI = (() => {
  let currentTab = 'overview';

  /* ============================================================
     Number & Date Formatting
     ============================================================ */

  function formatNumber(num) {
    if (num === null || num === undefined) return '—';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toLocaleString();
  }

  function formatCurrency(num) {
    if (num === null || num === undefined || isNaN(num)) return '$0.00';
    return '$' + parseFloat(num).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function formatPercent(num) {
    if (num === null || num === undefined || isNaN(num)) return '0.00%';
    return (parseFloat(num) * 100).toFixed(2) + '%';
  }

  function formatDate(dateStr) {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
  }

  function formatRelativeDate(dateStr) {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
    if (days < 365) return `${Math.floor(days / 30)} months ago`;
    return `${Math.floor(days / 365)} years ago`;
  }

  /* ============================================================
     Toast Notifications
     ============================================================ */

  function showToast(message, type = 'info', duration = 4000) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span class="toast-message">${message}</span>
      <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'slideInRight 0.3s ease reverse forwards';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  /* ============================================================
     Loading Skeletons
     ============================================================ */

  function showLoading(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = `
      <div class="skeleton skeleton-value mb-md"></div>
      <div class="skeleton skeleton-text"></div>
      <div class="skeleton skeleton-text short"></div>
    `;
  }

  function showChartLoading(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = `<div class="skeleton skeleton-chart"></div>`;
  }

  /* ============================================================
     Auth Screen
     ============================================================ */

  function renderAuthScreen() {
    const main = document.getElementById('main-content');
    main.innerHTML = `
      <div class="auth-screen">
        <div class="auth-logo">🎬</div>
        <h2>YouTube Creator Hub</h2>
        <p>Connect your YouTube channel to unlock powerful analytics, AI-driven recommendations, and revenue insights — all in one beautiful dashboard.</p>
        <div class="auth-features">
          <div class="auth-feature"><span class="feat-icon">📊</span> Channel Analytics</div>
          <div class="auth-feature"><span class="feat-icon">🤖</span> AI Recommendations</div>
          <div class="auth-feature"><span class="feat-icon">💰</span> Revenue Tracking</div>
          <div class="auth-feature"><span class="feat-icon">🎯</span> CTR & SEO</div>
          <div class="auth-feature"><span class="feat-icon">🔴</span> Live Stream Stats</div>
        </div>
        <button class="btn btn-primary" id="btn-sign-in" onclick="Auth.signIn()" style="font-size:1rem;padding:14px 32px;">
          <svg width="20" height="20" viewBox="0 0 48 48" style="margin-right:8px"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
          Sign in with Google
        </button>
        <div class="mt-md">
          <button class="btn btn-secondary btn-sm" onclick="App.toggleSettings()">⚙️ Configure API Keys</button>
        </div>
      </div>
    `;
  }

  /* ============================================================
     Dashboard
     ============================================================ */

  function renderDashboard() {
    const main = document.getElementById('main-content');
    main.innerHTML = `
      <!-- Stat Cards -->
      <div class="stats-grid" id="stats-grid">
        ${_renderStatCard('stat-subscribers', '👥', 'Subscribers', '—', '', 'animate-in animate-in-delay-1')}
        ${_renderStatCard('stat-views', '👁️', 'Views (28d)', '—', '', 'animate-in animate-in-delay-2')}
        ${_renderStatCard('stat-watchtime', '⏱️', 'Watch Hours', '—', '', 'animate-in animate-in-delay-3')}
        ${_renderStatCard('stat-ctr', '🎯', 'Avg. CTR', '—', '', 'animate-in animate-in-delay-4')}
        ${_renderStatCard('stat-revenue', '💰', 'Revenue (28d)', '—', '', 'animate-in animate-in-delay-5')}
      </div>

      <!-- Tab Navigation -->
      <div class="tabs" id="analytics-tabs">
        <button class="tab-btn active" data-tab="overview" onclick="UI.switchTab('overview')">📈 Overview</button>
        <button class="tab-btn" data-tab="revenue" onclick="UI.switchTab('revenue')">💰 Revenue</button>
        <button class="tab-btn" data-tab="ctr" onclick="UI.switchTab('ctr')">🎯 CTR & Impressions</button>
        <button class="tab-btn" data-tab="reach" onclick="UI.switchTab('reach')">🌍 Reach</button>
        <button class="tab-btn" data-tab="audience" onclick="UI.switchTab('audience')">👥 Audience</button>
      </div>

      <!-- Tab Contents -->
      <div id="tab-overview" class="tab-content active">
        <div class="chart-grid">
          <div class="chart-card animate-in">
            <h3><span class="chart-icon">📈</span> Views Over Time</h3>
            <div class="chart-wrapper"><canvas id="chart-views"></canvas></div>
          </div>
        </div>
        <div class="chart-grid two-col">
          <div class="chart-card animate-in">
            <h3><span class="chart-icon">📊</span> Subscribers Growth</h3>
            <div class="chart-wrapper"><canvas id="chart-subs"></canvas></div>
          </div>
          <div class="chart-card animate-in">
            <h3><span class="chart-icon">🏆</span> Top Videos</h3>
            <div class="chart-wrapper" style="height:320px"><canvas id="chart-top-videos"></canvas></div>
          </div>
        </div>
      </div>

      <div id="tab-revenue" class="tab-content">
        <div class="chart-grid">
          <div class="chart-card">
            <h3><span class="chart-icon">💰</span> Revenue Trend</h3>
            <div class="chart-wrapper"><canvas id="chart-revenue"></canvas></div>
          </div>
        </div>
      </div>

      <div id="tab-ctr" class="tab-content">
        <div class="chart-grid">
          <div class="chart-card">
            <h3><span class="chart-icon">🎯</span> CTR & Impressions</h3>
            <div class="chart-wrapper"><canvas id="chart-ctr"></canvas></div>
          </div>
        </div>
      </div>

      <div id="tab-reach" class="tab-content">
        <div class="chart-grid two-col">
          <div class="chart-card">
            <h3><span class="chart-icon">🔗</span> Traffic Sources</h3>
            <div class="chart-wrapper"><canvas id="chart-traffic"></canvas></div>
          </div>
          <div class="chart-card">
            <h3><span class="chart-icon">🌍</span> Geographic Reach</h3>
            <div class="chart-wrapper" style="height:320px"><canvas id="chart-geography"></canvas></div>
          </div>
        </div>
      </div>

      <div id="tab-audience" class="tab-content">
        <div class="chart-grid">
          <div class="chart-card">
            <h3><span class="chart-icon">👥</span> Audience Demographics</h3>
            <div class="chart-wrapper"><canvas id="chart-demographics"></canvas></div>
          </div>
        </div>
      </div>

      <!-- Video Table -->
      <div class="mb-xl" id="videos-section">
        <div class="section-header">
          <h2>📹 Your Videos</h2>
          <div class="section-controls">
            <div class="search-wrapper">
              <input type="text" class="search-input" id="video-search" placeholder="Search videos..." oninput="UI.filterVideos(this.value)">
            </div>
          </div>
        </div>
        <div class="video-table-container" id="video-table-container">
          <div class="empty-state"><div class="spinner spinner-lg"></div><p class="mt-md">Loading videos...</p></div>
        </div>
      </div>

      <!-- AI Recommendations -->
      <div class="ai-section" id="ai-section">
        <div class="ai-header">
          <h2>🤖 AI Recommendations <span class="ai-badge">Gemini Flash</span></h2>
          <button class="btn btn-accent" id="btn-generate-ai" onclick="App.generateAI()">
            ✨ Generate Insights
          </button>
        </div>
        <div class="ai-grid" id="ai-grid">
          <div class="empty-state" style="grid-column:1/-1">
            <div class="empty-icon">🧠</div>
            <p>Click "Generate Insights" to get AI-powered recommendations for your channel.</p>
          </div>
        </div>
      </div>
    `;
  }

  function _renderStatCard(cls, icon, label, value, change, animClass = '') {
    return `
      <div class="stat-card ${cls} ${animClass}">
        <div class="stat-icon">${icon}</div>
        <div class="stat-label">${label}</div>
        <div class="stat-value" id="${cls}-value">${value}</div>
        ${change ? `<div class="stat-change ${parseFloat(change) >= 0 ? 'positive' : 'negative'}">${parseFloat(change) >= 0 ? '▲' : '▼'} ${change}</div>` : '<div class="stat-change" id="' + cls + '-change"></div>'}
      </div>
    `;
  }

  /* ============================================================
     Update Stat Cards
     ============================================================ */

  function updateStatCards(channel, totals, ctrTotals, revenueTotals) {
    _updateValue('stat-subscribers-value', formatNumber(channel.subscriberCount));
    _updateValue('stat-views-value', formatNumber(totals.views));
    _updateValue('stat-watchtime-value', formatNumber(Math.round((totals.estimatedMinutesWatched || 0) / 60)));
    _updateValue('stat-ctr-value', ctrTotals.impressionsClickThroughRate !== undefined ? formatPercent(ctrTotals.impressionsClickThroughRate) : 'N/A');
    _updateValue('stat-revenue-value', revenueTotals.estimatedRevenue !== undefined ? formatCurrency(revenueTotals.estimatedRevenue) : 'N/A');
  }

  function _updateValue(id, value) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = value;
      el.style.animation = 'countUp 0.4s ease';
    }
  }

  /* ============================================================
     Video Table
     ============================================================ */

  let allVideosData = [];

  function renderVideoTable(videos) {
    allVideosData = videos;
    const container = document.getElementById('video-table-container');
    if (!container) return;

    if (!videos || videos.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="empty-icon">📹</div><p>No videos found</p></div>`;
      return;
    }

    container.innerHTML = `
      <table class="video-table">
        <thead>
          <tr>
            <th onclick="UI.sortVideos('title')">Video</th>
            <th onclick="UI.sortVideos('viewCount')">Views</th>
            <th onclick="UI.sortVideos('likeCount')">Likes</th>
            <th onclick="UI.sortVideos('commentCount')">Comments</th>
            <th onclick="UI.sortVideos('duration')">Duration</th>
            <th onclick="UI.sortVideos('publishedAt')">Published</th>
          </tr>
        </thead>
        <tbody id="video-tbody">
          ${videos.map(v => _renderVideoRow(v)).join('')}
        </tbody>
      </table>
    `;
  }

  function _renderVideoRow(v) {
    return `
      <tr>
        <td>
          <div class="video-title-cell">
            <img class="video-thumb" src="${v.thumbnail}" alt="" loading="lazy" onerror="this.style.display='none'">
            <div>
              <div class="video-title-text">${_escapeHtml(v.title)}</div>
              <div class="video-title-date">${formatRelativeDate(v.publishedAt)}</div>
            </div>
          </div>
        </td>
        <td><span class="metric-value">${formatNumber(v.viewCount)}</span></td>
        <td><span class="metric-value">${formatNumber(v.likeCount)}</span></td>
        <td><span class="metric-value">${formatNumber(v.commentCount)}</span></td>
        <td><span class="metric-value text-muted">${v.duration || '—'}</span></td>
        <td><span class="text-muted" style="font-size:0.8rem">${formatDate(v.publishedAt)}</span></td>
      </tr>
    `;
  }

  let sortField = 'publishedAt';
  let sortDir = 'desc';

  function sortVideos(field) {
    if (sortField === field) {
      sortDir = sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      sortField = field;
      sortDir = 'desc';
    }

    allVideosData.sort((a, b) => {
      let aVal = a[field];
      let bVal = b[field];
      if (field === 'title') {
        aVal = (aVal || '').toLowerCase();
        bVal = (bVal || '').toLowerCase();
        return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      if (field === 'publishedAt') {
        aVal = new Date(aVal || 0).getTime();
        bVal = new Date(bVal || 0).getTime();
      }
      aVal = aVal || 0;
      bVal = bVal || 0;
      return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
    });

    const tbody = document.getElementById('video-tbody');
    if (tbody) {
      tbody.innerHTML = allVideosData.map(v => _renderVideoRow(v)).join('');
    }
  }

  function filterVideos(query) {
    const q = query.toLowerCase().trim();
    const filtered = q ? allVideosData.filter(v => (v.title || '').toLowerCase().includes(q)) : allVideosData;
    const tbody = document.getElementById('video-tbody');
    if (tbody) {
      tbody.innerHTML = filtered.map(v => _renderVideoRow(v)).join('');
    }
  }

  /* ============================================================
     AI Recommendations
     ============================================================ */

  function renderAIRecommendations(recommendations, tokenInfo) {
    const grid = document.getElementById('ai-grid');
    if (!grid) return;

    const categories = [
      { key: 'upload_strategy', icon: '📤', title: 'Upload Strategy', fields: ['best_upload_times', 'optimal_frequency', 'content_gaps'] },
      { key: 'live_streaming', icon: '🔴', title: 'Live Streaming', fields: ['best_stream_times', 'engagement_tips', 'game_recommendations'] },
      { key: 'ctr_optimization', icon: '🎯', title: 'CTR Optimization', fields: ['thumbnail_advice', 'title_patterns', 'current_ctr_analysis'] },
      { key: 'seo', icon: '🔍', title: 'SEO', fields: ['keyword_suggestions', 'tag_improvements', 'description_tips'] },
      { key: 'reach', icon: '🌍', title: 'Reach & Growth', fields: ['traffic_source_analysis', 'growth_opportunities', 'collaboration_ideas'] },
      { key: 'revenue', icon: '💰', title: 'Revenue', fields: ['monetization_tips', 'rpm_optimization', 'revenue_forecast'] },
    ];

    grid.innerHTML = categories.map((cat, i) => {
      const data = recommendations[cat.key] || {};
      const items = cat.fields.map(f => {
        const label = f.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        return `<li><strong>${label}:</strong> ${_escapeHtml(data[f] || 'No data')}</li>`;
      }).join('');

      return `
        <div class="ai-card animate-in animate-in-delay-${i + 1}">
          <div class="ai-card-header">
            <div class="ai-card-icon">${cat.icon}</div>
            <div>
              <div class="ai-card-title">${cat.title}</div>
              <div class="ai-card-subtitle">AI-powered insight</div>
            </div>
          </div>
          <div class="ai-card-body">
            <ul>${items}</ul>
          </div>
        </div>
      `;
    }).join('');

    // Token info footer
    if (tokenInfo) {
      grid.innerHTML += `
        <div class="ai-token-info" style="grid-column:1/-1">
          🔢 Tokens used — Input: ${tokenInfo.inputTokens} | Output: ${tokenInfo.outputTokens} | Total: ${tokenInfo.totalTokens}
        </div>
      `;
    }
  }

  function showAILoading() {
    const grid = document.getElementById('ai-grid');
    if (grid) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <div class="spinner spinner-lg"></div>
          <p class="mt-md">Generating AI recommendations...</p>
          <p class="text-muted" style="font-size:0.78rem;margin-top:8px">Compressing analytics data & querying Gemini Flash</p>
        </div>
      `;
    }
  }

  /* ============================================================
     Tab Navigation
     ============================================================ */

  function switchTab(tabName) {
    currentTab = tabName;
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    // Update tab contents
    document.querySelectorAll('.tab-content').forEach(content => {
      content.classList.toggle('active', content.id === `tab-${tabName}`);
    });
  }

  /* ============================================================
     Header
     ============================================================ */

  function updateHeader(channel) {
    const badge = document.getElementById('channel-badge');
    const signInBtn = document.getElementById('header-sign-in');
    const signOutBtn = document.getElementById('header-sign-out');

    if (channel) {
      if (badge) {
        badge.innerHTML = `<img src="${channel.thumbnail}" alt="${_escapeHtml(channel.title)}"><span>${_escapeHtml(channel.title)}</span>`;
        badge.classList.remove('hidden');
      }
      if (signInBtn) signInBtn.classList.add('hidden');
      if (signOutBtn) signOutBtn.classList.remove('hidden');
    } else {
      if (badge) badge.classList.add('hidden');
      if (signInBtn) signInBtn.classList.remove('hidden');
      if (signOutBtn) signOutBtn.classList.add('hidden');
    }
  }

  /* ============================================================
     Settings Panel
     ============================================================ */

  function renderSettings() {
    const panel = document.getElementById('settings-panel');
    if (!panel) return;

    const clientId = localStorage.getItem(CONFIG.STORAGE_KEYS.CLIENT_ID) || '';
    const geminiKey = localStorage.getItem(CONFIG.STORAGE_KEYS.GEMINI_KEY) || '';
    const startDate = localStorage.getItem(CONFIG.STORAGE_KEYS.DATE_START) || CONFIG.DEFAULT_START_DATE;
    const endDate = localStorage.getItem(CONFIG.STORAGE_KEYS.DATE_END) || CONFIG.DEFAULT_END_DATE;

    panel.innerHTML = `
      <h3 style="margin-bottom:var(--space-lg);display:flex;align-items:center;gap:8px">⚙️ Settings</h3>
      <div class="settings-grid">
        <div class="settings-group">
          <label for="setting-client-id">Google OAuth Client ID</label>
          <input type="text" id="setting-client-id" placeholder="xxxx.apps.googleusercontent.com" value="${_escapeHtml(clientId)}">
          <div class="hint">From Google Cloud Console → Credentials → OAuth 2.0 Client ID</div>
        </div>
        <div class="settings-group">
          <label for="setting-gemini-key">Gemini API Key</label>
          <input type="password" id="setting-gemini-key" placeholder="AIza..." value="${_escapeHtml(geminiKey)}">
          <div class="hint">From Google AI Studio → API Keys</div>
        </div>
        <div class="settings-group">
          <label>Date Range</label>
          <div class="date-range">
            <input type="date" id="setting-date-start" value="${startDate}">
            <span>to</span>
            <input type="date" id="setting-date-end" value="${endDate}">
          </div>
        </div>
      </div>
      <div style="margin-top:var(--space-lg);display:flex;gap:var(--space-sm)">
        <button class="btn btn-accent btn-sm" onclick="App.saveSettings()">💾 Save Settings</button>
        <button class="btn btn-secondary btn-sm" onclick="App.toggleSettings()">Close</button>
      </div>
    `;
  }

  /* ============================================================
     Helpers
     ============================================================ */

  function _escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /* ============================================================
     Public API
     ============================================================ */

  return {
    formatNumber,
    formatCurrency,
    formatPercent,
    formatDate,
    showToast,
    showLoading,
    showChartLoading,
    renderAuthScreen,
    renderDashboard,
    updateStatCards,
    renderVideoTable,
    renderAIRecommendations,
    showAILoading,
    switchTab,
    updateHeader,
    renderSettings,
    sortVideos,
    filterVideos,
  };
})();
