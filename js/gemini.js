/**
 * gemini.js — Gemini AI Recommendation Engine
 * Token-optimized: compresses analytics data before sending,
 * uses structured JSON output to minimize response tokens
 */

const GeminiAI = (() => {

  /**
   * Compress full analytics data into a compact summary for Gemini
   * This reduces input tokens by ~80% compared to raw data
   */
  function _compressAnalytics(channelData, analyticsData) {
    const { overview, revenue, ctr, topVideos, trafficSources, demographics, geography, liveStreams } = analyticsData;

    // Compute aggregates from daily data
    const totalViews = overview.reduce((s, d) => s + (d.views || 0), 0);
    const totalWatchMin = overview.reduce((s, d) => s + (d.estimatedMinutesWatched || 0), 0);
    const totalSubsGained = overview.reduce((s, d) => s + (d.subscribersGained || 0), 0);
    const totalSubsLost = overview.reduce((s, d) => s + (d.subscribersLost || 0), 0);
    const totalLikes = overview.reduce((s, d) => s + (d.likes || 0), 0);

    // Compute average CTR
    const avgCTR = ctr.length > 0
      ? (ctr.reduce((s, d) => s + (d.impressionsClickThroughRate || 0), 0) / ctr.length * 100).toFixed(2)
      : 'N/A';

    // Total revenue
    const totalRevenue = revenue.reduce((s, d) => s + (d.estimatedRevenue || 0), 0).toFixed(2);

    // Best/worst performing days
    const sortedByViews = [...overview].sort((a, b) => (b.views || 0) - (a.views || 0));
    const bestDay = sortedByViews[0]?.day || 'N/A';
    const worstDay = sortedByViews[sortedByViews.length - 1]?.day || 'N/A';

    // Day-of-week performance
    const dayOfWeekViews = {};
    overview.forEach(d => {
      const dow = new Date(d.day).toLocaleDateString('en-US', { weekday: 'short' });
      dayOfWeekViews[dow] = (dayOfWeekViews[dow] || 0) + (d.views || 0);
    });

    // Top 5 videos (compact)
    const top5 = (topVideos || []).slice(0, 5).map(v => ({
      id: v.video,
      views: v.views,
      watchMin: v.estimatedMinutesWatched,
      likes: v.likes,
    }));

    // Top 5 traffic sources
    const topTraffic = (trafficSources || []).slice(0, 5).map(t => ({
      src: t.insightTrafficSourceType,
      views: t.views,
    }));

    // Top 3 countries
    const topCountries = (geography || []).slice(0, 3).map(g => ({
      country: g.country,
      views: g.views,
    }));

    // Live stream summary
    const liveCount = (liveStreams || []).length;
    const activeLive = (liveStreams || []).filter(l => l.status === 'live').length;

    return {
      ch: {
        subs: channelData.subscriberCount,
        totalViews: channelData.viewCount,
        videos: channelData.videoCount,
      },
      period: {
        views: totalViews,
        watchHrs: Math.round(totalWatchMin / 60),
        subsNet: totalSubsGained - totalSubsLost,
        likes: totalLikes,
        ctr: avgCTR,
        rev: totalRevenue,
      },
      bestDay,
      worstDay,
      dowViews: dayOfWeekViews,
      top5,
      topTraffic,
      topCountries,
      live: { total: liveCount, active: activeLive },
    };
  }

  /**
   * Generate AI recommendations using Gemini Flash
   * Returns structured recommendation object
   */
  async function getRecommendations(channelData, analyticsData) {
    const geminiKey = localStorage.getItem(CONFIG.STORAGE_KEYS.GEMINI_KEY);
    if (!geminiKey) {
      throw new Error('Gemini API key not configured. Add it in Settings.');
    }

    // Compress data to minimize tokens
    const summary = _compressAnalytics(channelData, analyticsData);
    const summaryStr = JSON.stringify(summary);

    const requestBody = {
      contents: [{
        parts: [{
          text: `Channel analytics (last 28 days):\n${summaryStr}\n\nReturn JSON with keys: upload_strategy, live_streaming, ctr_optimization, seo, reach, revenue. Each key has sub-fields with short actionable recommendations.`
        }]
      }],
      systemInstruction: {
        parts: [{ text: CONFIG.GEMINI_SYSTEM_PROMPT }]
      },
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 600,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            upload_strategy: {
              type: 'OBJECT',
              properties: {
                best_upload_times: { type: 'STRING' },
                optimal_frequency: { type: 'STRING' },
                content_gaps: { type: 'STRING' },
              },
              required: ['best_upload_times', 'optimal_frequency', 'content_gaps'],
            },
            live_streaming: {
              type: 'OBJECT',
              properties: {
                best_stream_times: { type: 'STRING' },
                engagement_tips: { type: 'STRING' },
                game_recommendations: { type: 'STRING' },
              },
              required: ['best_stream_times', 'engagement_tips', 'game_recommendations'],
            },
            ctr_optimization: {
              type: 'OBJECT',
              properties: {
                thumbnail_advice: { type: 'STRING' },
                title_patterns: { type: 'STRING' },
                current_ctr_analysis: { type: 'STRING' },
              },
              required: ['thumbnail_advice', 'title_patterns', 'current_ctr_analysis'],
            },
            seo: {
              type: 'OBJECT',
              properties: {
                keyword_suggestions: { type: 'STRING' },
                tag_improvements: { type: 'STRING' },
                description_tips: { type: 'STRING' },
              },
              required: ['keyword_suggestions', 'tag_improvements', 'description_tips'],
            },
            reach: {
              type: 'OBJECT',
              properties: {
                traffic_source_analysis: { type: 'STRING' },
                growth_opportunities: { type: 'STRING' },
                collaboration_ideas: { type: 'STRING' },
              },
              required: ['traffic_source_analysis', 'growth_opportunities', 'collaboration_ideas'],
            },
            revenue: {
              type: 'OBJECT',
              properties: {
                monetization_tips: { type: 'STRING' },
                rpm_optimization: { type: 'STRING' },
                revenue_forecast: { type: 'STRING' },
              },
              required: ['monetization_tips', 'rpm_optimization', 'revenue_forecast'],
            },
          },
          required: ['upload_strategy', 'live_streaming', 'ctr_optimization', 'seo', 'reach', 'revenue'],
        },
      },
    };

    const url = `${CONFIG.GEMINI_API}/models/${CONFIG.GEMINI_MODEL}:generateContent?key=${geminiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error?.message || `Gemini API error: ${response.status}`);
    }

    const result = await response.json();

    // Extract token usage
    const usage = result.usageMetadata || {};
    const tokenInfo = {
      inputTokens: usage.promptTokenCount || 0,
      outputTokens: usage.candidatesTokenCount || 0,
      totalTokens: usage.totalTokenCount || 0,
    };

    // Parse the JSON response
    const text = result.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    let recommendations;
    try {
      recommendations = JSON.parse(text);
    } catch (e) {
      console.error('Failed to parse Gemini response:', text);
      throw new Error('AI returned invalid response. Try again.');
    }

    return { recommendations, tokenInfo };
  }

  return {
    getRecommendations,
    _compressAnalytics, // exposed for testing
  };
})();
