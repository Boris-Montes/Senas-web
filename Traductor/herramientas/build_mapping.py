import os
import pickle

DATA_DIR = 'data'

# Recorre subcarpetas de data/ y asigna índices ordenados alfabéticamente por nombre
labels = [d for d in os.listdir(DATA_DIR) if os.path.isdir(os.path.join(DATA_DIR, d))]
labels = sorted(labels, key=lambda x: (len(x), x))  # '10' después de '9'

class_to_idx = {label: idx for idx, label in enumerate(labels)}
idx_to_class = {idx: label for label, idx in class_to_idx.items()}

with open('classes_mapping.pickle', 'wb') as f:
    pickle.dump({'class_to_idx': class_to_idx, 'idx_to_class': idx_to_class}, f)

print('✔ Mapeo generado:')
for label, idx in class_to_idx.items():
    print(f'  {label} -> {idx}')
