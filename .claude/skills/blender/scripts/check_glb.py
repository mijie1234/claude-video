"""Report a GLB's size, triangles and dimensions, and render a preview.

Usage: python check_glb.py model.glb preview.png
"""
import math
import os
import sys

import bpy
from mathutils import Vector

src, out = (os.path.abspath(p) for p in sys.argv[1:3])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)

meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
if not meshes:
    sys.exit('No meshes in ' + src)
bpy.context.view_layer.update()
tris = 0
for o in meshes:
    o.data.calc_loop_triangles()
    tris += len(o.data.loop_triangles)
points = [o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
low = Vector([min(p[i] for p in points) for i in range(3)])
high = Vector([max(p[i] for p in points) for i in range(3)])
size = high - low
print(f'size {os.path.getsize(src) / 1024:.0f} KB, triangles {tris}, meshes {len(meshes)}')
print(f'width {size.x:.2f}, depth {size.y:.2f}, height {size.z:.2f}, base at z {low.z:.2f}')

scene = bpy.context.scene
centre = (low + high) / 2
cam_data = bpy.data.cameras.new('cam')
cam = bpy.data.objects.new('cam', cam_data)
direction = Vector((0.5, -1, 0.45)).normalized()
distance = (size.length / 2) / math.sin(cam_data.angle / 2) * 1.05
cam.location = centre + direction * distance
cam.rotation_euler = (-direction).to_track_quat('-Z', 'Y').to_euler()
cam_data.clip_end = distance * 4
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
sun.data.energy = 3
sun.rotation_euler = (0.7, 0.2, 0.5)
scene.collection.objects.link(cam)
scene.collection.objects.link(sun)
scene.camera = cam
world = bpy.data.worlds.new('sky')
if world.node_tree is None:
    world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.6, 0.85, 1, 1)
scene.world = world
scene.view_settings.view_transform = 'Standard'
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = 16
scene.render.resolution_x = scene.render.resolution_y = 512
scene.render.filepath = out
bpy.ops.render.render(write_still=True)
