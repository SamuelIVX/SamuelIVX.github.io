import { render } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import DotGrid from "./DotGrid.jsx";

// Mock WebGL2 rendering context
const createMockGL = () => {
  const gl = {
    getParameter: vi.fn(() => null),
    getShaderParameter: vi.fn(() => true),
    getProgramParameter: vi.fn(() => true),
    getProgramInfoLog: vi.fn(() => ""),
    getUniformLocation: vi.fn(() => ({})),
    getShaderInfoLog: vi.fn(() => ""),
    getShaderPrecisionFormat: vi.fn(() => ({ rangeMin: 1, rangeMax: 1, precision: 1 })),
    createProgram: vi.fn(() => ({})),
    createShader: vi.fn(() => ({})),
    createBuffer: vi.fn(() => ({})),
    createVertexArray: vi.fn(() => ({})),
    deleteProgram: vi.fn(),
    deleteShader: vi.fn(),
    deleteBuffer: vi.fn(),
    deleteVertexArray: vi.fn(),
    shaderSource: vi.fn(),
    compileShader: vi.fn(() => true),
    attachShader: vi.fn(),
    linkProgram: vi.fn(() => true),
    useProgram: vi.fn(),
    bindVertexArray: vi.fn(),
    bindBuffer: vi.fn(),
    bufferData: vi.fn(),
    bufferSubData: vi.fn(),
    enableVertexAttribArray: vi.fn(),
    vertexAttribPointer: vi.fn(),
    vertexAttribDivisor: vi.fn(),
    viewport: vi.fn(),
    clearColor: vi.fn(),
    clear: vi.fn(),
    enable: vi.fn(),
    blendFunc: vi.fn(),
    uniform2f: vi.fn(),
    uniform1f: vi.fn(),
    uniform3f: vi.fn(),
    uniform1i: vi.fn(),
    drawArraysInstanced: vi.fn(),
    texImage2D: vi.fn(),
    texParameteri: vi.fn(),
    generateMipmap: vi.fn(),
    getExtension: vi.fn(() => null),
    COMPRESSED_TEXTURE_FORMATS: [],
    MAX_VERTEX_TEXTURE_IMAGE_UNITS: 0,
    MAX_TEXTURE_IMAGE_UNITS: 0,
    MAX_RENDERBUFFER_SIZE: 0,
    MAX_VIEWPORT_DIMS: [0, 0],
    ALIASED_LINE_WIDTH_RANGE: [0, 0],
    ALIASED_POINT_SIZE_RANGE: [0, 0],
    RED_BITS: 0,
    GREEN_BITS: 0,
    BLUE_BITS: 0,
    ALPHA_BITS: 0,
    DEPTH_BITS: 0,
    STENCIL_BITS: 0,
    MAX_TEXTURE_SIZE: 0,
    MAX_CUBE_MAP_TEXTURE_SIZE: 0,
    SUBPIXEL_BITS: 0,
    MAX_COMBINED_TEXTURE_IMAGE_UNITS: 0,
    MAX_VERTEX_ATTRIBUTES: 0,
    MAX_VERTEX_UNIFORM_VECTORS: 0,
    MAX_VARYING_VECTORS: 0,
    MAX_FRAGMENT_UNIFORM_VECTORS: 0,
  };
  return gl;
};

// Mock matchMedia with a controllable MediaQueryList
const createMockMatchMedia = (matches) => {
  const listeners = new Set();
  const mql = {
    matches,
    media: "(prefers-reduced-motion: reduce)",
    addEventListener: vi.fn((type, listener) => listeners.add(listener)),
    removeEventListener: vi.fn((type, listener) => listeners.delete(listener)),
    dispatchChange: (newMatches) => {
      mql.matches = newMatches;
      listeners.forEach((listener) => listener({ matches: newMatches, type: "change" }));
    },
  };
  return mql;
};

describe("DotGrid WebGL lifecycle", () => {
  let mockGL;
  let getContextSpy;
  let mockMatchMedia;
  let matchMediaSpy;

  beforeEach(() => {
    mockGL = createMockGL();
    getContextSpy = vi.spyOn(HTMLCanvasElement.prototype, "getContext");
    getContextSpy.mockImplementation((type) => {
      if (type === "webgl2" || type === "webgl") {
        return mockGL;
      }
      return null;
    });

    mockMatchMedia = createMockMatchMedia(false);
    matchMediaSpy = vi.spyOn(window, "matchMedia").mockImplementation(() => mockMatchMedia);
  });

  afterEach(() => {
    getContextSpy.mockRestore();
    matchMediaSpy.mockRestore();
    vi.restoreAllMocks();
  });

  it("mounts and initializes WebGL context", () => {
    const { unmount } = render(<DotGrid dotSize={3} gap={10} proximity={170} />);
    expect(getContextSpy).toHaveBeenCalledWith("webgl2", expect.objectContaining({ alpha: true }));
    unmount();
  });

  it("unmounts without errors and cleans up WebGL resources", () => {
    const { unmount } = render(<DotGrid dotSize={3} gap={10} proximity={170} />);
    expect(() => unmount()).not.toThrow();
    expect(mockGL.deleteProgram).toHaveBeenCalled();
    expect(mockGL.deleteBuffer).toHaveBeenCalled();
    expect(mockGL.deleteVertexArray).toHaveBeenCalled();
  });

  it("handles WebGL context loss and restore", () => {
    const { unmount } = render(<DotGrid dotSize={3} gap={10} proximity={170} />);

    const createProgramCallsBefore = mockGL.createProgram.mock.calls.length;

    // Simulate context loss
    const canvas = document.querySelector("canvas");
    const lossEvent = new Event("webglcontextlost");
    canvas.dispatchEvent(lossEvent);

    // Should cancel pending animation frame on loss
    // (cancellation is internal; verify via no throw and cleanup call)

    // Simulate context restore
    const restoreEvent = new Event("webglcontextrestored");
    canvas.dispatchEvent(restoreEvent);

    // Restoration should rebuild GL objects (createProgram called again)
    expect(mockGL.createProgram.mock.calls.length).toBeGreaterThan(createProgramCallsBefore);
    unmount();
  });

  it("renders gracefully when WebGL is unavailable", () => {
    getContextSpy.mockReturnValue(null);
    const { unmount } = render(<DotGrid dotSize={3} gap={10} proximity={170} />);
    expect(() => unmount()).not.toThrow();
  });

  it("handles reduced motion preference change", () => {
    const { rerender } = render(<DotGrid dotSize={3} gap={10} proximity={170} />);

    // Switch to reduced-motion preference
    mockMatchMedia.dispatchChange(true);

    // Component re-renders via matchMedia change handler; should not throw
    expect(() => rerender(<DotGrid dotSize={3} gap={10} proximity={170} />)).not.toThrow();

    // Switch back
    mockMatchMedia.dispatchChange(false);
    expect(() => rerender(<DotGrid dotSize={3} gap={10} proximity={170} />)).not.toThrow();
  });

  it("handles resize without crashing", () => {
    const { rerender } = render(<DotGrid dotSize={3} gap={10} proximity={170} />);

    // Change canvas dimensions and re-render to verify resize tolerance
    const canvas = document.querySelector("canvas");
    const originalGetBoundingClientRect = canvas.getBoundingClientRect.bind(canvas);
    canvas.getBoundingClientRect = () => ({
      ...originalGetBoundingClientRect(),
      width: 800,
      height: 600,
    });

    expect(() => rerender(<DotGrid dotSize={3} gap={10} proximity={170} />)).not.toThrow();

    canvas.getBoundingClientRect = originalGetBoundingClientRect;
  });
});
