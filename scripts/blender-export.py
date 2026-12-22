import bpy
import sys
import os

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []

if not argv:
    raise SystemExit(
        "Usage: blender -b product.blend --python scripts/blender-export.py -- public/models/product.glb"
    )

out = os.path.abspath(argv[0])
os.makedirs(os.path.dirname(out), exist_ok=True)

bpy.ops.object.select_all(action="SELECT")

bpy.ops.export_scene.gltf(
    filepath=out,
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_yup=True,
)

print(f"Exported: {out}")