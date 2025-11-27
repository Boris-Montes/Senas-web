import argparse
import glob
import os
import pickle
import sys
from typing import List, Tuple, Optional

import numpy as np
import tensorflow as tf
from tensorflow.keras import layers, models, callbacks

"""
Entrenamiento de modelo secuencial (LSTM) para gestos dinámicos usando secuencias de landmarks.
Carga `sequences/<label>/*.npz` con matrices (T, 42) bajo la clave 'X'.
Almacena `Model_seq.h5` y `sequences_mapping.pickle` con el mapeo idx<->clase.

Uso:
  python herramientas/c_model_seq.py --sequences-dir sequences --epochs 30 --batch 32
"""

def load_sequences(sequences_dir: str, target_T: Optional[int] = None) -> Tuple[np.ndarray, np.ndarray, dict]:
    X_list: List[np.ndarray] = []
    y_list: List[int] = []

    labels = sorted([d for d in os.listdir(sequences_dir) if os.path.isdir(os.path.join(sequences_dir, d))])
    if not labels:
        raise RuntimeError(f"No se encontraron clases en {sequences_dir}")

    class_to_idx = {label: i for i, label in enumerate(labels)}
    idx_to_class = {i: label for label, i in class_to_idx.items()}

    for label in labels:
        pattern = os.path.join(sequences_dir, label, '*.npz')
        for path in glob.glob(pattern):
            data = np.load(path)
            X = data['X']  # (T, 42)
            if X.ndim != 2 or X.shape[1] != 42:
                continue
            X_list.append(X)
            y_list.append(class_to_idx[label])

    if not X_list:
        raise RuntimeError("No se encontraron secuencias .npz validas")

    # Pad/truncate a una longitud fija T
    lengths = [x.shape[0] for x in X_list]
    if target_T is not None and target_T > 0:
        T = int(target_T)
    else:
        T = int(np.median(lengths))  # longitud objetivo (mediana)
    # acotar T a un rango razonable
    T = max(24, min(T, 128))

    def pad_or_truncate(arr: np.ndarray, T: int) -> np.ndarray:
        L = arr.shape[0]
        if L == T:
            return arr
        if L > T:
            return arr[:T]
        # pad repitiendo el ultimo frame
        pad = np.repeat(arr[-1:], T - L, axis=0)
        return np.concatenate([arr, pad], axis=0)

    X = np.stack([pad_or_truncate(x, T) for x in X_list], axis=0)  # (N, T, 42)
    y = np.array(y_list, dtype=np.int64)

    mapping = {'class_to_idx': class_to_idx, 'idx_to_class': idx_to_class, 'T': T}
    return X.astype(np.float32), y, mapping


def split_dataset(X, y, val_ratio=0.15, test_ratio=0.15, seed=42):
    rng = np.random.RandomState(seed)
    N = X.shape[0]
    idx = np.arange(N)
    rng.shuffle(idx)

    n_test = int(N * test_ratio)
    n_val = int(N * val_ratio)

    test_idx = idx[:n_test]
    val_idx = idx[n_test:n_test + n_val]
    train_idx = idx[n_test + n_val:]

    return (X[train_idx], y[train_idx]), (X[val_idx], y[val_idx]), (X[test_idx], y[test_idx])


def build_model(T: int, num_features=42, num_classes=2) -> tf.keras.Model:
    inputs = layers.Input(shape=(T, num_features))
    x = layers.Masking()(inputs)
    x = layers.Bidirectional(layers.LSTM(64, return_sequences=True))(x)
    x = layers.Dropout(0.3)(x)
    x = layers.LSTM(64)(x)
    x = layers.Dropout(0.3)(x)
    outputs = layers.Dense(num_classes, activation='softmax')(x)

    model = models.Model(inputs, outputs)
    model.compile(optimizer='adam', loss='sparse_categorical_crossentropy', metrics=['accuracy'])
    return model


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--sequences-dir', default='sequences', help='Directorio con secuencias por clase')
    parser.add_argument('--target-frames', type=int, default=None, help='Longitud objetivo T para pad/trunc (si no se especifica, usa mediana)')
    parser.add_argument('--epochs', type=int, default=30)
    parser.add_argument('--batch', type=int, default=32)
    parser.add_argument('--out', default='Model_seq.keras')
    args = parser.parse_args()

    # Cargar secuencias desde el directorio indicado, con T objetivo si se especifica
    X, y, mapping = load_sequences(args.sequences_dir, args.target_frames)

    (X_train, y_train), (X_val, y_val), (X_test, y_test) = split_dataset(X, y)

    # Determinar número de clases de forma robusta
    num_classes = int(np.max(y) + 1)
    if num_classes < 2:
        print("ERROR: Se detectó solo 1 clase en 'sequences/'. Debes capturar al menos dos clases, por ejemplo 'Z' y 'none'.")
        sys.exit(1)
    mapping['num_classes'] = num_classes

    with open('sequences_mapping.pickle', 'wb') as f:
        pickle.dump(mapping, f)

    print(f"Secuencias: train={len(X_train)}, val={len(X_val)}, test={len(X_test)} | T={mapping['T']} | clases={num_classes}")

    model = build_model(mapping['T'], num_features=X.shape[2], num_classes=num_classes)

    cbs = [
        callbacks.EarlyStopping(monitor='val_loss', patience=6, restore_best_weights=True),
        callbacks.ReduceLROnPlateau(monitor='val_loss', factor=0.5, patience=3)
    ]

    model.fit(X_train, y_train, validation_data=(X_val, y_val), epochs=args.epochs, batch_size=args.batch, callbacks=cbs)

    test_loss, test_acc = model.evaluate(X_test, y_test, verbose=0)
    print(f"Test acc: {test_acc:.4f}")

    model.save(args.out)
    print(f"Modelo guardado en {args.out}")


if __name__ == '__main__':
    main()
