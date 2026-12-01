// ペンでぐるっと囲む：マウスを乗せた項目のまわりに、手で描いたような丸を描く
// ・線は毎回すこしずつ形が変わる（同じ丸にならないので手書きっぽい）
// ・マウスが外れたら、.is-current の項目（いま見ているページ）に丸が戻る
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (n) => (Math.random() * 2 - 1) * n;
  const f = (n) => n.toFixed(1);

  // 枠の大きさ（w×h ピクセル）に合わせた、少しはみ出して閉じる楕円の線
  function loop(w, h, j) {
    const P = (x, y) => `${f((x / 220) * w + rnd(j))} ${f((y / 110) * h + rnd(j))}`;
    return `M ${P(122, 8)} C ${P(60, 3)}, ${P(9, 22)}, ${P(7, 55)}` +
      ` C ${P(5, 89)}, ${P(70, 105)}, ${P(125, 102)}` +
      ` C ${P(181, 99)}, ${P(215, 78)}, ${P(212, 50)}` +
      ` C ${P(209, 21)}, ${P(160, 5)}, ${P(100, 12)}` +
      ` C ${P(80, 14)}, ${P(62, 20)}, ${P(50, 27)}`;
  }

  // 線をペン先が走るように描く（stroke-dashoffset を動かす）
  function draw(path, duration, delay = 0, to = 0) {
    const len = path.getTotalLength() + 1;
    path.style.strokeDasharray = `${len} ${len}`;
    return path.animate(
      [{ strokeDashoffset: len }, { strokeDashoffset: len * to }],
      { duration: reduce ? 0 : duration, delay: reduce ? 0 : delay, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'both' }
    );
  }

  function makePath(svg, d, width, opacity = 1) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('stroke-width', width);
    if (opacity < 1) p.setAttribute('opacity', opacity);
    svg.appendChild(p);
    return p;
  }

  function show(svg) {
    svg.getAnimations().forEach((a) => a.cancel());
    svg.replaceChildren();
    const { width: w, height: h } = svg.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${f(w)} ${f(h)}`);
    draw(makePath(svg, loop(w, h, 2.2), 2.6), 620);
    // 薄い2本目：ペンでもう一度なぞったような線（途中で止める）
    draw(makePath(svg, loop(w, h, 3.5), 1.3, 0.4), 520, 260, 0.3);
  }

  function hide(svg) {
    const fade = svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce ? 0 : 220, fill: 'forwards' });
    fade.onfinish = () => { svg.replaceChildren(); fade.cancel(); };
  }

  document.querySelectorAll('[data-fx="pen-circle"]').forEach((nav) => {
    const links = [...nav.querySelectorAll('a')];
    const svgs = new Map();
    links.forEach((a) => {
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'fx-pen-svg');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      a.appendChild(svg);
      svgs.set(a, svg);
    });

    let current = null;
    const circle = (a) => {
      if (a === current) return;
      if (current) hide(svgs.get(current));
      current = a;
      if (a) show(svgs.get(a));
    };
    const home = () => circle(nav.querySelector('a.is-current'));

    links.forEach((a) => {
      a.addEventListener('pointerenter', () => circle(a));
      a.addEventListener('focus', () => circle(a));
      a.addEventListener('click', (e) => {
        e.preventDefault();                       // 見本ではページ移動しない（実際のサイトではこの行を消す）
        links.forEach((l) => l.classList.toggle('is-current', l === a));
      });
    });
    nav.addEventListener('pointerleave', home);
    nav.addEventListener('focusout', (e) => { if (!nav.contains(e.relatedTarget)) home(); });
    home();
  });
})();
