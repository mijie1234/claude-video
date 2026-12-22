---
name: blender
description: Make or edit 3D models for Little Explorer World with Blender, run from Python without the Blender app. Use when the user mentions Blender, .blend or .glb files, or asks for a new character, animal, building, prop or animation that is too detailed for Three.js primitives, or for a rendered 3D still.
---

# Blender models for the game

Blender runs here as the Python package `bpy` (no window, CPU only). Run any script with:

```bash
uv run --no-project --python 3.13 --with bpy==5.3.1 python script.py
```

The first run downloads about 430 MB; later runs in the same session reuse it.

## Decide first

`src/models.js` already builds simple objects from Three.js primitives, which adds almost no
download size. Use Blender only when a shape needs real modelling, smooth joins or a rig.

## Workflow

1. Write a Python script that builds the model from an empty file:
   `bpy.ops.wm.read_factory_settings(use_empty=True)`. Keep the script, so the model can be rebuilt.
2. Match the game: rounded chunky shapes, bright flat colours, few materials, no image textures.
   Base at Z = 0, centred on X and Y, about 1 to 2 units tall, front facing -Y (this becomes +Z in Three.js).
3. Apply transforms and modifiers, then export:
   `bpy.ops.export_scene.gltf(filepath=..., export_format='GLB', export_apply=True)`.
   Do not turn on Draco compression: its library is missing from this package.
4. Check it: `scripts/check_glb.py model.glb preview.png` prints size, triangles and dimensions,
   and renders a picture. Look at the picture before showing the user.
5. Aim for under 3,000 triangles and 150 KB per model. Many parents use cheaper phones.

## Using a model in the game

- The game does not load GLB files yet. Adding one needs `GLTFLoader` from
  `three/examples/jsm/loaders/GLTFLoader.js`. Load it only when needed, and keep the current model
  as a fallback if loading fails.
- GLB materials arrive as `MeshStandardMaterial`. Replace each with `toon(color)` from
  `src/models.js`, or the model will not match the cartoon look.
- Changing the game is a separate step from making a model. Agree on it with the user first.

## Limits

- Set `scene.render.engine = 'CYCLES'` and `scene.cycles.device = 'CPU'`. Keep samples low (8 to 32).
- Only use downloaded models whose licence allows selling them in a paid game, and record the source.
