import argparse
import glob
import os
import shutil

import numpy as np

"""
Reetiqueta secuencias NPZ moviéndolas de sequences/<src> a sequences/<dst> y cambiando la etiqueta interna.

Uso:
  python herramientas/relabel_sequences.py --src none --dst Z --limit 20 --dry-run
  python herramientas/relabel_sequences.py --src none --dst Z --pattern '*20250919*.npz'

Notas:
- Actualiza la clave 'label' dentro del NPZ y mueve el archivo físicamente.
- Usa --dry-run para ver qué haría sin aplicar cambios.
- También puedes filtrar con --pattern o limitar cantidad con --limit.
"""

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--src', required=True, help='Carpeta origen (clase actual)')
    parser.add_argument('--dst', required=True, help='Carpeta destino (nueva clase)')
    parser.add_argument('--sequences-dir', default='sequences', help='Directorio raíz de secuencias')
    parser.add_argument('--pattern', default='*.npz', help='Patrón glob para seleccionar archivos')
    parser.add_argument('--limit', type=int, default=None, help='Máximo de archivos a procesar')
    parser.add_argument('--dry-run', action='store_true', help='Solo mostrar acciones, no aplicar cambios')
    args = parser.parse_args()

    src_dir = os.path.join(args.sequences_dir, args.src)
    dst_dir = os.path.join(args.sequences_dir, args.dst)

    if not os.path.isdir(src_dir):
        print(f"No existe carpeta origen: {src_dir}")
        return
    os.makedirs(dst_dir, exist_ok=True)

    files = sorted(glob.glob(os.path.join(src_dir, args.pattern)))
    if args.limit is not None:
        files = files[:args.limit]

    if not files:
        print('No hay archivos para procesar.')
        return

    moved = 0
    for path in files:
        try:
            # Asegurar cierre del archivo antes de eliminar (Windows)
            with np.load(path) as data:
                X = data['X']
            new_label = args.dst
            base = os.path.basename(path)
            dst_path = os.path.join(dst_dir, base)
            if args.dry_run:
                print(f"DRY-RUN mover {path} -> {dst_path}  (label={new_label})")
                continue
            np.savez_compressed(dst_path, X=X, label=new_label)
            os.remove(path)
            moved += 1
        except Exception as e:
            print(f"Error con {path}: {e}")

    print(f"Archivos movidos: {moved}")


if __name__ == '__main__':
    main()
