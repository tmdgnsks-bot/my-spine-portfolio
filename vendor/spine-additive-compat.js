/* Spine 4.3 transparent-canvas compatibility.
 * PMA additive batching writes RGB with zero alpha. Some browser compositors
 * discard those pixels; use Spine's native additive blend mode instead.
 * Texture PMA, slot blend modes and original animation data stay untouched.
 */
window.configureSpineAdditive = function configureSpineAdditive(renderer) {
  const skeletonRenderer = renderer?.skeletonRenderer;
  if (!skeletonRenderer || !("pmaAdditiveBatching" in skeletonRenderer)) {
    console.warn("[Spine] Additive compatibility flag is unavailable");
    return false;
  }
  skeletonRenderer.pmaAdditiveBatching = false;
  return true;
};
