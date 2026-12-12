"""Re-export the selected project's game collection with Blender in background mode."""
from pathlib import Path
import bpy

ROOT = Path(__file__).resolve().parents[2]
FILES = {'Dover': 'models/dover.glb', 'Boulogne': 'models/boulogne.glb','Flotilla': 'models/flotilla.glb',
         'Channel1938': 'models/channel1938.glb',
         'Osa': 'aircraft/osa.glb', 'Brodyaga': 'models/brodyaga.glb',
         'Bellevue': 'models/bellevue.glb', 'Northlight': 'models/northlight.glb',
         'Crew': 'character/crew.glb', 'Navigator': 'character/navigator.glb'}


def export():
    scene = bpy.context.scene
    dest = ROOT / 'assets' / FILES[scene.name]
    dest.parent.mkdir(exist_ok=True)
    bpy.ops.object.select_all(action='DESELECT')
    parts = scene.collection.children['Game'].all_objects
    for part in parts:
        part.select_set(True)
    animated = scene.name == 'Navigator'
    result = bpy.ops.export_scene.gltf(
        filepath=str(dest), export_format='GLB', use_selection=True,
        export_yup=True, export_apply=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False,
        export_animations=animated, export_animation_mode="ACTIONS",
        export_frame_range=False, export_force_sampling=True, export_cameras=False, export_lights=False)
    assert 'FINISHED' in result
    print(dest, len(parts), dest.stat().st_size)


if __name__ == '__main__':
    export()
