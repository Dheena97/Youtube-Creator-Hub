/**
 * youtube-analytics.js — YouTube Analytics API v2 Service
 * Fetches channel performance metrics, revenue, CTR, traffic sources, demographics
 */

const YouTubeAnalytics = (() => {
  const BASE = CONFIG.YT_ANALYTICS_API;

  /**
   * Core query helper for reports.query
   */
  async function _query(params) {
    const qs = new URLSearchParams({
      ids: 'channel==MINE',
      ...params,
    });
    const url = `${BASE}/reports?${qs.toString()}`;
    return Auth.fetchWithAuth(url);
  }

  /**
   * Parse analytics response into array of objects
   */
  function _parseRows(data) {
    if (!data.rows || !data.columnHeaders) return [];
    return data.rows.map(row => {
      const obj = {};
      data.columnHeaders.forEach((col, i) => {
        obj[col.name] = row[i];
      });
      return obj;
    });
  }

  /**
   * Channel overview: daily views, watch time, subs gained/lost
   */
  async function getChannelOverview(startDate, endDate) {
    const data = await _query({
      startDate,
      endDate,
      metrics: 'views,estimatedMinutesWatched,subscribersGained,subscribersLost,likes,shares,comments',
      dimensions: 'day',
      sort: 'day',
    });
    return _parseRows(data);
  }

  /**
   * Revenue: daily estimated revenue
   */
  async function getRevenue(startDate, endDate) {
    try {
      const data = await _query({
        startDate,
        endDate,
        metrics: 'estimatedRevenue,estimatedAdRevenue,grossRevenue',
        dimensions: 'day',
        sort: 'day',
      });
      return _parseRows(data);
    } catch (e) {
      console.warn('Revenue data not available:', e.message);
      return [];
    }
  }

  /**
   * CTR & Impressions: daily thumbnail impressions and click-through rate
   */
  async function getCTR(startDate, endDate) {
    try {
      const data = await _query({
        startDate,
        endDate,
        metrics: 'impressions,impressionsClickThroughRate',
        dimensions: 'day',
        sort: 'day',
      });
      return _parseRows(data);
    } catch (e) {
      console.warn('CTR data not available:', e.message);
      return [];
    }
  }

  /**
   * Top videos by views
   */
  async function getTopVideos(startDate, endDate, maxResults = 20) {
    const data = await _query({
      startDate,
      endDate,
      metrics: 'views,estimatedMinutesWatched,likes,shares,subscribersGained',
      dimensions: 'video',
      sort: '-views',
      maxResults: maxResults.toString(),
    });
    return _parseRows(data);
  }

  /**
   * Traffic sources
   */
  async function getTrafficSources(startDate, endDate) {
    const data = await _query({
      startDate,
      endDate,
      metrics: 'views',
      dimensions: 'insightTrafficSourceType',
      sort: '-views',
    });
    return _parseRows(data);
  }

  /**
   * Demographics: age group and gender
   */
  async function getDemographics(startDate, endDate) {
    try {
      const data = await _query({
        startDate,
        endDate,
        metrics: 'viewerPercentage',
        dimensions: 'ageGroup,gender',
        sort: 'ageGroup',
      });
      return _parseRows(data);
    } catch (e) {
      console.warn('Demographics not available:', e.message);
      return [];
    }
  }

  /**
   * Geographic reach: views by country
   */
  async function getGeography(startDate, endDate) {
    const data = await _query({
      startDate,
      endDate,
      metrics: 'views,estimatedMinutesWatched',
      dimensions: 'country',
      sort: '-views',
      maxResults: '15',
    });
    return _parseRows(data);
  }

  /**
   * Aggregate totals (no dimensions) for the stat cards
   */
  async function getAggregateTotals(startDate, endDate) {
    const data = await _query({
      startDate,
      endDate,
      metrics: 'views,estimatedMinutesWatched,subscribersGained,subscribersLost,likes,comments,shares',
    });
    const rows = _parseRows(data);
    return rows[0] || {};
  }

  /**
   * Aggregate CTR totals
   */
  async function getAggregateCTR(startDate, endDate) {
    try {
      const data = await _query({
        startDate,
        endDate,
        metrics: 'impressions,impressionsClickThroughRate',
      });
      const rows = _parseRows(data);
      return rows[0] || {};
    } catch (e) {
      return {};
    }
  }

  /**
   * Aggregate revenue totals
   */
  async function getAggregateRevenue(startDate, endDate) {
    try {
      const data = await _query({
        startDate,
        endDate,
        metrics: 'estimatedRevenue',
      });
      const rows = _parseRows(data);
      return rows[0] || {};
    } catch (e) {
      return {};
    }
  }

  return {
    getChannelOverview,
    getRevenue,
    getCTR,
    getTopVideos,
    getTrafficSources,
    getDemographics,
    getGeography,
    getAggregateTotals,
    getAggregateCTR,
    getAggregateRevenue,
  };
})();
