import type * as Three from "three";
// Damped finite-difference wave equation. The previous height field carries momentum.
export function liquidField(T: typeof Three) {
  const w = 144,
    h = 84;
  let now = new Float32Array(w * h),
    old = now.slice(),
    time = 0;
  const pixels = new Uint8Array(w * h * 4).fill(128);
  const texture = new T.DataTexture(pixels, w, h);
  texture.minFilter = texture.magFilter = T.LinearFilter;
  texture.needsUpdate = true;
  const last = new T.Vector2(0.7, 0.5);
  function advance(dt: number, p: Three.Vector2) {
    time += Math.min(50, dt);
    const impulse = Math.min(0.32, last.distanceTo(p) * 6);
    last.copy(p);
    const cx = p.x * w,
      cy = p.y * h;
    for (
      let y = Math.max(1, Math.floor(cy) - 6);
      y < Math.min(h - 1, cy + 6);
      y++
    )
      for (
        let x = Math.max(1, Math.floor(cx) - 6);
        x < Math.min(w - 1, cx + 6);
        x++
      )
        now[y * w + x] +=
          impulse * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) * 0.17);
    while (time >= 1000 / 90) {
      time -= 1000 / 90;
      for (let y = 1; y < h - 1; y++)
        for (let i = y * w + 1; i < (y + 1) * w - 1; i++) {
          const lap =
            now[i - 1] + now[i + 1] + now[i - w] + now[i + w] - 4 * now[i];
          old[i] = now[i] + 0.963 * (now[i] - old[i]) + 0.34 * lap;
        }
      [old, now] = [now, old];
    }
    for (let i = w; i < now.length - w; i++) {
      pixels[4 * i] = Math.max(
        0,
        Math.min(255, 128 + 135 * (now[i + 1] - now[i - 1])),
      );
      pixels[4 * i + 1] = Math.max(
        0,
        Math.min(255, 128 + 135 * (now[i + w] - now[i - w])),
      );
    }
    texture.needsUpdate = true;
  }
  return { texture, advance };
}
