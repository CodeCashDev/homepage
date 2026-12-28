// Share decoded textures between the scene, full-resolution result and reel.
export async function loadScene(id, context, reduced) {
  const { createView } = await import('./' + id + '-view.js?v=6')
  const scene = createView(context, reduced)
  await scene.ready
  const views = new WeakMap([[context, scene]])
  return {
    render(g, round, c = context) {
      if (!views.has(c)) views.set(c, createView(c, reduced, scene.images))
      views.get(c).render(g, round)
    },
  }
}
