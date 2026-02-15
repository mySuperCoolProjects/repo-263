const isDevice =
  /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(
    navigator.userAgent.toLowerCase()
  );

let loaded = false;

const init = () => {
  if (loaded) return;
  loaded = true;

  const mobile = isDevice;
  const scale = mobile ? 0.5 : 1;

  const canvas = document.getElementById('heart');
  const ctx = canvas.getContext('2d');
  let width = (canvas.width = scale * innerWidth);
  let height = (canvas.height = scale * innerHeight);

  const rand = Math.random;

  const heartPos = t => [
    Math.pow(Math.sin(t), 3),
    -(
      15 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t)
    )
  ];

  const transform = (p, sx, sy, dx, dy) => [dx + p[0] * sx, dy + p[1] * sy];

  const resize = () => {
    width = canvas.width = scale * innerWidth;
    height = canvas.height = scale * innerHeight;
    ctx.fillStyle = 'rgba(0,0,0,1)';
    ctx.fillRect(0, 0, width, height);
  };
  window.addEventListener('resize', resize);

  const traceCount = mobile ? 20 : 50;
  const dr = mobile ? 0.3 : 0.1;

  const pointsOrigin = [];
  for (let t = 0; t < Math.PI * 2; t += dr) {
    pointsOrigin.push(transform(heartPos(t), 210, 13, 0, 0));
    pointsOrigin.push(transform(heartPos(t), 150, 9, 0, 0));
    pointsOrigin.push(transform(heartPos(t), 90, 5, 0, 0));
  }

  const heartPointsCount = pointsOrigin.length;
  const targetPoints = Array(heartPointsCount).fill([0, 0]);

  const pulse = (kx, ky) => {
    pointsOrigin.forEach(
      (p, i) =>
        (targetPoints[i] = [kx * p[0] + width / 2, ky * p[1] + height / 2])
    );
  };

  const particles = Array.from({ length: heartPointsCount }, () => {
    const x = rand() * width;
    const y = rand() * height;
    return {
      vx: 0,
      vy: 0,
      speed: rand() + 5,
      q: Math.floor(rand() * heartPointsCount),
      D: rand() < 0.5 ? -1 : 1,
      force: 0.2 * rand() + 0.7,
      color: `hsla(0,${Math.floor(40 * rand() + 60)}%,${Math.floor(60 * rand() + 20)}%,.3)`,
      trace: Array.from({ length: traceCount }, () => ({ x, y }))
    };
  });

  const config = { traceK: 0.4, timeDelta: 0.01 };
  let time = 0;

  const loop = () => {
    const n = -Math.cos(time);
    pulse((1 + n) * 0.5, (1 + n) * 0.5);
    time += (Math.sin(time) < 0 ? 9 : n > 0.8 ? 0.2 : 1) * config.timeDelta;

    ctx.fillStyle = 'rgba(0,0,0,.1)';
    ctx.fillRect(0, 0, width, height);

    particles.forEach(p => {
      const target = targetPoints[p.q];
      const dx = p.trace[0].x - target[0];
      const dy = p.trace[0].y - target[1];
      const len = Math.sqrt(dx * dx + dy * dy);

      if (len < 10) {
        if (rand() > 0.95) p.q = Math.floor(rand() * heartPointsCount);
        else {
          if (rand() > 0.99) p.D *= -1;
          p.q = (p.q + p.D + heartPointsCount) % heartPointsCount;
        }
      }

      p.vx += (-dx / len) * p.speed;
      p.vy += (-dy / len) * p.speed;
      p.trace[0].x += p.vx;
      p.trace[0].y += p.vy;
      p.vx *= p.force;
      p.vy *= p.force;

      for (let i = 0; i < p.trace.length - 1; i++) {
        const curr = p.trace[i];
        const next = p.trace[i + 1];
        next.x -= config.traceK * (next.x - curr.x);
        next.y -= config.traceK * (next.y - curr.y);
      }

      ctx.fillStyle = p.color;
      p.trace.forEach(t => ctx.fillRect(t.x, t.y, 1, 1));
    });

    requestAnimationFrame(loop);
  };

  loop();
};

if (['complete', 'loaded', 'interactive'].includes(document.readyState)) init();
else document.addEventListener('DOMContentLoaded', init);
