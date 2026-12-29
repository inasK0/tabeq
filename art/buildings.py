"""Models and renders the five projects with Blender's Cycles engine.

python buildings.py house day 1500      one picture, 1500 pixels wide
python buildings.py                     every project, by day and by night
"""
import math
import os
import random
import sys
import time
import bpy
from mathutils import Vector

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'png')
NIGHT = False
MATERIALS = {}


def rgb(hexa):
    return tuple(((int(hexa[i:i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 for i in (1, 3, 5)) + (1,)


def material(name, colour, rough=0.7, metal=0.0, noise=0.0, scale=3.0, bump=0.0, glass=False, light=0.0):
    if name in MATERIALS:
        return MATERIALS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    shader = nodes['Principled BSDF']
    shader.inputs['Base Color'].default_value = rgb(colour)
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Metallic'].default_value = metal
    if glass:
        shader.inputs['Transmission Weight'].default_value = 0.9
        shader.inputs['IOR'].default_value = 1.35
        shader.inputs['Roughness'].default_value = 0.02
        # Shadow rays pass through, so rooms behind glass are lit.
        path = nodes.new('ShaderNodeLightPath')
        clear = nodes.new('ShaderNodeBsdfTransparent')
        clear.inputs[0].default_value = (0.8, 0.87, 0.9, 1)
        mix = nodes.new('ShaderNodeMixShader')
        links.new(path.outputs['Is Shadow Ray'], mix.inputs[0])
        links.new(shader.outputs[0], mix.inputs[1])
        links.new(clear.outputs[0], mix.inputs[2])
        links.new(mix.outputs[0], nodes['Material Output'].inputs[0])
    if light:
        shader.inputs['Emission Color'].default_value = rgb(colour)
        shader.inputs['Emission Strength'].default_value = light
    if noise or bump:
        where = nodes.new('ShaderNodeTexCoord')
        grain = nodes.new('ShaderNodeTexNoise')
        grain.inputs['Scale'].default_value = scale
        grain.inputs['Detail'].default_value = 8
        links.new(where.outputs['Object'], grain.inputs['Vector'])
        ramp = nodes.new('ShaderNodeValToRGB')
        base = Vector(rgb(colour)[:3])
        ramp.color_ramp.elements[0].position = 0.3
        ramp.color_ramp.elements[1].position = 0.7
        ramp.color_ramp.elements[0].color = (*(base * (1 - noise)), 1)
        ramp.color_ramp.elements[1].color = (*(base * (1 + noise * 0.6)), 1)
        links.new(grain.outputs[0], ramp.inputs[0])
        links.new(ramp.outputs[0], shader.inputs['Base Color'])
        if bump:
            fine = nodes.new('ShaderNodeBump')
            fine.inputs['Strength'].default_value = bump
            fine.inputs['Distance'].default_value = 0.04
            links.new(grain.outputs[0], fine.inputs['Height'])
            links.new(fine.outputs[0], shader.inputs['Normal'])
    MATERIALS[name] = m
    return m


def mats():
    return dict(
        concrete=material('concrete', '#b9b7b1', 0.8, noise=0.16, scale=0.9, bump=0.15),
        white=material('white', '#e9e6df', 0.75, noise=0.06, scale=1.2, bump=0.06),
        stone=material('stone', '#c9b48f', 0.85, noise=0.2, scale=2.2, bump=0.3),
        dark=material('dark', '#2b2d2f', 0.45, metal=0.5),
        wood=material('wood', '#8a5a34', 0.55, noise=0.3, scale=5, bump=0.1),
        glass=material('glass', '#dfeaec', glass=True),
        floor=material('floor', '#a8a29a', 0.6, noise=0.08, scale=2),
        ground=material('ground', '#8d8b85', 0.9, noise=0.2, scale=0.35, bump=0.3),
        paving=material('paving', '#b3aea5', 0.8, noise=0.13, scale=0.8, bump=0.12),
        grass=material('grass', '#5c7038', 0.95, noise=0.4, scale=6, bump=0.7),
        leaf=material('leaf', '#5d7a3a', 0.6, noise=0.45, scale=1.4),
        bark=material('bark', '#5a4634', 0.9, noise=0.3, scale=8, bump=0.4),
        water=material('water', '#1f6f7c', 0.03, noise=0.1, scale=2.5, bump=0.12),
        lamp=material('lamp', '#ffc27a', light=9.0 if NIGHT else 0.5),
        room=material('room', '#ffcf94', light=2.6 if NIGHT else 0.12),
        yellow=material('yellow', '#f5c400', 0.5),
        person=material('person', '#3a3f45', 0.8), person2=material('person2', '#a8543a', 0.8),
    )


def mesh_object(name, points, faces, mat, at=(0, 0, 0), turn=0.0):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], faces)
    mesh.materials.append(mat)
    thing = bpy.data.objects.new(name, mesh)
    thing.location, thing.rotation_euler = at, (0, 0, turn)
    bpy.context.scene.collection.objects.link(thing)
    return thing


def box(x, y, z, w, d, h, mat, turn=0.0, bevel=0.03):
    """x, y are the centre and z is the bottom."""
    points = [(i * w / 2, j * d / 2, k * h / 2) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
    thing = mesh_object('box', points, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mat, (x, y, z + h / 2), turn)
    if bevel and min(w, d, h) > bevel * 3:
        edge = thing.modifiers.new('b', 'BEVEL')
        edge.width, edge.segments = bevel, 2
    return thing


def group(things, at=(0, 0, 0), turn=0.0):
    empty = bpy.data.objects.new('group', None)
    bpy.context.scene.collection.objects.link(empty)
    for thing in things:
        thing.parent = empty
    empty.location, empty.rotation_euler = at, (0, 0, turn)
    return empty


def leaves(clumps, count, size, mat, rng, name='leaves'):
    """Thousands of small folded leaves, spread near the surface of round clumps."""
    points, faces = [], []
    for _ in range(count):
        cx, cy, cz, r = rng.choice(clumps)
        a, u = rng.uniform(0, 2 * math.pi), rng.uniform(-1, 1)
        k = r * rng.uniform(0.55, 1.08)
        flat = math.sqrt(1 - u * u)
        where = Vector((cx + k * flat * math.cos(a), cy + k * flat * math.sin(a), cz + k * u * 0.82))
        along = Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-0.7, 0.5))).normalized() * size * rng.uniform(0.7, 1.3)
        across = along.cross(Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), 1))).normalized() * size * 0.42
        n = len(points)
        points += [tuple(where), tuple(where + along * 0.5 + across), tuple(where + along), tuple(where + along * 0.5 - across)]
        faces.append((n, n + 1, n + 2, n + 3))
    return mesh_object(name, points, faces, mat)


def branch(a, b, thick, thin, mat):
    a, b = Vector(a), Vector(b)
    axis = (b - a).normalized()
    side = axis.orthogonal().normalized()
    other = axis.cross(side)
    ring = [(math.cos(i * math.pi / 4), math.sin(i * math.pi / 4)) for i in range(8)]
    points = [tuple(p + (side * c + other * s) * r) for p, r in ((a, thick), (b, thin)) for c, s in ring]
    mesh_object('branch', points, [(i, (i + 1) % 8, 8 + (i + 1) % 8, 8 + i) for i in range(8)], mat)


def tree(x, y, size, m, seed):
    rng = random.Random(seed)
    fork = (x + rng.uniform(-0.03, 0.03) * size, y, size * 0.34)
    branch((x, y, 0), fork, size * 0.032, size * 0.022, m['bark'])
    clumps = []
    for i in range(12):
        a, r = i * 2.4 + rng.uniform(-0.4, 0.4), size * rng.uniform(0.08, 0.31)
        top = (x + math.cos(a) * r, y + math.sin(a) * r, size * (rng.uniform(0.52, 0.72) if r > size * 0.18 else rng.uniform(0.72, 0.9)))
        branch(fork, top, size * 0.014, size * 0.004, m['bark'])
        clumps.append((*top, size * rng.uniform(0.11, 0.17)))
    leaves(clumps, 15000, 0.17 + size * 0.008, m['leaf'], rng)


def person(x, y, m, seed, z=0.0):
    mat = m['person'] if seed % 3 else m['person2']
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.115, location=(x, y, z + 1.62))
    bpy.context.object.data.materials.append(m['wood'])
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=1, location=(x, y, z + 1.15))
    body = bpy.context.object
    body.scale = (0.22, 0.14, 0.38)
    body.data.materials.append(mat)
    for side in (-0.08, 0.08):
        step = 0.13 if side > 0 else -0.13
        bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=0.05, radius2=0.085, depth=0.9, location=(x + side, y + step, z + 0.45), rotation=(step * 1.1, 0, 0))
        bpy.context.object.data.materials.append(m['dark'])


def rooms(x, y, z, w, d, h, m, rng, step=4.0, chance=0.75):
    """Glowing back walls behind the glass, a few left dark."""
    n = max(1, round(w / step))
    for i in range(n):
        if rng.random() < chance:
            box(x - w / 2 + (i + 0.5) * w / n, y, z, w / n * 0.94, d, h, m['room'], bevel=0)


def light(kind, at, energy, size=1.0, colour=(1, 0.75, 0.48), aim=(0, 0, 0)):
    data = bpy.data.lights.new('l', kind)
    data.energy, data.color = energy, colour
    if kind == 'AREA':
        data.size = size
    elif kind == 'SUN':
        data.angle = size
    else:
        data.shadow_soft_size = size
    thing = bpy.data.objects.new('l', data)
    thing.location = at
    thing.rotation_euler = (Vector(aim) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(thing)


# ---------- the projects: each returns camera place, target and lens ----------

def house(m):
    """Stacked boxes that shade each other, beside a long pool."""
    rng = random.Random(1)
    box(0, 0, -0.5, 200, 200, 0.5, m['grass'], bevel=0)
    box(1, -1, 0, 30, 19, 0.25, m['paving'])
    box(-2, -8.2, 0.02, 17, 4.2, 0.3, m['white'])
    box(-2, -8.2, 0.05, 16, 3.4, 0.31, m['water'], bevel=0)
    # Ground floor: glass between two walls.
    box(0, 2, 0.25, 19, 9, 0.2, m['floor'])
    box(-9, 2, 0.4, 0.5, 9, 3.1, m['stone'])
    box(9.2, 2.8, 0.4, 5, 7.6, 3.1, m['stone'])
    box(-1.1, 6.2, 0.4, 16, 0.3, 3.1, m['white'])
    rooms(-1.1, 5.7, 0.5, 15, 0.1, 2.6, m, rng, 5, 1)
    for i in range(6):
        box(-8.4 + i * 2.75, -2.35, 0.45, 0.07, 0.12, 3.05, m['dark'], bevel=0)
    box(-1.1, -2.35, 0.45, 15.4, 0.04, 3.05, m['glass'], bevel=0)
    box(-4, 2.5, 0.45, 3.2, 1.2, 0.75, m['wood'])
    box(2.5, 1.5, 0.45, 3.4, 1.1, 0.5, m['person2'])
    # Upper floor floats out over the terrace.
    box(-1.5, 0.6, 3.5, 23, 12.4, 0.45, m['white'])
    box(-1.5, 0.6, 7.1, 23, 12.4, 0.45, m['white'])
    box(-12.8, 0.6, 3.9, 0.4, 12.4, 3.3, m['white'])
    box(9.8, 0.6, 3.9, 0.4, 12.4, 3.3, m['white'])
    box(-1.5, 5.6, 3.9, 22, 0.3, 3.2, m['white'])
    rooms(-1.5, 4.9, 4.1, 21, 0.1, 2.7, m, rng, 5, 1)
    box(-1.5, -3.6, 3.95, 22, 0.05, 3.1, m['glass'], bevel=0)
    for i in range(58):
        x = -12.3 + i * 0.27
        box(x, -5.0, 3.95, 0.07, 0.24, 3.12, m['wood'], turn=0.35, bevel=0)
    box(4, 2, 7.55, 9, 6, 2.3, m['stone'])
    for x, y, s, k in ((-17, 6, 8, 1), (17, 5, 9, 2), (14, -7, 5.5, 3), (-19, -4, 6, 4), (-9, 15, 10, 5), (8, 17, 11, 6), (24, 14, 10, 7), (-27, 16, 11, 8)):
        tree(x, y, s, m, k)
    leaves([(-60 + i * 2.2, 30 + rng.uniform(-2, 3), rng.uniform(0.8, 2.4), rng.uniform(1.6, 2.8)) for i in range(58)], 60000, 0.42, m['leaf'], rng)
    person(4.5, -4.6, m, 1, 0.25)
    person(5.4, -4.9, m, 3, 0.25)
    for i in range(5):
        light('POINT', (-8 + i * 3.8, 1, 2.9), 140 if NIGHT else 25, 0.3)
        light('POINT', (-9.5 + i * 4, 0.5, 6.5), 110 if NIGHT else 18, 0.3)
    if NIGHT:
        light('AREA', (-2, -8.2, 0.7), 260, 9, (0.3, 0.9, 1), (-2, -8.2, 6))
    return (-21, -29, 4.6), (0.5, 0, 3.7), 34


def tower(m):
    """Offices behind turning fins, opening toward the shaded side."""
    rng = random.Random(4)
    box(0, 0, -0.5, 700, 700, 0.5, m['ground'], bevel=0)
    box(0, 0, 0, 70, 60, 0.2, m['paving'])
    floors, w, d, step = 20, 24, 24, 3.9
    box(0, 0, 0.2, 9, 9, floors * step + 9, m['concrete'])
    for f in range(floors + 1):
        z = 6 + f * step
        turn = math.radians(f * 1.5)
        things = [box(0, 0, 0, w, d, 0.42, m['white'])]
        if f < floors:
            things.append(box(0, 0, 0.4, w - 2.2, d - 2.2, step - 0.4, m['glass'], bevel=0))
            for side in range(4):
                a = side * math.pi / 2
                for i in range(5):
                    if rng.random() < 0.62:
                        off = -8.6 + i * 4.3
                        px, py = off, -(d / 2 - 3.4)
                        things.append(box(px * math.cos(a) - py * math.sin(a), px * math.sin(a) + py * math.cos(a), 0.5, 4.0, 0.08, step - 0.75, m['room'], turn=a, bevel=0))
                for i in range(17):
                    off = -11.7 + i * 1.46
                    px, py = off, -(d / 2 - 0.45)
                    open_to = 0.25 + 0.9 * (0.5 + 0.5 * math.sin(f * 0.42 + i * 0.33 + side))
                    things.append(box(px * math.cos(a) - py * math.sin(a), px * math.sin(a) + py * math.cos(a), 0.4, 0.09, 0.74, step - 0.42, m['white'], turn=a + open_to, bevel=0))
        group(things, (0, 0, z), turn)
    for i in range(4):
        a = i * math.pi / 2 + math.pi / 4
        box(math.cos(a) * 14, math.sin(a) * 14, 0.2, 1.2, 1.2, 6, m['concrete'], turn=a)
    box(0, 0, 0.2, 18, 18, 5.6, m['glass'], bevel=0)
    rooms(0, -3.5, 0.3, 15, 0.1, 5, m, rng, 5, 1)
    # Neighbouring blocks give it scale.
    for x, y, bw, bd, bh in ((-52, 44, 26, 26, 30), (50, 40, 30, 24, 24), (-72, 4, 22, 30, 17), (76, 6, 26, 30, 32), (6, 82, 42, 22, 38), (-98, 62, 32, 32, 48), (102, 72, 32, 32, 42)):
        box(x, y, 0, bw, bd, bh, m['concrete'])
        for f in range(int(bh // 3.6)):
            box(x, y, 1.2 + f * 3.6, bw + 0.1, bd + 0.1, 1.5, m['dark'], bevel=0)
            if NIGHT:
                for i in range(int(bw // 2.6)):
                    if rng.random() < 0.3:
                        box(x - bw / 2 + 1.6 + i * 2.6, y - bd / 2 - 0.08, 1.3 + f * 3.6, 1.7, 0.05, 1.3, m['room'], bevel=0)
    for k, (x, y) in enumerate(((-22, -20), (-28, -12), (24, -22), (30, -14), (-14, -27), (16, -28), (-34, -24), (36, -26))):
        tree(x, y, 8 + k % 3, m, k)
    for k in range(9):
        person(-10 + k * 2.7 + rng.uniform(-1, 1), -21 + rng.uniform(-4, 4), m, k, 0.2)
    for x in (-6, 0, 6):
        light('POINT', (x, -7, 5), 900 if NIGHT else 80, 0.6)
    return (-78, -128, 13), (3, 0, 45), 33


def school(m):
    """A shaded arcade around a courtyard with one big tree."""
    rng = random.Random(7)
    box(0, 0, -0.5, 240, 240, 0.5, m['ground'], bevel=0)
    box(0, 0, 0, 58, 50, 0.18, m['paving'])
    box(0, -2, 0.1, 22, 16, 0.16, m['grass'])

    def arcade(length, floors):
        things = []
        bays = int(length // 4)
        for f in range(floors):
            z = 0.2 + f * 4.6
            for i in range(bays + 1):
                things.append(box(-length / 2 + i * 4, 0, z, 0.62, 1.0, 4.3, m['stone']))
            for i in range(bays):
                x = -length / 2 + 2 + i * 4
                # The round head of each arch is cut out of a solid panel.
                panel = box(x, 0, z + 2.4, 3.42, 0.9, 1.95, m['stone'], bevel=0)
                bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=1.66, depth=3, location=(x, 0, z + 2.4), rotation=(math.pi / 2, 0, 0))
                cutter = bpy.context.object
                cutter.hide_render = True
                cut = panel.modifiers.new('arch', 'BOOLEAN')
                cut.object, cut.operation, cut.solver = cutter, 'DIFFERENCE', 'EXACT'
                things += [panel, cutter]
                things.append(box(x, 3.6, z, 3.5, 0.06, 3.9, m['glass'], bevel=0))
                if rng.random() < 0.85:
                    things.append(box(x, 5.4, z + 0.1, 3.7, 0.08, 3.6, m['room'], bevel=0))
                things.append(box(x, 3.5, z, 0.09, 0.14, 4.1, m['dark'], bevel=0))
            things.append(box(0, 3.4, z + 4.3, length + 1.4, 8.6, 0.34, m['white']))
            things.append(box(0, 7.4, z, length + 1, 0.4, 4.4, m['stone']))
        return things

    group(arcade(44, 2), (0, 13, 0), 0)
    group(arcade(28, 1), (-19, -2, 0), math.pi / 2)
    group(arcade(28, 1), (19, -2, 0), -math.pi / 2)
    box(0, 15, 9.7, 12, 7, 2.6, m['white'])
    tree(-3.5, -1, 9.5, m, 21)
    for k, (x, y, s) in enumerate(((-36, 24, 10), (36, 26, 11), (-40, -4, 9), (41, -2, 9), (-14, 34, 11), (15, 35, 12))):
        tree(x, y, s, m, 30 + k)
    box(-3.5, -1, 0.2, 5.2, 5.2, 0.5, m['white'])
    for k in range(13):
        person(rng.uniform(-13, 13), rng.uniform(-13, 9), m, k, 0.25)
    for i in range(9):
        light('POINT', (-18 + i * 4.5, 15, 3.8), 150 if NIGHT else 15, 0.3)
        light('POINT', (-18 + i * 4.5, 15, 8.3), 130 if NIGHT else 12, 0.3)
    for i in range(5):
        for x in (-21.5, 21.5):
            light('POINT', (x, -12 + i * 5, 3.8), 110 if NIGHT else 12, 0.3)
    return (-9, -40, 7.5), (0.5, 4, 3.6), 27


def library(m):
    """Three turned volumes, stacked like books."""
    rng = random.Random(3)
    box(0, 0, -0.5, 300, 300, 0.5, m['ground'], bevel=0)
    box(0, 0, 0, 62, 46, 0.2, m['paving'])
    box(-4, -17, 0.05, 30, 7, 0.2, m['water'], bevel=0)

    def volume(w, d, h, skin):
        things = [box(0, 0, 0, w, d, 0.7, skin), box(0, 0, h - 0.7, w, d, 0.7, skin), box(-w / 2 + 0.35, 0, 0, 0.7, d, h, skin), box(w / 2 - 0.35, 0, 0, 0.7, d, h, skin)]
        for side in (-1, 1):
            things.append(box(0, side * (d / 2 - 1.5), 0.7, w - 1.4, 0.06, h - 1.4, m['glass'], bevel=0))
            for i in range(int(w // 2.2)):
                things.append(box(-w / 2 + 1.8 + i * 2.2, side * (d / 2 - 1.42), 0.7, 0.09, 0.3, h - 1.4, m['dark'], bevel=0))
        # Shelves full of books, seen through the glass.
        for row in range(int((h - 1.6) // 0.62)):
            x = -w / 2 + 1.3
            while x < w / 2 - 1.6:
                t = rng.uniform(0.25, 0.9)
                skins = [m['wood'], m['person2'], m['yellow'], m['white'], m['stone'], m['dark']]
                things.append(box(x + t / 2, -d / 2 + 4.6, 0.85 + row * 0.62, t * 0.92, 0.35, rng.uniform(0.38, 0.52), rng.choice(skins), bevel=0))
                x += t
        things.append(box(0, -d / 2 + 4.95, 0.7, w - 1.6, 0.08, h - 1.5, m['room'], bevel=0))
        return things

    group(volume(30, 19, 6.4, m['concrete']), (0, 2, 0.2), 0)
    group(volume(27, 17, 6.2, m['white']), (2.5, 1, 6.6), 0.2)
    group(volume(23, 15, 6.4, m['stone']), (-1.5, 1.5, 12.8), -0.14)
    for k, (x, y, s) in enumerate(((-27, 9, 11), (27, 12, 12), (-33, -9, 8), (31, -9, 8), (-12, 29, 13), (13, 31, 13))):
        tree(x, y, s, m, 50 + k)
    for k in range(9):
        person(rng.uniform(-14, 19), rng.uniform(-12, -9), m, k, 0.2)
    for z, n, w in ((5.2, 6, 26), (11.6, 5, 22), (18, 5, 19)):
        for i in range(n):
            light('POINT', (-w / 2 + (i + 0.5) * w / n, -4.6, z), 330 if NIGHT else 40, 0.3)
    return (-31, -39, 3.6), (0, 0, 9), 28


def terraces(m):
    """Homes that step back, so every roof is someone's garden."""
    rng = random.Random(9)
    box(0, 0, -0.5, 300, 300, 0.5, m['ground'], bevel=0)
    box(0, -6, 0, 66, 44, 0.2, m['paving'])
    box(0, -21, 0.06, 60, 7, 0.2, m['grass'])
    for f in range(6):
        z = 0.2 + f * 3.5
        y = f * 2.7
        units = 9 - f
        w = units * 5.4
        shift = (f % 2) * 2.0 - 1
        box(shift, y + 7, z, w, 14, 0.36, m['white'])
        box(shift, y + 7.4, z + 3.2, w + 0.4, 14.2, 0.36, m['white'])
        for i in range(units + 1):
            box(shift - w / 2 + i * 5.4, y + 6.4, z + 0.3, 0.34, 12.6, 3.0, m['white'])
        for i in range(units):
            x = shift - w / 2 + 2.7 + i * 5.4
            box(x, y + 2.9, z + 0.35, 5.0, 0.05, 2.9, m['glass'], bevel=0)
            box(x + rng.choice((-1.2, 0, 1.2)), y + 2.8, z + 0.35, 0.08, 0.12, 2.9, m['dark'], bevel=0)
            if rng.random() < 0.72:
                box(x, y + 6.4, z + 0.4, 5.0, 0.08, 2.75, m['room'], bevel=0)
                light('POINT', (x, y + 4.6, z + 2.8), 55 if NIGHT else 6, 0.25)
            if rng.random() < 0.5:
                for s in range(9):
                    box(x - 2.3 + s * 0.26, y + 1.6, z + 0.35, 0.06, 0.16, 2.9, m['wood'], bevel=0)
            box(x, y + 0.35, z + 0.3, 5.0, 0.5, 0.62, m['stone'])
            leaves([(x - 2.1 + s * 0.7, y + 0.32, z + rng.uniform(0.95, 1.15), rng.uniform(0.28, 0.46)) for s in range(7)], 1100, 0.17, m['leaf'], rng)
    for k, (x, y, s) in enumerate(((-31, -10, 9), (32, -11, 10), (-23, -22, 7), (18, -23, 7), (-38, 14, 12), (39, 14, 12), (2, -24, 6))):
        tree(x, y, s, m, 70 + k)
    for k in range(10):
        person(rng.uniform(-20, 20), rng.uniform(-16, -5), m, k, 0.2)
    return (-35, -47, 6.5), (0.5, 3, 8.6), 29


PROJECTS = dict(house=house, tower=tower, school=school, library=library, terraces=terraces)


def render(name, when, width, samples):
    global NIGHT
    NIGHT = when == 'night'
    MATERIALS.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    place, target, lens = PROJECTS[name](mats())
    scene.render.engine = 'CYCLES'
    scene.cycles.device, scene.cycles.samples = 'CPU', samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces, scene.cycles.transmission_bounces, scene.cycles.transparent_max_bounces = 6, 6, 8
    scene.cycles.sample_clamp_indirect = 4
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.04
    scene.render.resolution_x, scene.render.resolution_y = width, round(width * 0.64)
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.view_settings.exposure = 0.2 if NIGHT else 0.1

    world = bpy.data.worlds.new('sky')
    scene.world = world
    world.use_nodes = True
    nodes, links = world.node_tree.nodes, world.node_tree.links
    where = nodes.new('ShaderNodeTexCoord')
    split = nodes.new('ShaderNodeSeparateXYZ')
    ramp = nodes.new('ShaderNodeValToRGB')
    links.new(where.outputs['Generated'], split.inputs[0])
    links.new(split.outputs['Z'], ramp.inputs[0])
    stops = ((0.0, '#e0a06c'), (0.1, '#b98a92'), (0.28, '#4e5f93'), (0.7, '#1a2850')) if NIGHT else ((0.0, '#e9ecec'), (0.14, '#c4dae6'), (0.45, '#7fb0d2'), (1.0, '#4a86b8'))
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[0].color = stops[0][0], rgb(stops[0][1])
    ramp.color_ramp.elements[1].position, ramp.color_ramp.elements[1].color = stops[-1][0], rgb(stops[-1][1])
    for at, colour in stops[1:-1]:
        ramp.color_ramp.elements.new(at).color = rgb(colour)
    links.new(ramp.outputs[0], nodes['Background'].inputs[0])
    nodes['Background'].inputs[1].default_value = 0.95 if NIGHT else 0.95
    if not NIGHT:
        light('SUN', (-40, -52, 48), 4.6, 0.012, (1, 0.93, 0.82))

    camera = bpy.data.cameras.new('c')
    camera.lens, camera.clip_end = lens, 1500
    # Keeps verticals upright, as architectural photographers do.
    flat = Vector((target[0], target[1], place[2])) - Vector(place)
    camera.shift_y = (target[2] - place[2]) / flat.length * lens / 36
    thing = bpy.data.objects.new('c', camera)
    thing.location = place
    thing.rotation_euler = flat.to_track_quat('-Z', 'Y').to_euler()
    scene.collection.objects.link(thing)
    scene.camera = thing
    os.makedirs(OUT, exist_ok=True)
    scene.render.filepath = f'{OUT}/{name}-{when}.png'
    began = time.time()
    bpy.ops.render.render(write_still=True)
    print('DONE', name, when, round(time.time() - began, 1), flush=True)


if __name__ == '__main__':
    if len(sys.argv) > 2:
        render(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 1500, int(sys.argv[4]) if len(sys.argv) > 4 else 72)
    else:
        for project in PROJECTS:
            for when in ('day', 'night'):
                render(project, when, 1500, 72)
