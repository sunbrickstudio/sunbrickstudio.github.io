import { useEffect, useRef } from "react";

const VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;
varying vec2 v_uv;
uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_pointer;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    value += amp * noise(p);
    p = rot * p * 2.02;
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  // Subtle pointer-steered solar horizon center
  vec2 sunCenter = vec2((u_pointer.x - 0.5) * 0.36 * aspect, 0.24 + (u_pointer.y - 0.5) * 0.12);
  vec2 toSun = p - sunCenter;
  float dist = length(toSun);

  // Flowing atmospheric caustic ribbons
  float t = u_time * 0.16;
  vec2 warp = vec2(
    fbm(p * 1.9 + vec2(t, -t * 0.6)),
    fbm(p * 1.9 + vec2(-t * 0.8, t * 0.5))
  );
  float silk = fbm(p * 2.6 + warp * 1.35 - vec2(0.0, t * 0.5));

  // Diagonal warm window-pane light shafts echoing Kingo's sunlit tables
  float rayCoord = (p.x * 0.78 + p.y * 0.62) * 3.4 - warp.x * 0.9;
  float shafts = smoothstep(0.35, 0.95, sin(rayCoord) * 0.5 + 0.5) * smoothstep(1.35, 0.12, dist);

  // Palette: deep architectural night-slate + warm amber & kiln terracotta dawn
  vec3 baseObsidian = vec3(0.031, 0.035, 0.052);
  vec3 deepIndigo = vec3(0.058, 0.072, 0.115);
  vec3 kilnTerracotta = vec3(0.76, 0.27, 0.08);
  vec3 solarAmber = vec3(0.96, 0.63, 0.14);
  vec3 warmIvory = vec3(1.0, 0.90, 0.68);

  float horizonGlow = exp(-dist * 2.35);
  float coreGlow = exp(-dist * 6.2);

  vec3 col = mix(baseObsidian, deepIndigo, smoothstep(0.0, 1.0, uv.y) * 0.65);
  col += kilnTerracotta * (silk * 0.26 * exp(-dist * 1.45));
  col += solarAmber * (horizonGlow * 0.34 + shafts * 0.14);
  col += warmIvory * (coreGlow * 0.22);

  // Vignette toward edges and bottom handoff
  float vignette = smoothstep(1.45, 0.28, length(p * vec2(0.78, 1.08)));
  col *= mix(0.58, 1.0, vignette);

  // Subtle architectural film dithering to prevent banding
  float grain = (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.014;
  col += grain;

  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function SolarShaderCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const gl =
      canvas.getContext("webgl", { antialias: false, depth: false }) ||
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "u_resolution");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uPtr = gl.getUniformLocation(program, "u_pointer");

    let pointerX = 0.5;
    let pointerY = 0.58;
    let targetX = 0.5;
    let targetY = 0.58;

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      targetY = Math.max(
        0,
        Math.min(1, 1 - (e.clientY - rect.top) / rect.height)
      );
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let isInView = true;
    let isTabVisible = !document.hidden;
    let rafId = 0;
    const startMs = performance.now();

    const draw = (nowMs: number) => {
      if (!isInView || !isTabVisible) {
        rafId = 0;
        return;
      }
      pointerX += (targetX - pointerX) * 0.05;
      pointerY += (targetY - pointerY) * 0.05;

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (nowMs - startMs) * 0.001);
      gl.uniform2f(uPtr, pointerX, pointerY);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      } else {
        rafId = 0;
      }
    };

    const kick = () => {
      if (prefersReducedMotion) {
        draw(performance.now());
        return;
      }
      if (isInView && isTabVisible && rafId === 0) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
        kick();
      },
      { threshold: 0.02 }
    );
    io.observe(canvas);

    const onVis = () => {
      isTabVisible = !document.hidden;
      kick();
    };
    document.addEventListener("visibilitychange", onVis);

    kick();

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVis);
      gl.deleteBuffer(posBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return <canvas ref={canvasRef} className="solar-shader-canvas" aria-hidden="true" />;
}
