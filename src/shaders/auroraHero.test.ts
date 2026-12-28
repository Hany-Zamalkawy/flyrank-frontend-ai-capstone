import { describe, expect, it } from "vitest";
import {
  AURORA_FRAGMENT_SHADER,
  AURORA_VERTEX_SHADER,
} from "./auroraHero.glsl";

describe("auroraHero GLSL shaders", () => {
  it("declares all three core uniforms and outputs gl_FragColor", () => {
    expect(AURORA_FRAGMENT_SHADER).toContain("uniform float u_time;");
    expect(AURORA_FRAGMENT_SHADER).toContain("uniform vec2 u_resolution;");
    expect(AURORA_FRAGMENT_SHADER).toContain("uniform vec2 u_mouse;");
    expect(AURORA_FRAGMENT_SHADER).toContain("gl_FragColor");
  });

  it("defines a valid clip-space fullscreen quad vertex shader", () => {
    expect(AURORA_VERTEX_SHADER).toContain("attribute vec2 a_position;");
    expect(AURORA_VERTEX_SHADER).toContain("gl_Position");
  });
});
