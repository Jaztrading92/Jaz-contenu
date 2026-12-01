/* JAZ — prix internationaux (visiteurs hors Afrique). Afrique : page inchangée. Test : ?intl=1 ou ?intl=0 */
(function(){
  var C = window.JAZ_INTL; if (!C) return;
  var q = /[?&]intl=([01])/.exec(location.search), tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch(e) {}
  /* Fuseaux africains + fuseaux ambigus UTC+0 (Windows « Monrovia, Reykjavik » très utilisé en Afrique de l'Ouest) */
  var afTz = /^(Africa\/|Indian\/(Antananarivo|Comoro|Mayotte|Reunion|Mauritius|Mahe)|Atlantic\/(Reykjavik|Cape_Verde|St_Helena)|Etc\/(UTC|GMT|Greenwich|UCT)|UTC$|GMT$)/.test(tz);
  var afLang = false; try { afLang = (navigator.languages || [navigator.language]).some(function(l){ return /-(CI|SN|CM|BJ|TG|BF|ML|NE|GN|GA|CG|CD|CF|TD|DJ|MG|KM|MA|DZ|TN|MR|RW|BI|NG|GH|KE|ZA|ET|TZ|UG|SL|LR|GM|GW|CV|AO|MZ|ZM|ZW|EG|SD|SO)$/i.test(l || ''); }); } catch(e) {}
  var intl = q ? q[1] === '1' : (tz !== '' && !afTz && !afLang);
  if (!intl) return;
  document.documentElement.classList.add('jaz-intl');
  var R = 655.957, fE = C.eur / C.base;
  var VAR = {prd_sg1f8nxi:'E458QY',prd_v619e4cv:'C81SOE',prd_hxbalcy3:'PRZSJ4',prd_4hp4lfl8:'G5AKFS',prd_pxxjs2k1:'RQOSE5',prd_qcscx9ef:'S7QEZZ',prd_ngdxakic:'4UV20G'};
  function num(s){ s = s.replace(/[\s  ]/g,''); if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g,'').replace(',','.'); else s = s.replace(/,/g,''); return parseFloat(s); }
  function conv(e){ if (Math.abs(e - C.base) < 0.02) return C.eur; var v = e * fE; return v >= 100 ? Math.round(v) : Math.max(Math.round(v) - 0.01, 0.99); }
  function grp(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' '); }
  function fe(v, comma){ var i = Math.floor(v + 1e-9), d = Math.round((v - i) * 100); var s = grp(i); if (d) s += (comma ? ',' : '.') + (d < 10 ? '0' : '') + d; return s; }
  function ff(e){ return grp(Math.round(e * R)); }
  var LBL = /(En Afrique|En África|Na África|In Africa|In Afrika|В Африке|في أفريقيا|अफ़्रीका में|アフリカでは|アフリカ|非洲地区|非洲)\s*[:：]?\s*/g;
  var EUR = /(\d[\d   ]*(?:[.,]\d{1,2})?)\s?(?:€|&euro;)/g;
  var CFA = /(\d[\d   .,]*\d|\d)\s?F\s?CFA/g;
  var done = new WeakMap();
  function fixText(n){
    var t = n.nodeValue; if (done.get(n) === t) return;
    if (!/€|CFA/.test(t) && !(n.nextSibling && n.nextSibling.nodeType === 1 && /currency/.test(n.nextSibling.className) && /€/.test(n.nextSibling.textContent))) return;
    var o = t;
    t = t.replace(EUR, function(m, a){ return fe(conv(num(a)), a.indexOf(',') > -1 || C.comma) + ' €'; });
    t = t.replace(/(?:€|&euro;)\s?(\d[\d,]*(?:\.\d{1,2})?)/g, function(m, a){ return '€' + fe(conv(parseFloat(a.replace(/,/g,''))), false).replace(/ /g,','); });
    t = t.replace(CFA, function(m, a){ var e = conv(parseInt(a.replace(/\D/g,''), 10) / R);
      return C.fcfaOnly ? fe(e, true) + ' € (' + ff(e) + ' FCFA)' : ff(e) + ' FCFA'; });
    t = t.replace(LBL, '≈ ');
    var s = n.nextSibling; /* « 7 <span class="currency">€</span> » */
    if (s && s.nodeType === 1 && /currency/.test(s.className) && /€/.test(s.textContent))
      t = t.replace(/(\d[\d   ]*(?:[.,]\d{1,2})?)(\s*)$/, function(m, a, w){ return fe(conv(num(a)), a.indexOf(',') > -1 || C.comma) + w; });
    if (t !== o) n.nodeValue = t;
    done.set(n, n.nodeValue);
  }
  function fixLinks(root){
    var as = (root.querySelectorAll ? root : document).querySelectorAll('a[href*="mychariow.market/prd_"]');
    for (var i = 0; i < as.length; i++){ var a = as[i], m = /prd_[a-z0-9]+/.exec(a.href);
      if (m && VAR[m[0]] && a.href.indexOf('chw_pvar=') < 0) a.href = a.href + (a.href.indexOf('?') > -1 ? '&' : '?') + 'chw_pvar=' + VAR[m[0]]; }
  }
  function walk(root){
    if (root.nodeType === 3) { fixText(root); return; }
    var w = document.createTreeWalker(root, 4, {acceptNode:function(n){ var p = n.parentNode && n.parentNode.nodeName; return (p === 'SCRIPT' || p === 'STYLE') ? 2 : 1; }}), n;
    while ((n = w.nextNode())) fixText(n);
    fixLinks(root);
  }
  var busy = false;
  function run(muts){ if (busy) return; busy = true;
    try { if (!muts) walk(document.body); else for (var i = 0; i < muts.length; i++){ var m = muts[i];
      if (m.type === 'characterData') fixText(m.target);
      else if (m.type === 'attributes') fixLinks(m.target.parentNode || document);
      else { for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]); if (m.target.nodeType === 1) walk(m.target); } } }
    finally { busy = false; } }
  document.addEventListener('click', function(e){ var a = e.target.closest && e.target.closest('a'); if (a) fixLinks(a.parentNode || document); }, true);
  function start(){ run(); new MutationObserver(run).observe(document.body, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['href']}); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
