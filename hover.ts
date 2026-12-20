// One WebGL context follows the active cover.
export function covers() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return () => {};
  const program = gl.createProgram()!;
  for (const [kind, source] of [
    [
      gl.VERTEX_SHADER,
      "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}",
    ],
    [
      gl.FRAGMENT_SHADER,
      `
 precision highp float;varying vec2 v; uniform sampler2D img;uniform vec2 mouse,velocity,fit;uniform float age;
 void main(){
 vec2 d=v-mouse;float r=length(d);float wave=sin(36.*r-7.*age)*exp(-4.*r);
 vec2 delta=(velocity*.055+d*.055*wave)*exp(-5.*r*r);
 vec2 uv=.5+(v-.5+delta)*fit;
 vec2 split=delta*.34;
 gl_FragColor=vec4(texture2D(img,uv+split).r,texture2D(img,uv).g,texture2D(img,uv-split).b,1.);
 }`,
    ],
  ] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {};
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const index = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(index);
  gl.vertexAttribPointer(index, 2, gl.FLOAT, false, 0, 0);
  const loc = (name: string) => gl.getUniformLocation(program, name);
  const mouse = loc("mouse"),
    velocity = loc("velocity"),
    age = loc("age"),
    fit = loc("fit");
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const ac = new AbortController(),
    opts = { signal: ac.signal };
  let id = 0;
  const stop = () => {
    cancelAnimationFrame(id);
    canvas.remove();
  };
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries)
      if (!entry.isIntersecting && entry.target.contains(canvas)) stop();
  });
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) stop();
    },
    opts,
  );
  document.addEventListener("click", stop, opts);
  document.querySelectorAll<HTMLElement>(".folioCard").forEach((card) => {
    observer.observe(card);
    const art = card.querySelector<HTMLElement>(".artwork")!,
      image = art.querySelector("img")!;
    let x = 0.5,
      y = 0.5,
      vx = 0,
      vy = 0;
    function render(t: number) {
      const a =
        canvas.width /
        canvas.height /
        (image.naturalWidth / image.naturalHeight);
      gl!.uniform2f(fit, Math.min(a, 1), Math.min(1 / a, 1));
      gl!.uniform2f(mouse, x, y);
      gl!.uniform2f(velocity, (vx *= 0.93), (vy *= 0.93));
      gl!.uniform1f(age, t / 1000);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      id = requestAnimationFrame(render);
    }
    card.addEventListener(
      "pointermove",
      (e) => {
        if (
          e.pointerType !== "mouse" ||
          !image.naturalWidth ||
          !image.src.startsWith(location.origin + "/")
        )
          return;
        const r = image.getBoundingClientRect(),
          nx = (e.clientX - r.left) / r.width,
          ny = 1 - (e.clientY - r.top) / r.height;
        if (canvas.parentElement !== art) {
          cancelAnimationFrame(id);
          canvas.width = Math.min(
            1400,
            Math.round(
              image.clientWidth * Math.min(window.devicePixelRatio, 1.5),
            ),
          );
          canvas.height = Math.round((canvas.width * r.height) / r.width);
          gl.viewport(0, 0, canvas.width, canvas.height);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            image,
          );
          art.insertBefore(canvas, image.nextSibling);
          x = nx;
          y = ny;
          id = requestAnimationFrame(render);
        }
        vx = Math.tanh(vx + (nx - x) * 12);
        vy = Math.tanh(vy + (ny - y) * 12);
        x = nx;
        y = ny;
      },
      opts,
    );
    card.addEventListener(
      "pointerleave",
      () => {
        cancelAnimationFrame(id);
        canvas.remove();
      },
      opts,
    );
  });
  return () => {
    observer.disconnect();
    ac.abort();
    cancelAnimationFrame(id);
    canvas.remove();
    gl.deleteTexture(texture);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
}
