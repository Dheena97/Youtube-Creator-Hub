/**
 * charts.js — Chart.js Visualizations
 * Dark-themed interactive charts for analytics data
 */

const Charts = (() => {
  const instances = {};
  const C = CONFIG.CHART_COLORS;

  // Common dark theme defaults for all charts
  const darkTheme = {
    color: '#9a9abf',
    borderColor: 'rgba(255,255,255,0.06)',
  };

  /**
   * Get or create a chart, destroying any existing one on that canvas
   */
  function _getCanvas(id) {
    if (instances[id]) {
      instances[id].destroy();
      delete instances[id];
    }
    const canvas = document.getElementById(id);
    if (!canvas) {
      console.warn(`Canvas #${id} not found`);
      return null;
    }
    return canvas.getContext('2d');
  }

  /**
   * Create gradient fill for line charts
   */
  function _createGradient(ctx, color, height = 280) {
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, color.replace(')', ', 0.3)').replace('rgb', 'rgba'));
    gradient.addColorStop(1, color.replace(')', ', 0.01)').replace('rgb', 'rgba'));
    return gradient;
  }

  /**
   * Common chart options
   */
  function _baseOptions(title) {
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: {
          display: false,
          labels: { color: darkTheme.color, font: { family: "'Inter', sans-serif" } },
        },
        tooltip: {
          backgroundColor: 'rgba(13, 13, 43, 0.95)',
          titleColor: '#f0f0ff',
          bodyColor: '#9a9abf',
          borderColor: 'rgba(255,255,255,0.1)',
          borderWidth: 1,
          cornerRadius: 8,
          padding: 12,
          titleFont: { family: "'Inter', sans-serif", weight: '600' },
          bodyFont: { family: "'JetBrains Mono', monospace", size: 12 },
          displayColors: true,
        },
      },
      scales: {
        x: {
          grid: { color: darkTheme.borderColor },
          ticks: { color: darkTheme.color, font: { size: 11, family: "'Inter', sans-serif" }, maxTicksLimit: 10 },
        },
        y: {
          grid: { color: darkTheme.borderColor },
          ticks: {
            color: darkTheme.color,
            font: { size: 11, family: "'JetBrains Mono', monospace" },
            callback: (val) => _formatCompact(val),
          },
        },
      },
    };
  }

  function _formatCompact(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  }

  function _formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  /**
   * Views Over Time — Line chart with gradient fill
   */
  function renderViewsChart(data) {
    const ctx = _getCanvas('chart-views');
    if (!ctx) return;

    const labels = data.map(d => _formatDate(d.day));
    const values = data.map(d => d.views || 0);

    instances['chart-views'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Views',
          data: values,
          borderColor: C.cyan,
          backgroundColor: _createGradient(ctx, 'rgb(0, 212, 255)'),
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: C.cyan,
        }]
      },
      options: _baseOptions(),
    });
  }

  /**
   * Revenue Trend — Gold line chart
   */
  function renderRevenueChart(data) {
    const ctx = _getCanvas('chart-revenue');
    if (!ctx) return;

    const labels = data.map(d => _formatDate(d.day));
    const values = data.map(d => d.estimatedRevenue || 0);

    instances['chart-revenue'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Revenue ($)',
          data: values,
          borderColor: C.gold,
          backgroundColor: _createGradient(ctx, 'rgb(255, 215, 0)'),
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: C.gold,
        }]
      },
      options: {
        ..._baseOptions(),
        scales: {
          ..._baseOptions().scales,
          y: {
            ..._baseOptions().scales.y,
            ticks: {
              ..._baseOptions().scales.y.ticks,
              callback: (val) => '$' + _formatCompact(val),
            }
          }
        }
      },
    });
  }

  /**
   * CTR Trend — Green line chart with percentage axis
   */
  function renderCTRChart(data) {
    const ctx = _getCanvas('chart-ctr');
    if (!ctx) return;

    const labels = data.map(d => _formatDate(d.day));
    const ctrValues = data.map(d => ((d.impressionsClickThroughRate || 0) * 100).toFixed(2));
    const impressionValues = data.map(d => d.impressions || 0);

    instances['chart-ctr'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'CTR (%)',
            data: ctrValues,
            borderColor: C.green,
            backgroundColor: 'transparent',
            borderWidth: 2,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 5,
            yAxisID: 'y',
          },
          {
            label: 'Impressions',
            data: impressionValues,
            borderColor: C.purple,
            backgroundColor: _createGradient(ctx, 'rgb(177, 77, 255)'),
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 5,
            yAxisID: 'y1',
          }
        ]
      },
      options: {
        ..._baseOptions(),
        plugins: {
          ..._baseOptions().plugins,
          legend: { display: true, labels: { color: darkTheme.color, font: { family: "'Inter', sans-serif" }, usePointStyle: true, pointStyle: 'circle' } },
        },
        scales: {
          x: _baseOptions().scales.x,
          y: {
            position: 'left',
            grid: { color: darkTheme.borderColor },
            ticks: {
              color: C.green,
              font: { size: 11, family: "'JetBrains Mono', monospace" },
              callback: (val) => val + '%',
            },
          },
          y1: {
            position: 'right',
            grid: { drawOnChartArea: false },
            ticks: {
              color: C.purple,
              font: { size: 11, family: "'JetBrains Mono', monospace" },
              callback: (val) => _formatCompact(val),
            },
          },
        },
      },
    });
  }

  /**
   * Subscribers — Stacked bar chart (gained vs lost)
   */
  function renderSubsChart(data) {
    const ctx = _getCanvas('chart-subs');
    if (!ctx) return;

    const labels = data.map(d => _formatDate(d.day));

    instances['chart-subs'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Gained',
            data: data.map(d => d.subscribersGained || 0),
            backgroundColor: C.green,
            borderRadius: 3,
          },
          {
            label: 'Lost',
            data: data.map(d => -(d.subscribersLost || 0)),
            backgroundColor: C.pink,
            borderRadius: 3,
          }
        ]
      },
      options: {
        ..._baseOptions(),
        plugins: {
          ..._baseOptions().plugins,
          legend: { display: true, labels: { color: darkTheme.color, font: { family: "'Inter', sans-serif" }, usePointStyle: true, pointStyle: 'circle' } },
        },
        scales: {
          ..._baseOptions().scales,
          x: { ..._baseOptions().scales.x, stacked: true },
          y: { ..._baseOptions().scales.y, stacked: true },
        },
      },
    });
  }

  /**
   * Traffic Sources — Doughnut chart
   */
  function renderTrafficChart(data) {
    const ctx = _getCanvas('chart-traffic');
    if (!ctx) return;

    const palette = [C.cyan, C.red, C.gold, C.green, C.purple, C.orange, C.blue, C.pink];
    const labels = data.map(d => _formatTrafficSource(d.insightTrafficSourceType));
    const values = data.map(d => d.views || 0);

    instances['chart-traffic'] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: palette.slice(0, values.length),
          borderColor: 'rgba(7, 7, 26, 0.8)',
          borderWidth: 2,
          hoverOffset: 8,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'right',
            labels: {
              color: darkTheme.color,
              font: { family: "'Inter', sans-serif", size: 11 },
              usePointStyle: true,
              pointStyle: 'circle',
              padding: 12,
            },
          },
          tooltip: _baseOptions().plugins.tooltip,
        },
      },
    });
  }

  /**
   * Top Videos — Horizontal bar chart
   */
  function renderTopVideosChart(data, videoTitles = {}) {
    const ctx = _getCanvas('chart-top-videos');
    if (!ctx) return;

    const labels = data.map(d => {
      const title = videoTitles[d.video] || d.video;
      return title.length > 35 ? title.substring(0, 32) + '...' : title;
    });
    const values = data.map(d => d.views || 0);

    instances['chart-top-videos'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: values.map((_, i) => {
            const colors = [C.cyan, C.red, C.gold, C.green, C.purple, C.orange];
            return colors[i % colors.length];
          }),
          borderRadius: 4,
          barThickness: 20,
        }]
      },
      options: {
        ..._baseOptions(),
        indexAxis: 'y',
        plugins: { ..._baseOptions().plugins, legend: { display: false } },
        scales: {
          x: {
            grid: { color: darkTheme.borderColor },
            ticks: { color: darkTheme.color, font: { size: 11, family: "'JetBrains Mono', monospace" }, callback: (val) => _formatCompact(val) },
          },
          y: {
            grid: { display: false },
            ticks: { color: darkTheme.color, font: { size: 11, family: "'Inter', sans-serif" } },
          },
        },
      },
    });
  }

  /**
   * Demographics — Grouped bar chart
   */
  function renderDemographicsChart(data) {
    const ctx = _getCanvas('chart-demographics');
    if (!ctx) return;

    // Group by age, with male/female percentages
    const ageGroups = {};
    data.forEach(d => {
      const age = d.ageGroup || 'unknown';
      if (!ageGroups[age]) ageGroups[age] = { male: 0, female: 0 };
      if (d.gender === 'male') ageGroups[age].male = d.viewerPercentage || 0;
      else if (d.gender === 'female') ageGroups[age].female = d.viewerPercentage || 0;
    });

    const labels = Object.keys(ageGroups).sort();

    instances['chart-demographics'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Male',
            data: labels.map(l => ageGroups[l].male),
            backgroundColor: C.cyan,
            borderRadius: 3,
          },
          {
            label: 'Female',
            data: labels.map(l => ageGroups[l].female),
            backgroundColor: C.pink,
            borderRadius: 3,
          }
        ]
      },
      options: {
        ..._baseOptions(),
        plugins: {
          ..._baseOptions().plugins,
          legend: { display: true, labels: { color: darkTheme.color, font: { family: "'Inter', sans-serif" }, usePointStyle: true, pointStyle: 'circle' } },
        },
        scales: {
          ..._baseOptions().scales,
          y: {
            ..._baseOptions().scales.y,
            ticks: {
              ..._baseOptions().scales.y.ticks,
              callback: (val) => val + '%',
            }
          }
        },
      },
    });
  }

  /**
   * Geography — Horizontal bar chart
   */
  function renderGeographyChart(data) {
    const ctx = _getCanvas('chart-geography');
    if (!ctx) return;

    const labels = data.map(d => d.country);
    const values = data.map(d => d.views || 0);

    instances['chart-geography'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: C.purple,
          borderRadius: 4,
          barThickness: 18,
        }]
      },
      options: {
        ..._baseOptions(),
        indexAxis: 'y',
        plugins: { ..._baseOptions().plugins, legend: { display: false } },
        scales: {
          x: {
            grid: { color: darkTheme.borderColor },
            ticks: { color: darkTheme.color, font: { size: 11, family: "'JetBrains Mono', monospace" }, callback: (val) => _formatCompact(val) },
          },
          y: {
            grid: { display: false },
            ticks: { color: darkTheme.color, font: { size: 11, family: "'Inter', sans-serif" } },
          },
        },
      },
    });
  }

  /**
   * Helper: Format traffic source names
   */
  function _formatTrafficSource(src) {
    const map = {
      'YT_SEARCH': 'YouTube Search',
      'RELATED_VIDEO': 'Suggested Videos',
      'EXT_URL': 'External',
      'YT_OTHER_PAGE': 'Browse Features',
      'NO_LINK_OTHER': 'Direct / Other',
      'YT_CHANNEL': 'Channel Pages',
      'NOTIFICATION': 'Notifications',
      'PLAYLIST': 'Playlists',
      'END_SCREEN': 'End Screens',
      'YT_PLAYLIST_PAGE': 'Playlist Page',
      'SUBSCRIBER': 'Subscriptions',
      'SHORTS': 'Shorts Feed',
    };
    return map[src] || src.replace(/_/g, ' ');
  }

  /**
   * Destroy all charts (for cleanup)
   */
  function destroyAll() {
    Object.keys(instances).forEach(id => {
      instances[id].destroy();
      delete instances[id];
    });
  }

  return {
    renderViewsChart,
    renderRevenueChart,
    renderCTRChart,
    renderSubsChart,
    renderTrafficChart,
    renderTopVideosChart,
    renderDemographicsChart,
    renderGeographyChart,
    destroyAll,
  };
})();
