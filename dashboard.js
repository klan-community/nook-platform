const isAdmin = document.body.dataset.role === 'admin';
const navRoutes = isAdmin ? ['/admin', '/admin-users', '/admin-stores', '/admin-payments', '/admin-analytics', '/admin-settings'] : ['/owner', '/owner-products', '/owner-orders', '/owner-audience', '/owner-analytics', '/owner-settings'];
document.querySelectorAll('[data-nav]').forEach((item, index) => {
  const link = document.createElement('a'); link.className = item.className; link.href = navRoutes[index] || '#'; link.innerHTML = item.innerHTML; item.replaceWith(link);
});
const logout = document.createElement('button'); logout.className = 'logout-btn'; logout.type = 'button'; logout.textContent = 'Log out';
document.querySelector('.user-chip')?.insertAdjacentElement('afterend', logout);
logout.addEventListener('click', () => { sessionStorage.clear(); window.location.href = '/login'; });
document.querySelector('[data-create-store]')?.addEventListener('click', () => { window.location.href = '/setup'; });
if (isAdmin) { document.querySelector('.topbar h1')?.replaceChildren(document.createTextNode('Good evening, Klan Member.')); document.querySelector('.workspace strong')?.replaceChildren(document.createTextNode('Klan Member')); }
if (isAdmin) { document.querySelectorAll('.stat-value').forEach((node) => node.textContent = '—'); document.querySelectorAll('.stat .trend').forEach((node) => node.textContent = 'Live data pending'); }
if (!isAdmin) { document.querySelectorAll('.stat-value').forEach((node) => { if (!node.hasAttribute('data-store-status')) node.textContent = '—'; }); document.querySelectorAll('.stat .trend').forEach((node) => node.textContent = 'Live data pending'); }
document.querySelectorAll('.chart-wrap').forEach((wrap) => { wrap.innerHTML = '<div class="empty live-placeholder">Live chart data will appear when the protected metrics query is connected.</div>'; });
document.querySelectorAll('.approval-list,.activity-list').forEach((list) => { list.innerHTML = '<div class="empty live-placeholder">No live records loaded.</div>'; });
document.querySelectorAll('.bar-chart,.bar-labels').forEach((node) => node.remove());
if (isAdmin) { const body=document.querySelector('.data-table tbody'); if (body) body.innerHTML='<tr><td colspan="6" class="empty">User directory will populate from the protected profiles query.</td></tr>'; }
document.querySelector('[data-export]')?.addEventListener('click', () => {
  const rows = isAdmin ? 'Metric,Value\nTotal users,live\nActive users,live\nPaid revenue,live' : 'Metric,Value\nRevenue,live\nVisitors,live\nOrders,live';
  const blob = new Blob([rows], {type:'text/csv'}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${isAdmin ? 'nook-admin' : 'nook-store'}-report.csv`; a.click(); URL.revokeObjectURL(a.href);
});
const metricsApi = 'https://ondifrdcaikjmmfraiox.supabase.co/rest/v1/rpc/get_dashboard_metrics';
const metricsKey = 'sb_publishable_ENyblYCoSPn4K8qtL8Pr3g_kZcc022K';
if (isAdmin) {
  fetch(metricsApi, {method:'POST', headers:{'Content-Type':'application/json', apikey:metricsKey, Authorization:`Bearer ${metricsKey}`}, body:'{}'})
    .then((response) => response.ok ? response.json() : Promise.reject(new Error('metrics unavailable')))
    .then((metrics) => {
      const values = [metrics.total_users, metrics.active_users, `$${Number(metrics.revenue || 0).toLocaleString()}`, metrics.inactive_users];
      document.querySelectorAll('.stat-value').forEach((node, index) => { if (values[index] !== undefined) node.textContent = values[index]; });
      document.querySelectorAll('.stat .trend').forEach((node) => node.textContent = 'Live from Supabase');
      const list = document.querySelector('.approval-list'); if (list) { list.innerHTML = ''; (metrics.approvals || []).slice(0, 8).forEach((approval) => { const row = document.createElement('div'); row.className='approval'; row.innerHTML = `<div class="avatar">${String(approval.name || '?').slice(0,1).toUpperCase()}</div><div class="approval-main"><strong></strong><small></small></div><span class="status ${approval.status === 'approved' ? 'active' : 'pending'}"></span>`; row.querySelector('strong').textContent=approval.name || 'Unnamed storefront'; row.querySelector('small').textContent=approval.owner || 'Unknown owner'; row.querySelector('.status').textContent=approval.status || 'pending'; list.appendChild(row); }); if (!list.children.length) list.innerHTML='<div class="empty">No storefront approvals yet.</div>'; }
      const chartWrap=document.querySelector('.chart-wrap'); if (chartWrap) { const points=(metrics.signups||[]); chartWrap.innerHTML='<div class="bar-chart live-bars"></div><div class="bar-labels"></div>'; const bars=chartWrap.querySelector('.live-bars'); const labels=chartWrap.querySelector('.bar-labels'); const max=Math.max(1,...points.map((p)=>p.count)); points.forEach((point)=>{ const bar=document.createElement('span'); bar.className='bar'; bar.style.height=`${Math.max(8,point.count/max*100)}%`; bars.appendChild(bar); const label=document.createElement('span'); label.textContent=point.month.slice(5); labels.appendChild(label); }); if(!points.length) chartWrap.innerHTML='<div class="empty">No signup history yet.</div>'; }
    }).catch(() => {});
}
