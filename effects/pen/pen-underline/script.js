// ペンでサッと下線：マウスを乗せると、左から右へペンで下線を引く
// ・線はまっすぐではなく、少し波打って最後にピッとはねる（毎回すこしずつ形が変わる）
// ・マウスが外れると、線が右へ抜けるように消える
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (n) => (Math.random() * 2 - 1) * n;
  const f = (n) => n.toFixed(1);

  // 1本目：少し波打って、最後に右上へはねる下線
  function mainLine(w, h) {
    const y = h * 0.42;
    const x0 = 3 + Math.random() * 4;
    const x1 = w - 4 - Math.random() * 4;
    const s = (x1 - x0) / 3;
    return `M ${f(x0)} ${f(y + 1 + rnd(1))}` +
      ` C ${f(x0 + s * 0.7)} ${f(y - 2.5 + rnd(1.2))}, ${f(x0 + s * 1.2)} ${f(y + 2.5 + rnd(1.2))}, ${f(x0 + s * 1.7)} ${f(y + rnd(1))}` +
      ` S ${f(x0 + s * 2.6)} ${f(y - 1.5 + rnd(1.2))}, ${f(x1)} ${f(y - 1 + rnd(1))}` +
      ` q ${f(4 + rnd(1))} ${f(-1)}, ${f(6 + rnd(1.5))} ${f(-5 + rnd(1))}`;
  }
  // 2本目：少し下に、短く細い線（勢いで2回引いたような感じ）
  function subLine(w, h) {
    const y = h * 0.42 + 5;
    const x0 = w * (0.12 + Math.random() * 0.08);
    const x1 = w * (0.72 + Math.random() * 0.12);
    return `M ${f(x0)} ${f(y + rnd(1))} Q ${f((x0 + x1) / 2)} ${f(y + 2 + rnd(1.5))}, ${f(x1)} ${f(y - 1 + rnd(1))}`;
  }

  function makePath(svg, d, width, opacity = 1) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('stroke-width', width);
    if (opacity < 1) p.setAttribute('opacity', opacity);
    svg.appendChild(p);
    const len = p.getTotalLength() + 1;
    p.style.strokeDasharray = `${len} ${len}`;
    p.dataset.len = len;
    return p;
  }

  // from → to は「線の長さに対する割合」：1＝見えない / 0＝ぜんぶ見える / -1＝右へ抜けて消えた
  function move(p, from, to, duration, delay = 0) {
    const len = +p.dataset.len;
    return p.animate(
      [{ strokeDashoffset: len * from }, { strokeDashoffset: len * to }],
      { duration: reduce ? 0 : duration, delay: reduce ? 0 : delay, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'both' }
    );
  }

  function show(svg) {
    svg.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    svg.replaceChildren();
    const { width: w, height: h } = svg.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${f(w)} ${f(h)}`);
    const speed = Math.min(520, 220 + w * 2);   // 長い言葉ほど少しだけゆっくり
    move(makePath(svg, mainLine(w, h), 2.6), 1, 0, speed);
    move(makePath(svg, subLine(w, h), 1.4, 0.45), 1, 0, speed * 0.8, speed * 0.55);
    svg._on = true;
  }

  function hide(svg) {
    if (!svg._on) return;
    svg._on = false;
    svg.querySelectorAll('path').forEach((p) => {
      p.getAnimations().forEach((a) => a.cancel());
      move(p, 0, -1, 260);
    });
  }

  document.querySelectorAll('[data-fx="pen-underline"]').forEach((box) => {
    box.querySelectorAll('a, [data-pen]').forEach((a) => {
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'fx-pen-svg');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      a.appendChild(svg);
      a.addEventListener('pointerenter', () => show(svg));
      a.addEventListener('pointerleave', () => hide(svg));
      a.addEventListener('focus', () => show(svg));
      a.addEventListener('blur', () => hide(svg));
      a.addEventListener('click', (e) => e.preventDefault());   // 見本ではページ移動しない（実際のサイトではこの行を消す）
    });
  });
})();
