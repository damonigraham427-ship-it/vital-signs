// Parts picker: where a topic has several parts (Part 1, Part 2, ...)
// as stacked expandable tabs, replace the stack with a scrollable
// strip of part buttons. Tapping a part shows only that part's tab;
// the others stay in the page, hidden. One topic row instead of a
// long scroll of tabs.
(function () {
  'use strict';

  function injectStyle() {
    if (document.getElementById('parts-picker-style')) return;
    var st = document.createElement('style');
    st.id = 'parts-picker-style';
    st.textContent = '.part-picker{margin:.4rem 0}.part-picker-label{font-weight:600;margin:.2rem 0}.part-strip{display:flex;gap:.4rem;overflow-x:auto;white-space:nowrap;padding:.3rem .1rem;-webkit-overflow-scrolling:touch}.part-strip button{flex:0 0 auto;font-size:.85rem;line-height:1.25;padding:.3rem .7rem;border:1px solid #154ca1;background:#fff;color:#154ca1;border-radius:999px;cursor:pointer}.part-strip button.on{background:#154ca1;color:#fff}';
    document.head.appendChild(st);
  }

  function partTitle(details) {
    var summary = details.querySelector(':scope > summary') || details.querySelector('summary');
    if (!summary) return null;
    var clone = summary.cloneNode(true);
    clone.querySelectorAll('.test-block-btn, .needs-work-btn, .test-block-controls, .plus').forEach(function (n) { n.remove(); });
    var text = clone.textContent.replace(/\s+/g, ' ').trim();
    var m = text.match(/^(.*) \u2014 Part (\d+)\b/);
    if (!m) return null;
    return { topic: m[1], part: parseInt(m[2], 10), label: 'Part ' + m[2] };
  }

  function buildPicker(group) {
    var picker = document.createElement('div');
    picker.className = 'part-picker';
    var label = document.createElement('div');
    label.className = 'part-picker-label';
    label.textContent = group[0].info.topic;
    picker.appendChild(label);
    var strip = document.createElement('div');
    strip.className = 'part-strip';
    group.forEach(function (item, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = item.info.label;
      if (idx === 0) btn.classList.add('on');
      btn.addEventListener('click', function () {
        group.forEach(function (other, j) {
          other.el.style.display = j === idx ? '' : 'none';
          strip.children[j].classList.toggle('on', j === idx);
        });
        if (idx !== 0 || !item.el.open) item.el.open = true;
      });
      strip.appendChild(btn);
      item.el.style.display = idx === 0 ? '' : 'none';
      if (idx === 0) item.el.open = true;
    });
    picker.appendChild(strip);
    group[0].el.parentNode.insertBefore(picker, group[0].el);
  }

  function scan() {
    var parents = document.querySelectorAll('.pamphlet-page');
    parents.forEach(function (page) {
      var steps = Array.prototype.slice.call(page.querySelectorAll('details.emt-step'));
      var byParent = {};
      steps.forEach(function (el) {
        var info = partTitle(el);
        if (!info) return;
        var key = el.parentNode ? Array.prototype.indexOf.call(document.querySelectorAll('details'), el.parentNode) : -1;
        var gk = info.topic + '|' + (el.parentNode ? steps.indexOf(el.parentNode) : -1);
        (byParent[gk] = byParent[gk] || []).push({ el: el, info: info });
      });
      Object.keys(byParent).forEach(function (gk) {
        var group = byParent[gk];
        if (group.length < 2) return;
        group.sort(function (a, b) { return a.info.part - b.info.part; });
        // only group consecutive siblings
        var run = [group[0]];
        for (var i = 1; i <= group.length; i++) {
          var prev = group[i - 1], cur = group[i];
          var consecutive = cur && cur.el.previousElementSibling === prev.el;
          if (cur && consecutive) { run.push(cur); continue; }
          if (run.length >= 2) buildPicker(run);
          run = cur ? [cur] : [];
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    injectStyle();
    scan();
  });
  window.PartsPicker = { scan: scan };
})();
