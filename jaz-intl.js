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
  function conv(e){ if (Math.abs(e - C.base) < 0.02 || (C.price && Math.abs(e - C.price) < 0.02)) return C.eur; var v = e * fE; return v >= 100 ? Math.round(v) : Math.max(Math.round(v) - 0.01, 0.99); }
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
    if (C.fcfaOnly) t = t.replace(CFA, function(m, a){ return fe(conv(parseInt(a.replace(/\D/g,''), 10) / R), true) + ' €'; });
    var s = n.nextSibling; /* « 7 <span class="currency">€</span> » */
    if (s && s.nodeType === 1 && /currency/.test(s.className) && /€/.test(s.textContent))
      t = t.replace(/(\d[\d   ]*(?:[.,]\d{1,2})?)(\s*)$/, function(m, a, w){ return fe(conv(num(a)), a.indexOf(',') > -1 || C.comma) + w; });
    if (t !== o) n.nodeValue = t;
    done.set(n, n.nodeValue);
    if (/F\s?CFA/.test(n.nodeValue)) { var p = n.parentNode; while (p && INL.test(p.nodeName) && p.parentNode) p = p.parentNode; if (p) strip(p); }
  }
  /* Hors Afrique : aucun montant en FCFA. On retire « (En Afrique : X FCFA) », « (soit X FCFA) »… ou on masque la ligne FCFA. */
  var INL = /^(STRONG|B|STRIKE|S|DEL|EM|I|SMALL|U|MARK)$/;
  var AMT = '\\d[\\d \\u00a0\\u202f.,]*\\s?F\\s?CFA';
  function strip(el){
    for (var k = 0; k < 3; k++){
      var ns = [], w = document.createTreeWalker(el, 4), n, txt = '', ms = [], m, re;
      while ((n = w.nextNode())) { ns.push([n, txt.length]); txt += n.nodeValue; }
      if (!new RegExp(AMT).test(txt)) return;
      re = /\s*[(（][^()（）]*?F\s?CFA[^()（）]*?[)）]/g;
      while ((m = re.exec(txt))) ms.push([m.index, m.index + m[0].length]);
      if (!ms.length){
        if (!/€/.test(txt) && txt.replace(new RegExp(AMT, 'g'), '').trim().length < 40){ el.style.setProperty('display', 'none', 'important'); return; }
        re = new RegExp('\\s*' + AMT, 'g');
        while ((m = re.exec(txt))) ms.push([m.index, m.index + m[0].length]);
      }
      for (var i = ms.length - 1; i >= 0; i--) for (var j = 0; j < ns.length; j++){
        var x = ns[j][0], s = ns[j][1], v = x.nodeValue, a = Math.max(ms[i][0], s), b = Math.min(ms[i][1], s + v.length);
        if (a < b) { x.nodeValue = v.slice(0, a - s) + v.slice(b - s); done.set(x, x.nodeValue); }
      }
    }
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
