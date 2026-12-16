/* Spine 4.3 transparent-canvas compatibility.
 * Preserve additive RGB while deriving its coverage from emitted light.
 * Black pixels in opaque additive textures must remain transparent.
 */
window.configureSpineAdditive = function configureSpineAdditive(renderer) {
  if (renderer?.additiveCoverageCompat) return true;
  const skeletonRenderer = renderer?.skeletonRenderer;
  if (!skeletonRenderer || !("pmaAdditiveBatching" in skeletonRenderer)) return false;
  // The stock path is the fallback if a custom shader cannot be installed.
  skeletonRenderer.pmaAdditiveBatching = true;
  const originalShader = renderer.batcherShader;
  let shader;
  try {
    const fragment = originalShader.getFragmentSource();
    if (!/void\s+main\s*\(/.test(fragment)) throw Error("Unsupported Spine shader");
    const source = fragment.replace(/void\s+main\s*\(/,
      "uniform float u_additiveCoverage;\nvoid main (")
      .replace(/}\s*$/, `
  if (u_additiveCoverage > 0.5) {
    gl_FragColor.a = clamp(max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)), 0.0, 1.0);
  }
}`);
    shader = new spine.Shader(renderer.context, originalShader.getVertexShaderSource(), source);
    const batch = renderer.batcher;
    const begin = batch.begin;
    const setBlendMode = batch.setBlendMode;
    let additive = false;
    batch.begin = function (activeShader) {
      begin.call(this, activeShader);
      if (activeShader === shader) shader.setUniformf("u_additiveCoverage", additive ? 1 : 0);
    };
    batch.setBlendMode = function (mode) {
      const next = mode === spine.BlendMode.Additive;
      if (next !== additive && this.isDrawing) this.flush();
      setBlendMode.call(this, mode);
      additive = next;
      if (this.isDrawing && this.shader === shader)
        shader.setUniformf("u_additiveCoverage", additive ? 1 : 0);
    };
    renderer.batcherShader = shader;
    skeletonRenderer.pmaAdditiveBatching = false;
    renderer.additiveCoverageCompat = true;
    originalShader.dispose();
    return true;
  } catch (error) {
    shader?.dispose();
    console.error("[Spine] Additive coverage shader unavailable; using stock renderer", error);
    return false;
  }
};
