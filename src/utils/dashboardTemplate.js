const BASE = process.env.BASE_PATH || "";

const BASE_STYLES = `
  <style>
    * { font-family: 'Outfit', sans-serif; box-sizing: border-box; margin: 0; padding: 0; }
    html, body { background: #f1f5f9; color: #0f172a; min-height: 100vh; }
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }

    .layout { display: flex; min-height: 100vh; }

    /* Sidebar */
    .sidebar { width: 220px; min-height: 100vh; background: #ffffff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; position: fixed; top: 0; left: 0; bottom: 0; z-index: 10; }
    .sidebar-logo { padding: 24px 20px; border-bottom: 1px solid #f1f5f9; display: flex; align-items: center; gap: 12px; }
    .logo-badge { width: 34px; height: 34px; background: #0ea5e9; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 11px; color: white; flex-shrink: 0; }
    .logo-text { font-weight: 800; font-size: 14px; color: #0f172a; line-height: 1.1; }
    .logo-sub { font-size: 10px; color: #94a3b8; font-weight: 500; }
    .sidebar-nav { flex: 1; padding: 16px 12px; }
    .nav-label { font-size: 9px; font-weight: 900; text-transform: uppercase; letter-spacing: .12em; color: #94a3b8; padding: 0 8px; margin-bottom: 8px; display: block; }
    .nav-link { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 12px; font-size: 13px; font-weight: 600; color: #64748b; text-decoration: none; transition: all .15s; margin-bottom: 2px; }
    .nav-link:hover { background: #f1f5f9; color: #0f172a; }
    .nav-link.active { background: #eff6ff; color: #0ea5e9; border: 1px solid #bfdbfe; }
    .nav-link svg { width: 16px; height: 16px; flex-shrink: 0; }
    .sidebar-footer { padding: 16px 12px; border-top: 1px solid #f1f5f9; }
    .sidebar-user { padding: 8px 12px; margin-bottom: 4px; }
    .sidebar-user p { font-size: 10px; color: #94a3b8; }
    .sidebar-user strong { font-size: 12px; color: #475569; font-weight: 700; }
    .signout { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 12px; font-size: 13px; font-weight: 600; color: #94a3b8; text-decoration: none; transition: all .15s; }
    .signout:hover { background: #fef2f2; color: #ef4444; }
    .signout svg { width: 16px; height: 16px; }

    /* Main */
    .main { margin-left: 220px; padding: 32px 40px; flex: 1; }
    .page-eyebrow { font-size: 10px; font-weight: 900; text-transform: uppercase; letter-spacing: .12em; color: #94a3b8; margin-bottom: 4px; }
    .page-title { font-size: 22px; font-weight: 900; color: #0f172a; }
    .page-subtitle { font-size: 12px; color: #94a3b8; margin-top: 2px; }
    .page-header { margin-bottom: 28px; display: flex; align-items: flex-end; justify-content: space-between; }
    .live-badge { display: inline-flex; align-items: center; gap: 6px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 20px; padding: 4px 12px; font-size: 10px; font-weight: 700; color: #16a34a; }
    .live-dot { width: 6px; height: 6px; border-radius: 50%; background: #22c55e; animation: pulse 2s infinite; }
    @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }

    /* KPI Cards */
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
    .kpi-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 18px; padding: 22px; position: relative; overflow: hidden; }
    .kpi-icon { width: 38px; height: 38px; border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-bottom: 14px; }
    .kpi-icon svg { width: 18px; height: 18px; }
    .kpi-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: #94a3b8; margin-bottom: 6px; }
    .kpi-value { font-size: 28px; font-weight: 900; color: #0f172a; line-height: 1; margin-bottom: 8px; }
    .kpi-trend { font-size: 11px; font-weight: 600; display: flex; align-items: center; gap: 4px; }
    .kpi-trend.up { color: #16a34a; }
    .kpi-trend.down { color: #dc2626; }
    .kpi-trend.neutral { color: #94a3b8; }
    .kpi-bg { position: absolute; right: -10px; bottom: -10px; opacity: .04; }
    .kpi-bg svg { width: 80px; height: 80px; }

    /* Charts row */
    .charts-row { display: grid; grid-template-columns: 2fr 1fr; gap: 20px; margin-bottom: 24px; }
    .card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 18px; overflow: hidden; }
    .card-header { padding: 18px 22px; border-bottom: 1px solid #f1f5f9; display: flex; align-items: center; justify-content: space-between; }
    .card-title { font-size: 13px; font-weight: 800; color: #0f172a; }
    .card-subtitle { font-size: 10px; color: #94a3b8; font-weight: 500; }
    .card-body { padding: 20px 22px; }
    .chart-wrap { position: relative; }

    /* Bottom row */
    .bottom-row { display: grid; grid-template-columns: 3fr 2fr; gap: 20px; }

    /* Activity */
    .activity-item { display: flex; align-items: center; gap: 12px; padding: 12px 22px; border-bottom: 1px solid #f8fafc; transition: background .1s; }
    .activity-item:hover { background: #f8fafc; }
    .activity-item:last-child { border-bottom: none; }
    .activity-icon { width: 28px; height: 28px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 900; flex-shrink: 0; }
    .activity-icon.ok { background: #f0fdf4; color: #16a34a; }
    .activity-icon.err { background: #fff1f2; color: #dc2626; }
    .activity-detail { font-size: 12px; font-weight: 600; color: #334155; flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .activity-time { font-size: 10px; color: #94a3b8; }
    .activity-pill { font-size: 9px; font-weight: 900; text-transform: uppercase; padding: 2px 8px; border-radius: 20px; flex-shrink: 0; }
    .activity-pill.ok { background: #f0fdf4; color: #16a34a; }
    .activity-pill.err { background: #fff1f2; color: #dc2626; }
    .scroll-area { max-height: 340px; overflow-y: auto; }

    /* Bar rows for demographics */
    .bar-row { margin-bottom: 14px; }
    .bar-row:last-child { margin-bottom: 0; }
    .bar-meta { display: flex; justify-content: space-between; font-size: 11px; font-weight: 600; color: #475569; margin-bottom: 5px; }
    .bar-meta span { color: #94a3b8; font-weight: 500; }
    .bar-track { height: 6px; background: #f1f5f9; border-radius: 6px; overflow: hidden; }
    .bar-fill { height: 100%; border-radius: 6px; }

    /* Positions page */
    .pos-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 28px; }
    .btn-add { display: inline-flex; align-items: center; gap: 8px; background: #0ea5e9; color: white; border-radius: 12px; padding: 10px 20px; font-size: 13px; font-weight: 700; text-decoration: none; transition: background .15s; }
    .btn-add:hover { background: #0284c7; }
    .roles-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .role-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 18px; padding: 22px; transition: border-color .15s; }
    .role-card:hover { border-color: #cbd5e1; }
    .role-status { display: flex; align-items: center; gap: 6px; margin-bottom: 6px; }
    .status-dot { width: 7px; height: 7px; border-radius: 50%; }
    .status-dot.active { background: #22c55e; }
    .status-dot.inactive { background: #cbd5e1; }
    .status-text { font-size: 9px; font-weight: 900; text-transform: uppercase; letter-spacing: .1em; }
    .status-text.active { color: #16a34a; }
    .status-text.inactive { color: #94a3b8; }
    .role-title { font-size: 14px; font-weight: 800; color: #0f172a; margin-bottom: 5px; line-height: 1.3; }
    .role-meta { font-size: 10px; color: #94a3b8; font-weight: 500; display: flex; gap: 8px; margin-bottom: 14px; }
    .role-tags { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 14px; }
    .tag { background: #f1f5f9; color: #64748b; font-size: 9px; font-weight: 700; padding: 3px 8px; border-radius: 8px; }
    .role-actions { display: flex; gap: 8px; }
    .btn-toggle-on { font-size: 10px; font-weight: 900; text-transform: uppercase; letter-spacing: .05em; padding: 6px 12px; border-radius: 8px; text-decoration: none; background: #fffbeb; color: #d97706; border: 1px solid #fde68a; transition: background .12s; }
    .btn-toggle-on:hover { background: #fef3c7; }
    .btn-toggle-off { font-size: 10px; font-weight: 900; text-transform: uppercase; letter-spacing: .05em; padding: 6px 12px; border-radius: 8px; text-decoration: none; background: #f0fdf4; color: #16a34a; border: 1px solid #bbf7d0; transition: background .12s; }
    .btn-toggle-off:hover { background: #dcfce7; }
    .btn-delete { font-size: 10px; font-weight: 900; text-transform: uppercase; letter-spacing: .05em; padding: 6px 12px; border-radius: 8px; text-decoration: none; background: #fff1f2; color: #dc2626; border: 1px solid #fecdd3; transition: background .12s; }
    .btn-delete:hover { background: #ffe4e6; }

    /* Form */
    .form-wrap { max-width: 560px; }
    .back-link { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; color: #94a3b8; text-decoration: none; margin-bottom: 20px; transition: color .12s; }
    .back-link:hover { color: #475569; }
    .form-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 18px; padding: 28px; }
    .form-group { margin-bottom: 18px; }
    .form-label { display: block; font-size: 9px; font-weight: 900; text-transform: uppercase; letter-spacing: .1em; color: #94a3b8; margin-bottom: 7px; }
    .form-input { width: 100%; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 14px; font-size: 13px; color: #0f172a; outline: none; transition: border-color .12s; font-family: 'Outfit', sans-serif; }
    .form-input:focus { border-color: #0ea5e9; background: #fff; }
    .form-input::placeholder { color: #cbd5e1; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .btn-submit { width: 100%; background: #0ea5e9; color: white; border: none; border-radius: 10px; padding: 12px; font-size: 14px; font-weight: 700; cursor: pointer; transition: background .12s; font-family: 'Outfit', sans-serif; }
    .btn-submit:hover { background: #0284c7; }
    .empty-state { text-align: center; padding: 80px 20px; color: #cbd5e1; font-size: 13px; font-weight: 700; grid-column: 1/-1; }
  </style>
`;

const SIDEBAR_SVG = {
  dashboard: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>`,
  positions: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>`,
  signout: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>`,
  back: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"/></svg>`,
  plus: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"/></svg>`,
};

const KPI_ICONS = {
  total: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>`,
  success: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
  failed: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
  rate: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>`,
  days: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>`,
};

const sidebar = (active) => `
  <aside class="sidebar">
    <div class="sidebar-logo">
      <div class="logo-badge">HT</div>
      <div>
        <div class="logo-text">Hephzibah</div>
        <div class="logo-sub">Admin Panel</div>
      </div>
    </div>
    <nav class="sidebar-nav">
      <span class="nav-label">Navigation</span>
      <a href="${BASE}/dashboard" class="nav-link ${active === 'dashboard' ? 'active' : ''}">${SIDEBAR_SVG.dashboard} Dashboard</a>
      <a href="${BASE}/admin/positions" class="nav-link ${active === 'positions' ? 'active' : ''}">${SIDEBAR_SVG.positions} Positions</a>
    </nav>
    <div class="sidebar-footer">
      <div class="sidebar-user">
        <p>Signed in as</p>
        <strong>Administrator</strong>
      </div>
      <a href="${BASE}/logout" class="signout">${SIDEBAR_SVG.signout} Sign Out</a>
    </div>
  </aside>
`;

const head = (title) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} | Hephzibah Admin</title>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
  ${BASE_STYLES}
</head>
<body>
<div class="layout">
`;

export const getDashboardHTML = (stats, convRate) => {
  const total = stats.success + stats.failed;
  const now = new Date();
  const operationalDays = Object.keys(stats.history).length;

  // Build last 14 days for trend chart
  const last14 = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    last14.push({ label, success: stats.history[key]?.success || 0, failed: stats.history[key]?.failed || 0 });
  }
  const trendLabels = JSON.stringify(last14.map(d => d.label));
  const trendSuccess = JSON.stringify(last14.map(d => d.success));
  const trendFailed = JSON.stringify(last14.map(d => d.failed));

  // Doughnut data
  const doughnutData = JSON.stringify([stats.success || 0, stats.failed || 0]);

  // Interest bar chart
  const topInterests = Object.entries(stats.interests).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const interestLabels = JSON.stringify(topInterests.map(([k]) => k.length > 20 ? k.slice(0,18)+'…' : k));
  const interestValues = JSON.stringify(topInterests.map(([,v]) => v));

  const activityRows = stats.activity.length === 0
    ? `<div style="display:flex;align-items:center;justify-content:center;height:100px;color:#cbd5e1;font-size:12px;font-weight:700;">No activity yet</div>`
    : stats.activity.map(a => `
        <div class="activity-item">
          <div class="activity-icon ${a.status === 'Success' ? 'ok' : 'err'}">${a.status === 'Success' ? '✓' : '!'}</div>
          <div style="flex:1;min-width:0;">
            <div class="activity-detail">${a.detail}</div>
            <div class="activity-time">${new Date(a.time).toLocaleString()}</div>
          </div>
          <span class="activity-pill ${a.status === 'Success' ? 'ok' : 'err'}">${a.status}</span>
        </div>
      `).join('');

  const demoBars = Object.entries(stats.orgTypes).length === 0
    ? `<div style="color:#cbd5e1;font-size:11px;font-weight:700;text-align:center;padding:16px 0;">No data yet</div>`
    : Object.entries(stats.orgTypes).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([t,c], i) => {
        const colors = ['#38bdf8','#818cf8','#34d399','#fb923c','#f472b6'];
        const pct = stats.success > 0 ? (c/stats.success*100).toFixed(0) : 0;
        return `
        <div class="bar-row">
          <div class="bar-meta">${t} <span>${c}</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${colors[i%colors.length]};"></div></div>
        </div>`;
      }).join('');

  return `${head('Dashboard')}
    ${sidebar('dashboard')}
    <main class="main">

      <!-- Header -->
      <div class="page-header">
        <div>
          <div class="page-eyebrow">${now.toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric', year:'numeric' })}</div>
          <h1 class="page-title">CRM Dashboard</h1>
          <p class="page-subtitle">Lead intake analytics and pipeline overview</p>
        </div>
        <div class="live-badge"><span class="live-dot"></span> System Live</div>
      </div>

      <!-- KPI Cards -->
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-icon" style="background:#eff6ff;">${KPI_ICONS.total.replace('stroke="currentColor"','stroke="#0ea5e9"')}</div>
          <div class="kpi-label">Total Leads</div>
          <div class="kpi-value">${total}</div>
          <div class="kpi-trend neutral">All time pipeline</div>
          <div class="kpi-bg">${KPI_ICONS.total.replace('stroke="currentColor"','stroke="#0f172a"')}</div>
        </div>
        <div class="kpi-card" style="border-color:#bbf7d0;">
          <div class="kpi-icon" style="background:#f0fdf4;">${KPI_ICONS.success.replace('stroke="currentColor"','stroke="#16a34a"')}</div>
          <div class="kpi-label">Successful</div>
          <div class="kpi-value" style="color:#16a34a;">${stats.success}</div>
          <div class="kpi-trend up">↑ Leads captured</div>
          <div class="kpi-bg">${KPI_ICONS.success.replace('stroke="currentColor"','stroke="#0f172a"')}</div>
        </div>
        <div class="kpi-card" style="border-color:#fecdd3;">
          <div class="kpi-icon" style="background:#fff1f2;">${KPI_ICONS.failed.replace('stroke="currentColor"','stroke="#dc2626"')}</div>
          <div class="kpi-label">Failed</div>
          <div class="kpi-value" style="color:#dc2626;">${stats.failed}</div>
          <div class="kpi-trend ${stats.failed > 0 ? 'down' : 'neutral'}">${stats.failed > 0 ? '↓ Exceptions logged' : 'No failures'}</div>
          <div class="kpi-bg">${KPI_ICONS.failed.replace('stroke="currentColor"','stroke="#0f172a"')}</div>
        </div>
        <div class="kpi-card" style="border-color:#bae6fd;">
          <div class="kpi-icon" style="background:#f0f9ff;">${KPI_ICONS.rate.replace('stroke="currentColor"','stroke="#0284c7"')}</div>
          <div class="kpi-label">Conv. Rate</div>
          <div class="kpi-value" style="color:#0284c7;">${convRate}%</div>
          <div class="kpi-trend up">↑ Reliability score</div>
          <div class="kpi-bg">${KPI_ICONS.rate.replace('stroke="currentColor"','stroke="#0f172a"')}</div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="charts-row">
        <div class="card">
          <div class="card-header">
            <span class="card-title">Lead Volume — Last 14 Days</span>
            <span class="card-subtitle">Success vs Failed</span>
          </div>
          <div class="card-body">
            <div class="chart-wrap" style="height:220px;">
              <canvas id="trendChart"></canvas>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <span class="card-title">Lead Breakdown</span>
            <span class="card-subtitle">All time</span>
          </div>
          <div class="card-body" style="display:flex;flex-direction:column;align-items:center;gap:16px;">
            <div class="chart-wrap" style="height:160px;width:160px;">
              <canvas id="doughnutChart"></canvas>
            </div>
            <div style="display:flex;gap:16px;">
              <div style="display:flex;align-items:center;gap:6px;font-size:11px;font-weight:600;color:#475569;"><span style="width:10px;height:10px;border-radius:50%;background:#22c55e;display:inline-block;"></span>Success (${stats.success})</div>
              <div style="display:flex;align-items:center;gap:6px;font-size:11px;font-weight:600;color:#475569;"><span style="width:10px;height:10px;border-radius:50%;background:#f87171;display:inline-block;"></span>Failed (${stats.failed})</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom Row -->
      <div class="bottom-row">
        <div class="card">
          <div class="card-header">
            <span class="card-title">Activity Feed</span>
            <span class="card-subtitle">Recent 10 events</span>
          </div>
          <div class="scroll-area">${activityRows}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:20px;">
          <div class="card">
            <div class="card-header"><span class="card-title">Demographics</span><span class="card-subtitle">By org type</span></div>
            <div class="card-body">${demoBars || '<div style="color:#cbd5e1;font-size:11px;font-weight:700;text-align:center;padding:8px 0;">No data yet</div>'}</div>
          </div>
          <div class="card">
            <div class="card-header"><span class="card-title">Demand Index</span><span class="card-subtitle">By interest</span></div>
            <div class="card-body" style="padding:20px 22px;">
              <div class="chart-wrap" style="height:160px;">
                <canvas id="interestChart"></canvas>
              </div>
            </div>
          </div>
        </div>
      </div>

    </main>
  </div>

  <script>
    Chart.defaults.font.family = 'Outfit';
    Chart.defaults.color = '#94a3b8';

    // Trend line chart
    new Chart(document.getElementById('trendChart'), {
      type: 'bar',
      data: {
        labels: ${trendLabels},
        datasets: [
          { label: 'Success', data: ${trendSuccess}, backgroundColor: 'rgba(34,197,94,.15)', borderColor: '#22c55e', borderWidth: 2, borderRadius: 6, borderSkipped: false },
          { label: 'Failed', data: ${trendFailed}, backgroundColor: 'rgba(248,113,113,.12)', borderColor: '#f87171', borderWidth: 2, borderRadius: 6, borderSkipped: false }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 10, weight: '600' } } },
          y: { grid: { color: '#f1f5f9' }, ticks: { stepSize: 1, font: { size: 10 } }, beginAtZero: true }
        }
      }
    });

    // Doughnut chart
    new Chart(document.getElementById('doughnutChart'), {
      type: 'doughnut',
      data: {
        labels: ['Success', 'Failed'],
        datasets: [{ data: ${doughnutData}, backgroundColor: ['#22c55e','#f87171'], borderWidth: 0, hoverOffset: 4 }]
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '72%',
        plugins: { legend: { display: false } }
      }
    });

    // Interest bar chart
    new Chart(document.getElementById('interestChart'), {
      type: 'bar',
      data: {
        labels: ${interestLabels},
        datasets: [{ data: ${interestValues}, backgroundColor: ['#818cf8','#38bdf8','#34d399','#fb923c','#f472b6','#a78bfa'], borderRadius: 6, borderSkipped: false }]
      },
      options: {
        indexAxis: 'y',
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: '#f1f5f9' }, ticks: { stepSize: 1, font: { size: 9 } }, beginAtZero: true },
          y: { grid: { display: false }, ticks: { font: { size: 9, weight: '600' } } }
        }
      }
    });
  </script>
  <script>setTimeout(()=>location.reload(),30000);</script>
  </body></html>`;
};

export const getPositionsHTML = (roles) => {
  const activeCount = roles.filter(r => r.is_active).length;

  const cards = roles.length === 0
    ? `<div class="empty-state">No roles added yet.</div>`
    : roles.map(r => {
        const tags = Array.isArray(r.tags) ? r.tags : (() => { try { return JSON.parse(r.tags||'[]'); } catch(e) { return []; } })();
        return `
        <div class="role-card">
          <div class="role-status">
            <span class="status-dot ${r.is_active ? 'active' : 'inactive'}"></span>
            <span class="status-text ${r.is_active ? 'active' : 'inactive'}">${r.is_active ? 'Active' : 'Inactive'}</span>
          </div>
          <div class="role-title">${r.title}</div>
          <div class="role-meta"><span>${r.type}</span><span>·</span><span>${r.location}</span></div>
          ${tags.length > 0 ? `<div class="role-tags">${tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div>` : ''}
          <div class="role-actions">
            <a href="${BASE}/admin/jobs/${r.id}/toggle" class="${r.is_active ? 'btn-toggle-on' : 'btn-toggle-off'}">${r.is_active ? 'Deactivate' : 'Activate'}</a>
            <a href="${BASE}/admin/jobs/${r.id}/delete" onclick="return confirm('Delete this role?')" class="btn-delete">Delete</a>
          </div>
        </div>`;
      }).join('');

  return `${head('Positions')}
    ${sidebar('positions')}
    <main class="main">
      <div class="pos-header">
        <div>
          <div class="page-eyebrow">Job Management</div>
          <h1 class="page-title">Open Positions</h1>
          <p class="page-subtitle">${activeCount} of ${roles.length} roles active</p>
        </div>
        <a href="${BASE}/admin/jobs/new" class="btn-add">${SIDEBAR_SVG.plus} Add Role</a>
      </div>
      <div class="roles-grid">${cards}</div>
    </main>
  </div>
  </body></html>`;
};

export const getAddRoleHTML = () => `${head('Add Role')}
    ${sidebar('positions')}
    <main class="main">
      <div class="form-wrap">
        <a href="${BASE}/admin/positions" class="back-link">${SIDEBAR_SVG.back} Back to Positions</a>
        <div class="page-eyebrow" style="margin-bottom:6px;">New Position</div>
        <h1 class="page-title" style="margin-bottom:24px;">Add Role</h1>
        <form method="POST" action="${BASE}/admin/jobs" class="form-card">
          <div class="form-group">
            <label class="form-label">Job Title *</label>
            <input name="title" required class="form-input" placeholder="e.g. Senior AI/ML Engineer" />
          </div>
          <div class="form-group form-row">
            <div>
              <label class="form-label">Type *</label>
              <select name="type" required class="form-input">
                <option value="Full-Time">Full-Time</option>
                <option value="Full-Time or Contract">Full-Time or Contract</option>
                <option value="Contract">Contract</option>
                <option value="Part-Time">Part-Time</option>
              </select>
            </div>
            <div>
              <label class="form-label">Location *</label>
              <input name="location" required value="Remote" class="form-input" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Description *</label>
            <textarea name="description" required rows="5" class="form-input" style="resize:none;" placeholder="Describe the role..."></textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Tags <span style="font-weight:500;text-transform:none;letter-spacing:0;">(comma-separated)</span></label>
            <input name="tags" class="form-input" placeholder="Python, LLMs, RAG" />
          </div>
          <button type="submit" class="btn-submit">Create Role</button>
        </form>
      </div>
    </main>
  </div>
  </body></html>`;
