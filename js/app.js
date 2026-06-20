/**
 * app.js — Main Application Orchestrator
 * Boot sequence, data fetching, event handling, state management
 */

const App = (() => {
  let channelData = null;
  let analyticsData = {
    overview: [],
    revenue: [],
    ctr: [],
    topVideos: [],
    trafficSources: [],
    demographics: [],
    geography: [],
    liveStreams: [],
  };
  let videosData = [];
  let settingsVisible = false;

  /* ============================================================
     Boot Sequence
     ============================================================ */

  function init() {
    // Render settings panel
    UI.renderSettings();

    // Check if we have a client ID
    const clientId = localStorage.getItem(CONFIG.STORAGE_KEYS.CLIENT_ID);
    if (clientId) {
      Auth.init(clientId, _onAuthChange);
    } else {
      UI.renderAuthScreen();
    }
  }

  /**
   * Called when auth state changes
   */
  function _onAuthChange(isAuthenticated) {
    if (isAuthenticated) {
      UI.renderDashboard();
      _loadAllData();
    } else {
      channelData = null;
      UI.renderAuthScreen();
      UI.updateHeader(null);
    }
  }

  /* ============================================================
     Data Loading
     ============================================================ */

  async function _loadAllData() {
    try {
      UI.showToast('Loading channel data...', 'info', 2000);

      // Get date range
      const startDate = localStorage.getItem(CONFIG.STORAGE_KEYS.DATE_START) || CONFIG.DEFAULT_START_DATE;
      const endDate = localStorage.getItem(CONFIG.STORAGE_KEYS.DATE_END) || CONFIG.DEFAULT_END_DATE;

      // Fetch channel info first
      channelData = await YouTubeData.getMyChannel();
      UI.updateHeader(channelData);

      // Fetch analytics and videos in parallel
      const [
        overview,
        revenue,
        ctr,
        topVideos,
        trafficSources,
        demographics,
        geography,
        totals,
        ctrTotals,
        revenueTotals,
        uploadedVideos,
        liveStreams,
      ] = await Promise.all([
        YouTubeAnalytics.getChannelOverview(startDate, endDate).catch(() => []),
        YouTubeAnalytics.getRevenue(startDate, endDate).catch(() => []),
        YouTubeAnalytics.getCTR(startDate, endDate).catch(() => []),
        YouTubeAnalytics.getTopVideos(startDate, endDate).catch(() => []),
        YouTubeAnalytics.getTrafficSources(startDate, endDate).catch(() => []),
        YouTubeAnalytics.getDemographics(startDate, endDate).catch(() => []),
        YouTubeAnalytics.getGeography(startDate, endDate).catch(() => []),
        YouTubeAnalytics.getAggregateTotals(startDate, endDate).catch(() => ({})),
        YouTubeAnalytics.getAggregateCTR(startDate, endDate).catch(() => ({})),
        YouTubeAnalytics.getAggregateRevenue(startDate, endDate).catch(() => ({})),
        YouTubeData.getUploadedVideos(channelData.uploadsPlaylistId, 50).catch(() => []),
        YouTubeData.getLiveBroadcasts().catch(() => []),
      ]);

      analyticsData = { overview, revenue, ctr, topVideos, trafficSources, demographics, geography, liveStreams };

      // Update stat cards
      UI.updateStatCards(channelData, totals, ctrTotals, revenueTotals);

      // Render charts
      _renderCharts();

      // Fetch video stats and render table
      await _loadVideoTable(uploadedVideos);

      UI.showToast('Dashboard loaded successfully!', 'success');

    } catch (error) {
      console.error('Error loading data:', error);
      UI.showToast('Error: ' + error.message, 'error', 6000);
    }
  }

  function _renderCharts() {
    const { overview, revenue, ctr, topVideos, trafficSources, demographics, geography } = analyticsData;

    // Overview tab
    if (overview.length > 0) {
      Charts.renderViewsChart(overview);
      Charts.renderSubsChart(overview);
    }

    // Top videos
    if (topVideos.length > 0) {
      // Build a title map from uploaded videos
      const titleMap = {};
      videosData.forEach(v => { titleMap[v.videoId] = v.title; });
      Charts.renderTopVideosChart(topVideos.slice(0, 10), titleMap);
    }

    // Revenue tab
    if (revenue.length > 0) {
      Charts.renderRevenueChart(revenue);
    }

    // CTR tab
    if (ctr.length > 0) {
      Charts.renderCTRChart(ctr);
    }

    // Reach tab
    if (trafficSources.length > 0) {
      Charts.renderTrafficChart(trafficSources);
    }
    if (geography.length > 0) {
      Charts.renderGeographyChart(geography);
    }

    // Audience tab
    if (demographics.length > 0) {
      Charts.renderDemographicsChart(demographics);
    }
  }

  async function _loadVideoTable(uploadedVideos) {
    if (!uploadedVideos || uploadedVideos.length === 0) {
      UI.renderVideoTable([]);
      return;
    }

    try {
      const videoIds = uploadedVideos.map(v => v.videoId);
      const stats = await YouTubeData.getVideoStats(videoIds);

      // Merge video info with stats
      videosData = uploadedVideos.map(v => ({
        ...v,
        ...(stats[v.videoId] || {}),
      }));

      UI.renderVideoTable(videosData);

      // Re-render top videos chart with titles now available
      if (analyticsData.topVideos.length > 0) {
        const titleMap = {};
        videosData.forEach(v => { titleMap[v.videoId] = v.title; });
        Charts.renderTopVideosChart(analyticsData.topVideos.slice(0, 10), titleMap);
      }

    } catch (error) {
      console.error('Error loading video stats:', error);
      UI.renderVideoTable(uploadedVideos);
    }
  }

  /* ============================================================
     AI Recommendations
     ============================================================ */

  async function generateAI() {
    if (!channelData) {
      UI.showToast('Please sign in first', 'warning');
      return;
    }

    const geminiKey = localStorage.getItem(CONFIG.STORAGE_KEYS.GEMINI_KEY);
    if (!geminiKey) {
      UI.showToast('Please add your Gemini API key in Settings', 'warning');
      toggleSettings();
      return;
    }

    const btn = document.getElementById('btn-generate-ai');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Generating...';
    }

    UI.showAILoading();

    try {
      const { recommendations, tokenInfo } = await GeminiAI.getRecommendations(channelData, analyticsData);
      UI.renderAIRecommendations(recommendations, tokenInfo);
      UI.showToast(`AI insights generated! (${tokenInfo.totalTokens} tokens used)`, 'success');
    } catch (error) {
      console.error('AI error:', error);
      UI.showToast('AI Error: ' + error.message, 'error', 6000);
      const grid = document.getElementById('ai-grid');
      if (grid) {
        grid.innerHTML = `
          <div class="empty-state" style="grid-column:1/-1">
            <div class="empty-icon">⚠️</div>
            <p>Failed to generate recommendations. ${error.message}</p>
            <button class="btn btn-secondary btn-sm mt-md" onclick="App.generateAI()">Try Again</button>
          </div>
        `;
      }
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '✨ Generate Insights';
      }
    }
  }

  /* ============================================================
     Settings
     ============================================================ */

  function toggleSettings() {
    settingsVisible = !settingsVisible;
    const panel = document.getElementById('settings-panel');
    if (panel) {
      panel.classList.toggle('hidden', !settingsVisible);
      if (settingsVisible) UI.renderSettings();
    }
  }

  function saveSettings() {
    const clientId = document.getElementById('setting-client-id')?.value.trim();
    const geminiKey = document.getElementById('setting-gemini-key')?.value.trim();
    const dateStart = document.getElementById('setting-date-start')?.value;
    const dateEnd = document.getElementById('setting-date-end')?.value;

    if (clientId) localStorage.setItem(CONFIG.STORAGE_KEYS.CLIENT_ID, clientId);
    if (geminiKey) localStorage.setItem(CONFIG.STORAGE_KEYS.GEMINI_KEY, geminiKey);
    if (dateStart) localStorage.setItem(CONFIG.STORAGE_KEYS.DATE_START, dateStart);
    if (dateEnd) localStorage.setItem(CONFIG.STORAGE_KEYS.DATE_END, dateEnd);

    UI.showToast('Settings saved!', 'success');

    // Re-init auth if client ID changed
    if (clientId) {
      Auth.init(clientId, _onAuthChange);
    }

    toggleSettings();
  }

  /**
   * Refresh all data
   */
  async function refresh() {
    if (!Auth.isAuthenticated()) {
      UI.showToast('Please sign in first', 'warning');
      return;
    }
    Charts.destroyAll();
    UI.renderDashboard();
    await _loadAllData();
  }

  /* ============================================================
     Public API
     ============================================================ */

  return {
    init,
    generateAI,
    toggleSettings,
    saveSettings,
    refresh,
  };
})();

// Boot when DOM is ready
document.addEventListener('DOMContentLoaded', App.init);
