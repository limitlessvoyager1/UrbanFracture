# Forest Road blueprint

Forest Road runs west from the Obsidian Ridge Private Airstrip to the Syndicate Base security checkpoint. The camera moves right to left along a single two-lane mountain road. The route crosses old-growth timber, open slopes, and Obsidian Lake before reaching the base perimeter.

The [placement manifest](forest-road-placement.json) defines section widths, camera anchors, encounter gates, scenery, hazards, and world-space collision geometry.

| Section | Width | Setting and play |
| --- | ---: | --- |
| Old-Growth Forest | 1,640 | Dense conifers and ferns close to the winding road |
| Abandoned Vehicle Turnout | 1,730 | Granite and pine backdrop, roadside wrecks, opposing traffic, and a safe shoulder |
| Granite Switchback | 1,710 | Rock walls and two telegraphed rockfall pockets |
| High Meadow | 1,710 | Open slopes, mountain peaks, wildlife, and optional supplies |
| Mountain Overlook | 2,030 | Open lake-valley view and a route marker for Obsidian Lake Bridge |
| Obsidian Lake Bridge | 2,060 | Two encounter waves on the bridge deck overlooking the lake, mountains, forests, and distant skyline |
| Syndicate Base Approach | 1,130 | Short wooded stretch by the base perimeter fence |

## Physical layout and rendering

The local x-axis increases toward the right. Each section starts on its right-hand side. A leftward input at the marked exit advances after the encounter settles. The bridge exit remains gated until both waves clear. The final approach leads directly to the existing base checkpoint.

A continuous asphalt surface spans the fighting plane. World-aligned paint follows the bends, and only one centerline divides the two lanes. The six background plates contain scenery with the road drawn in the game so the asphalt aligns with the combat space. Parked wrecks use their own collision rectangles. The passing sedan's visible width also sets its horizontal collision width. The bridge rail sits behind the combat space and its deck edge sits below the walking boundary.

## Environment and campaign state

All sections use the shared environment. The bridge and overlook are exposed to wind. Each section uses world-anchored drainage patches where applicable. Passing traffic and rockfalls remain telegraphed. The Airstrip entry and Syndicate Base arrival carry the player, environment, and campaign state across the route. Saved Forest Road checkpoints keep their section identity and resume on the right-hand side of the rebuilt route.
