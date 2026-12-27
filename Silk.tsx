import { motionPreference } from "./motionPreference";
import { liquidField } from "./flow";
import { asset } from "./shared";
import { depth } from "./choreography";
import liquid from "./liquid.glsl?raw";
import { useEffect, useRef } from "react";
export default function Silk() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = host.current!,
      hero = box.parentElement!,
      media = motionPreference;
    let disposed = false,
      release = () => {};
    async function boot() {
      release();

      const T = await import("three");
      if (disposed) return;
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2", {
        alpha: false,
        antialias: false,
        powerPreference: "low-power",
      });
      if (!context) return;
      const renderer = new T.WebGLRenderer({ canvas, context });
      const scene = new T.Scene(),
        camera = new T.PerspectiveCamera(42, 1, 0.1, 10);
      camera.position.z = 2;
      const pointer = new T.Vector2(0.7, 0.5),
        target = pointer.clone();
      let raf = 0,
        visible = false,
        clock = 0,
        previous = 0,
        stopped = false,
        scale = 1,
        slow = 0;
      const surface = new T.PlaneGeometry(2, 2);
      const field = liquidField(T);
      const u = {
        ripple: { value: field.texture },
        progress: { value: 0 },
        light: { value: pointer },
        t: { value: 0 },

        aspect: { value: 1 },
      };
      const mat = new T.ShaderMaterial({
        uniforms: u,
        vertexShader:
          "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
        fragmentShader: liquid,
      });
      scene.add(new T.Mesh(surface, mat));
      function resize() {
        const w = box.clientWidth,
          h = box.clientHeight || 1;
        camera.aspect = u.aspect.value = w / h;
        camera.updateProjectionMatrix();
        const ratio =
          Math.min(window.devicePixelRatio, 1.5, 1366 / w, 900 / h) * scale;
        renderer.setSize(Math.max(1, w * ratio), Math.max(1, h * ratio), false);
        if (media.matches) resume();
      }
      function frame(now: number) {
        raf = 0;
        if (stopped || !visible || document.hidden) return;
        const dt = previous ? now - previous : 16;
        previous = now;
        if (dt > 28 && ++slow > 15 && scale > 0.6) {
          scale *= 0.75;
          slow = 0;
          resize();
        }
        clock += Math.min(50, dt) / 1000;
        u.t.value = clock;
        pointer.lerp(target, 1 - Math.exp(-dt * 0.006));
        u.progress.value = depth.value;
        if (!media.matches && interactive) field.advance(dt, pointer);
        renderer.render(scene, camera);
        if (!canvas.parentNode) box.append(canvas);
        if (!media.matches) raf = requestAnimationFrame(frame);
      }
      function resume() {
        if (!visible || document.hidden) {
          cancelAnimationFrame(raf);
          raf = 0;
          return;
        }
        if (!stopped && !raf && visible && !document.hidden) {
          previous = 0;
          raf = requestAnimationFrame(frame);
        }
      }
      function move(e: PointerEvent) {
        const r = hero.getBoundingClientRect();
        target.set(
          (e.clientX - r.left) / r.width,
          1 - (e.clientY - r.top) / r.height,
        );
      }
      const ro = new ResizeObserver(resize);
      ro.observe(box);
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio > 0;
        resume();
      });
      io.observe(hero);
      const interactive =
        matchMedia("(hover:hover) and (pointer:fine)").matches &&
        !navigator.maxTouchPoints;
      if (interactive) hero.addEventListener("pointermove", move);
      document.addEventListener("visibilitychange", resume);
      release = () => {
        stopped = true;
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        hero.removeEventListener("pointermove", move);
        document.removeEventListener("visibilitychange", resume);
        surface.dispose();
        mat.dispose();
        field.texture.dispose();

        renderer.dispose();
        canvas.remove();
      };
      canvas.addEventListener("webglcontextlost", release, { once: true });
    }
    const start = () => boot().catch(() => release());
    start();
    media.addEventListener("change", start);
    return () => {
      disposed = true;
      media.removeEventListener("change", start);
      release();
    };
  }, []);
  return <div aria-hidden className="silk" ref={host} style={{backgroundImage:'url("' + asset('art/ribbon.jpg') + '")',backgroundSize:'cover',backgroundPosition:'65% center'}} />;
}
