/* Spine 4.3: draw Normal normally, and composite emitted Additive RGB with
 * CSS plus-lighter against the real page backdrop. The light layer also masks
 * normal slots that appear later in draw order, preserving their occlusion.
 */
window.configureSpineAdditive = function configureSpineAdditive(renderer) {
  if (renderer?.additiveLightLayer) return true;
  const skeletonRenderer = renderer?.skeletonRenderer;
  if (!skeletonRenderer || !("pmaAdditiveBatching" in skeletonRenderer)) return false;
  if (!CSS.supports("mix-blend-mode", "plus-lighter")) {
    skeletonRenderer.pmaAdditiveBatching = true;
    console.warn("[Spine] Browser does not support plus-lighter; using stock renderer");
    return false;
  }
  const main = renderer.canvas, gl = renderer.context.gl, batch = renderer.batcher;
  const original = {
    drawSkeleton: skeletonRenderer.draw,
    draw: batch.draw,
    blend: batch.setBlendMode,
    end: renderer.end,
    clear: gl.clear,
    dispose: renderer.dispose,
  };
  const state = { commands: [], collecting: false, mode: spine.BlendMode.Normal,
    layer: null, hasLight: false, failed: false, disposed: false, additiveDraws: 0 };
  renderer.additiveLightLayer = state;
  // Use actual slot blend modes so Additive can be routed to its light layer.
  skeletonRenderer.pmaAdditiveBatching = false;

  function makeLayer() {
    const canvas = document.createElement("canvas");
    canvas.className = "spine-additive-light-layer";
    canvas.setAttribute("aria-hidden", "true");
    Object.assign(canvas.style, { position: "absolute", pointerEvents: "none",
      mixBlendMode: "plus-lighter", zIndex: "2", transformOrigin: "50% 50%" });
    const host = main.closest("#viewer-stage, #stage") || main.parentElement;
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    host.style.isolation = "isolate";
    host.append(canvas);
    let context, shader, lightBatch;
    try {
      context = new spine.ManagedWebGLRenderingContext(canvas,
        { alpha: true, premultipliedAlpha: true, antialias: true });
      const base = renderer.batcherShader;
      const source = base.getFragmentSource()
        .replace(/void\s+main\s*\(/, "uniform float u_additiveCoverage;\nvoid main (")
        .replace(/}\s*$/, `
  if (u_additiveCoverage > 0.5) {
    gl_FragColor.a = clamp(max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)), 0.0, 1.0);
  }
}`);
      shader = new spine.Shader(context, base.getVertexShaderSource(), source);
      lightBatch = new spine.PolygonBatcher(context, renderer.twoColorTint);
      return { canvas, host, context, shader, batch: lightBatch, textures: new Map() };
    } catch (error) {
      lightBatch?.dispose(); shader?.dispose(); context?.dispose(); canvas.remove();
      throw error;
    }
  }
  function textureFor(layer, texture) {
    if (layer.textures.has(texture)) return layer.textures.get(texture);
    const copy = new spine.GLTexture(layer.context, texture.getImage(), texture.pma, texture.useMipMaps);
    // Preserve atlas filtering/wrapping when copying to the light context.
    texture.bind();
    const sourceGL = texture.context.gl;
    copy.setFilters(sourceGL.getTexParameter(sourceGL.TEXTURE_2D, sourceGL.TEXTURE_MIN_FILTER),
      sourceGL.getTexParameter(sourceGL.TEXTURE_2D, sourceGL.TEXTURE_MAG_FILTER));
    copy.setWraps(sourceGL.getTexParameter(sourceGL.TEXTURE_2D, sourceGL.TEXTURE_WRAP_S),
      sourceGL.getTexParameter(sourceGL.TEXTURE_2D, sourceGL.TEXTURE_WRAP_T));
    layer.textures.set(texture, copy);
    return copy;
  }
  function align(layer) {
    const rect = main.getBoundingClientRect(), hostRect = layer.host.getBoundingClientRect();
    let flipX = 1, flipY = 1;
    for (let node = main; node && node !== layer.host; node = node.parentElement) {
      const transform = getComputedStyle(node).transform;
      if (transform !== "none") {
        const matrix = new DOMMatrixReadOnly(transform);
        if (matrix.a < 0) flipX *= -1;
        if (matrix.d < 0) flipY *= -1;
      }
    }
    Object.assign(layer.canvas.style, {
      left: (rect.left - hostRect.left - layer.host.clientLeft + layer.host.scrollLeft) + "px",
      top: (rect.top - hostRect.top - layer.host.clientTop + layer.host.scrollTop) + "px",
      width: rect.width + "px", height: rect.height + "px",
      transform: `scale(${flipX}, ${flipY})`, display: "block",
    });
    if (layer.canvas.width !== main.width) layer.canvas.width = main.width;
    if (layer.canvas.height !== main.height) layer.canvas.height = main.height;
  }
  function renderLight() {
    if (state.failed || state.disposed) return;
    if (!state.commands.some(command => command.mode === spine.BlendMode.Additive)) {
      if (state.layer) state.layer.canvas.style.display = "none";
      return;
    }
    try {
      const layer = state.layer || (state.layer = makeLayer());
      align(layer);
      const target = layer.context.gl, light = layer.batch, shader = layer.shader;
      target.viewport(0, 0, layer.canvas.width, layer.canvas.height);
      target.clearColor(0, 0, 0, 0); target.clear(target.COLOR_BUFFER_BIT);
      shader.bind();
      shader.setUniform4x4f(spine.Shader.MVP_MATRIX, renderer.camera.projectionView.values);
      shader.setUniformi("u_texture", 0);
      light.begin(shader);
      let previous = null;
      for (const command of state.commands) {
        const additive = command.mode === spine.BlendMode.Additive;
        // A later Normal slot attenuates light behind it; it is not drawn twice.
        if (!additive && command.mode !== spine.BlendMode.Normal) continue;
        if (additive !== previous) {
          light.flush();
          shader.setUniformf("u_additiveCoverage", additive ? 1 : 0);
          if (additive) target.blendFuncSeparate(target.ONE, target.ONE, target.ONE, target.ONE);
          else target.blendFuncSeparate(target.ZERO, target.ONE_MINUS_SRC_ALPHA, target.ZERO, target.ONE_MINUS_SRC_ALPHA);
          previous = additive;
        }
        light.draw(textureFor(layer, command.texture), command.vertices, command.indices);
        if (additive) state.additiveDraws++;
      }
      light.end();
    } catch (error) {
      state.failed = true;
      skeletonRenderer.pmaAdditiveBatching = true;
      if (state.layer) state.layer.canvas.style.display = "none";
      console.error("[Spine] Additive light layer failed; using stock renderer", error);
    }
  }
  gl.clear = function (mask) {
    if (mask & gl.COLOR_BUFFER_BIT) { state.commands = []; state.hasLight = false; }
    return original.clear.call(this, mask);
  };
  batch.setBlendMode = function (mode) {
    state.mode = mode;
    return original.blend.call(this, mode);
  };
  skeletonRenderer.draw = function (...args) {
    state.collecting = true;
    try { return original.drawSkeleton.apply(this, args); }
    finally { state.collecting = false; }
  };
  batch.draw = function (texture, vertices, indices) {
    if (state.collecting && !state.failed) {
      if (state.mode === spine.BlendMode.Additive) state.hasLight = true;
      if (state.hasLight) state.commands.push({ mode: state.mode, texture,
        vertices: new Float32Array(vertices), indices: new Uint16Array(indices) });
      if (state.mode === spine.BlendMode.Additive) return;
    }
    return original.draw.call(this, texture, vertices, indices);
  };
  renderer.end = function () {
    const result = original.end.call(this);
    renderLight();
    return result;
  };
  renderer.dispose = function () {
    state.disposed = true; state.commands = [];
    gl.clear = original.clear;
    if (state.layer) {
      const layer = state.layer;
      for (const texture of layer.textures.values()) texture.dispose();
      layer.batch.dispose(); layer.shader.dispose(); layer.context.dispose(); layer.canvas.remove();
    }
    return original.dispose.call(this);
  };
  return true;
};
