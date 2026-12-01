// 蛍光ペンでぐりぐり：マウスを乗せると、言葉のうしろを蛍光ペンでジグザグに塗りつぶす
// ・ジグザグの幅や角度は毎回すこしずつ変わる
// ・マウスが外れると、ふわっと消える
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (n) => (Math.random() * 2 - 1) * n;
  const f = (n) => n.toFixed(1);

  // 左から右へ、上下にジグザグする線（太い線どうしが重なって面になる）
  function zigzag(w, h, step, top, bottom) {
    let x = 3 + Math.random() * 3;
    let d = `M ${f(x)} ${f(h * bottom + rnd(1.5))}`;
    let up = true;
    while (x < w - 5) {
      x = Math.min(w - 3, x + step * (0.8 + Math.random() * 0.4));
      d += ` L ${f(x)} ${f(h * (up ? top : bottom) + rnd(2))}`;
      up = !up;
    }
    return d;
  }

  function makePath(svg, d, width, opacity) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('stroke-width', width);
    p.setAttribute('opacity', opacity);
    svg.appendChild(p);
    const len = p.getTotalLength() + 1;
    p.style.strokeDasharray = `${len} ${len}`;
    return [p, len];
  }

  function draw([p, len], duration, delay = 0) {
    p.animate(
      [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
      { duration: reduce ? 0 : duration, delay: reduce ? 0 : delay, easing: 'cubic-bezier(.4,.1,.4,1)', fill: 'both' }
    );
  }

  function show(svg) {
    svg.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    svg.replaceChildren();
    const { width: w, height: h } = svg.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${f(w)} ${f(h)}`);
    const step = Math.max(5, h * 0.2);
    const speed = Math.min(650, 200 + w * 3.2);
    draw(makePath(svg, zigzag(w, h, step, 0.26, 0.82), step * 1.7, 0.85), speed);
    // 2回目：もう一度ざっと往復したような、細めのジグザグ
    draw(makePath(svg, zigzag(w, h, step * 2.2, 0.3, 0.78), step * 0.9, 0.45), speed * 0.7, speed * 0.6);
  }

  function hide(svg) {
    svg.getAnimations({ subtree: true }).forEach((a) => a.finish());
    const fade = svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce ? 0 : 260, fill: 'forwards' });
    fade.onfinish = () => { svg.replaceChildren(); fade.cancel(); };
  }

  document.querySelectorAll('[data-fx="pen-scribble"]').forEach((box) => {
    box.querySelectorAll('a, mark, [data-pen]').forEach((el) => {
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'fx-pen-svg');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      el.appendChild(svg);
      el.addEventListener('pointerenter', () => show(svg));
      el.addEventListener('pointerleave', () => hide(svg));
      el.addEventListener('focus', () => show(svg));
      el.addEventListener('blur', () => hide(svg));
      if (el.tagName === 'A') el.addEventListener('click', (e) => e.preventDefault());   // 見本ではページ移動しない（実際のサイトではこの行を消す）
    });
  });
})();
