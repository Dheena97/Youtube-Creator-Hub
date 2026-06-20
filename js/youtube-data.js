/**
 * youtube-data.js — YouTube Data API v3 Service
 * Fetches channel info, videos, live streams
 */

const YouTubeData = (() => {
  const BASE = CONFIG.YT_DATA_API;

  /**
   * Get authenticated user's channel info
   * Returns: { id, title, description, thumbnail, subscriberCount, viewCount, videoCount, uploadsPlaylistId }
   */
  async function getMyChannel() {
    const url = `${BASE}/channels?part=snippet,statistics,contentDetails&mine=true&fields=items(id,snippet(title,description,thumbnails/medium),statistics,contentDetails/relatedPlaylists/uploads)`;
    const data = await Auth.fetchWithAuth(url);

    if (!data.items || data.items.length === 0) {
      throw new Error('No channel found for this account');
    }

    const ch = data.items[0];
    return {
      id: ch.id,
      title: ch.snippet.title,
      description: ch.snippet.description,
      thumbnail: ch.snippet.thumbnails.medium.url,
      subscriberCount: parseInt(ch.statistics.subscriberCount) || 0,
      viewCount: parseInt(ch.statistics.viewCount) || 0,
      videoCount: parseInt(ch.statistics.videoCount) || 0,
      uploadsPlaylistId: ch.contentDetails.relatedPlaylists.uploads,
    };
  }

  /**
   * Get videos from uploads playlist
   * Returns array of { videoId, title, thumbnail, publishedAt }
   */
  async function getUploadedVideos(uploadsPlaylistId, maxResults = 50) {
    const videos = [];
    let pageToken = '';

    while (videos.length < maxResults) {
      const limit = Math.min(50, maxResults - videos.length);
      let url = `${BASE}/playlistItems?part=snippet&playlistId=${uploadsPlaylistId}&maxResults=${limit}&fields=nextPageToken,items(snippet(resourceId/videoId,title,thumbnails/medium,publishedAt))`;
      if (pageToken) url += `&pageToken=${pageToken}`;

      const data = await Auth.fetchWithAuth(url);

      if (data.items) {
        for (const item of data.items) {
          videos.push({
            videoId: item.snippet.resourceId.videoId,
            title: item.snippet.title,
            thumbnail: item.snippet.thumbnails?.medium?.url || '',
            publishedAt: item.snippet.publishedAt,
          });
        }
      }

      pageToken = data.nextPageToken || '';
      if (!pageToken) break;
    }

    return videos;
  }

  /**
   * Get detailed statistics for a batch of video IDs
   * Returns map: { videoId: { viewCount, likeCount, commentCount, duration } }
   */
  async function getVideoStats(videoIds) {
    const stats = {};
    // API supports max 50 IDs per call
    const chunks = [];
    for (let i = 0; i < videoIds.length; i += 50) {
      chunks.push(videoIds.slice(i, i + 50));
    }

    for (const chunk of chunks) {
      const ids = chunk.join(',');
      const url = `${BASE}/videos?part=statistics,contentDetails&id=${ids}&fields=items(id,statistics(viewCount,likeCount,commentCount),contentDetails/duration)`;
      const data = await Auth.fetchWithAuth(url);

      if (data.items) {
        for (const item of data.items) {
          stats[item.id] = {
            viewCount: parseInt(item.statistics.viewCount) || 0,
            likeCount: parseInt(item.statistics.likeCount) || 0,
            commentCount: parseInt(item.statistics.commentCount) || 0,
            duration: _parseDuration(item.contentDetails.duration),
          };
        }
      }
    }

    return stats;
  }

  /**
   * Get live broadcasts
   */
  async function getLiveBroadcasts() {
    try {
      const url = `${BASE}/liveBroadcasts?part=snippet,status,statistics&broadcastStatus=all&maxResults=10&fields=items(id,snippet(title,scheduledStartTime,actualStartTime,thumbnails/medium),status/lifeCycleStatus,statistics)`;
      const data = await Auth.fetchWithAuth(url);
      return (data.items || []).map(item => ({
        id: item.id,
        title: item.snippet.title,
        thumbnail: item.snippet.thumbnails?.medium?.url || '',
        scheduledStart: item.snippet.scheduledStartTime,
        actualStart: item.snippet.actualStartTime,
        status: item.status?.lifeCycleStatus || 'unknown',
        viewers: parseInt(item.statistics?.concurrentViewers) || 0,
      }));
    } catch (e) {
      // liveBroadcasts may not be enabled for all channels
      console.warn('Live broadcasts not available:', e.message);
      return [];
    }
  }

  /**
   * Parse ISO 8601 duration (PT1H2M3S) to human-readable
   */
  function _parseDuration(iso) {
    if (!iso) return '0:00';
    const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return '0:00';
    const h = parseInt(match[1]) || 0;
    const m = parseInt(match[2]) || 0;
    const s = parseInt(match[3]) || 0;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  return {
    getMyChannel,
    getUploadedVideos,
    getVideoStats,
    getLiveBroadcasts,
  };
})();
