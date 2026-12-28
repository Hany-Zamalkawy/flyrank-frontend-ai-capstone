/**
 * Custom GLSL vertex & fragment shaders for the BookShelf Aurora Hero.
 *
 * Uses all three core uniforms:
 * - `u_time`       : elapsed seconds driving slow, calm ribbon drift
 * - `u_resolution` : drawing-buffer size in pixels for aspect-safe UVs
 * - `u_mouse`      : smoothed pointer coordinates in [0, 1] space
 *
 * Designed as pure raw WebGL1 GLSL so the landing route (`/`) ships zero
 * heavy 3D engine overhead.
 */

export const AURORA_VERTEX_SHADER = /* glsl */ `
  // Fullscreen quad vertex position in clip space (-1 to +1)
  attribute vec2 a_position;

  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

export const AURORA_FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;

  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_mouse;

  // Lightweight pseudo-random hash used only for anti-banding film grain.
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  // Smooth value noise for organic aurora curvature.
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

  void main() {
    // 1. Normalize pixel coords into [0, 1] UV space, then center & correct aspect ratio
    //    so waves look balanced on both 375px phones and 1280px+ desktops.
    vec2 uv = gl_FragCoord.xy / max(u_resolution.xy, vec2(1.0));
    vec2 p = (uv - 0.5) * vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0);

    // 2. Gently warp coordinates toward the smoothed cursor/touch position.
    vec2 mouseOffset = (u_mouse - 0.5) * vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0);
    float mousePull = exp(-length(p - mouseOffset) * 2.1);
    p += (mouseOffset - p) * mousePull * 0.18;

    // 3. Layered sinusoidal flow field (domain warping) animated slowly by u_time.
    float t = u_time * 0.22;
    float warpA = sin(p.x * 2.2 + t + noise(p * 1.6 + t * 0.4) * 2.0);
    float warpB = cos(p.y * 2.6 - t * 0.8 + warpA * 0.9);
    float ribbon1 = smoothstep(-0.65, 0.85, sin(p.y * 3.1 + warpA * 1.25 - t * 0.5));
    float ribbon2 = smoothstep(-0.45, 0.95, cos(p.x * 2.4 - warpB * 1.1 + t * 0.35));

    // 4. Signature BookShelf palette: deep midnight navy base with indigo, teal, and violet bands.
    vec3 deepBase = vec3(0.039, 0.055, 0.145);   // #0a0e25 (keeps foreground white text > 12:1)
    vec3 indigoGlow = vec3(0.290, 0.235, 0.850); // #4a3cd9
    vec3 cyanAura = vec3(0.065, 0.520, 0.620);   // #11859e
    vec3 plumAccent = vec3(0.420, 0.155, 0.520); // #6b2785

    vec3 color = deepBase;
    color = mix(color, indigoGlow, ribbon1 * 0.58);
    color = mix(color, cyanAura, ribbon2 * (0.34 + mousePull * 0.22));
    color = mix(color, plumAccent, smoothstep(0.15, 0.95, warpA * 0.5 + 0.5) * (1.0 - uv.y) * 0.32);

    // 5. Readability scrim + soft vignette so headlines stay crisp in every state.
    float leftScrim = smoothstep(0.85, 0.0, uv.x) * 0.38;
    float vignette = smoothstep(1.15, 0.28, length((uv - 0.5) * vec2(1.15, 1.35)));
    color *= mix(0.62, 1.0, vignette);
    color = mix(color, deepBase, leftScrim);

    // 6. Subtle film grain pass eliminates 8-bit gradient banding.
    float grain = (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.032;
    color += grain;

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`;
