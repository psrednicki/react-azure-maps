import type atlas from 'azure-maps-control'
import type { ImageSprite } from '../types/map'

/**
 * Registers image sprites on the map's image sprite manager.
 * Called once during map initialization (inside the 'ready' handler).
 */
export async function createImageSprites(
  map: atlas.Map,
  sprites: ImageSprite[]
): Promise<void> {
  await Promise.all(
    sprites.map(async ({ id, templateName, color, secondaryColor, scale, icon }) => {
      if (icon) {
        await map.imageSprite.add(id, icon)
      }
      return map.imageSprite.createFromTemplate(
        id,
        templateName ?? 'marker',
        color,
        secondaryColor,
        scale
      )
    })
  )
}
