// Paste/run in the chart page (browser JS console or agent javascript tool).
// Tries every common way an interactive chart stores its data and returns what it finds.
(() => {
  const out = { title: document.title, text: document.body.innerText.slice(0, 2000), found: [] };
  const push = (src, data) => { try { out.found.push({ src, data: JSON.parse(JSON.stringify(data)) }); } catch (e) { out.found.push({ src, err: String(e) }); } };

  // Chart.js
  try {
    if (window.Chart) {
      const inst = window.Chart.instances ? Object.values(window.Chart.instances) : [];
      document.querySelectorAll('canvas').forEach(c => { const ch = window.Chart.getChart && window.Chart.getChart(c); if (ch && !inst.includes(ch)) inst.push(ch); });
      inst.forEach((ch, i) => push('chartjs#' + i, { labels: ch.data.labels, datasets: ch.data.datasets.map(d => ({ label: d.label, data: d.data })) }));
    }
  } catch (e) { out.found.push({ src: 'chartjs', err: String(e) }); }

  // Plotly
  document.querySelectorAll('.js-plotly-plot').forEach((el, i) => push('plotly#' + i, (el.data || []).map(t => ({ name: t.name, x: t.x, y: t.y, text: t.text, customdata: t.customdata }))));

  // ECharts
  try {
    if (window.echarts) document.querySelectorAll('div').forEach((el, i) => { const inst = window.echarts.getInstanceByDom(el); if (inst) { const o = inst.getOption(); push('echarts#' + i, { xAxis: o.xAxis, series: o.series }); } });
  } catch (e) { out.found.push({ src: 'echarts', err: String(e) }); }

  // Highcharts
  try { if (window.Highcharts) (window.Highcharts.charts || []).filter(Boolean).forEach((c, i) => push('highcharts#' + i, c.series.map(s => ({ name: s.name, points: s.data.map(p => ({ x: p.category ?? p.x, y: p.y })) })))); } catch (e) {}

  // Vega / Vega-Lite
  try { if (window.VEGA_DEBUG && window.VEGA_DEBUG.view) push('vega', window.VEGA_DEBUG.view.data('source_0') || window.VEGA_DEBUG.view.getState()); } catch (e) {}

  // D3 / plain SVG: bound __data__ and data-* attributes
  const svgEls = [...document.querySelectorAll('svg rect, svg circle, svg path, svg [data-value], [data-date], [data-value]')];
  const bound = svgEls.map(el => ({ tag: el.tagName, d3: el.__data__, attrs: Object.fromEntries([...el.attributes].filter(a => a.name.startsWith('data-') || a.name === 'aria-label').map(a => [a.name, a.value])), title: el.querySelector && el.querySelector('title') ? el.querySelector('title').textContent : undefined })).filter(x => x.d3 !== undefined || Object.keys(x.attrs).length || x.title);
  if (bound.length) push('svg-bound', bound);

  // Inline JSON / script data
  document.querySelectorAll('script').forEach((s, i) => { const t = s.textContent; if (t && /D\d{2}/.test(t)) push('script#' + i, t.slice(0, 20000)); });

  // Interesting globals
  Object.keys(window).filter(k => /data|chart|series|revenue|values/i.test(k)).forEach(k => { try { const v = window[k]; if (v && typeof v === 'object' && !(v instanceof Node)) push('window.' + k, v); } catch (e) {} });

  return out;
})();
