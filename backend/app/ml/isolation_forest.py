from __future__ import annotations

import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler


RESULT_NORMAL = "Normal"
RESULT_ANOMALY = "Potencialmente anómala"

NOTICE = (
    "Isolation Forest señala comportamiento inusual respecto del lote analizado. "
    "El anomaly score no es una probabilidad de fraude ni un veredicto."
)


def _hour_decimal(value: str) -> float:
    parts = str(value).split(":")
    try:
        hours = int(parts[0])
        minutes = int(parts[1]) if len(parts) > 1 else 0
        return hours + minutes / 60.0
    except ValueError:
        return 12.0


def build_feature_matrix(df: pd.DataFrame) -> tuple[np.ndarray, list[str]]:
    work = df.copy()
    work["hour_decimal"] = work["time"].map(_hour_decimal)
    work["amount_log"] = np.log1p(work["amount"].clip(lower=0))

    numeric = work[["amount_log", "hour_decimal", "productQuantity"]].copy()
    dummies = pd.get_dummies(work[["paymentMethod", "category"]], drop_first=False)
    features = pd.concat([numeric, dummies], axis=1).astype(float)
    feature_names = features.columns.tolist()

    scaler = StandardScaler()
    scaled = scaler.fit_transform(features)
    return scaled, feature_names


def _scale_anomaly_scores(raw: np.ndarray) -> np.ndarray:
    minimum = float(raw.min())
    maximum = float(raw.max())
    if maximum - minimum < 1e-12:
        return np.zeros_like(raw, dtype=float)
    return (raw - minimum) / (maximum - minimum)


def detect_anomalies(df: pd.DataFrame, contamination: float = 0.05) -> tuple[pd.DataFrame, list[str]]:
    if len(df) < 8:
        raise ValueError("Se necesitan al menos 8 transacciones para entrenar Isolation Forest.")

    contamination = min(max(float(contamination), 0.01), 0.25)
    x, feature_names = build_feature_matrix(df)

    model = IsolationForest(
        n_estimators=200,
        contamination=contamination,
        random_state=42,
        n_jobs=-1,
    )
    labels = model.fit_predict(x)
    # score_samples: valores más bajos = más atípicos. Se invierte para la interfaz (0 a 1).
    inverted = -model.score_samples(x)
    scores = _scale_anomaly_scores(inverted)

    result = df.copy()
    result["anomalyScore"] = np.round(scores, 4)
    result["result"] = np.where(labels == -1, RESULT_ANOMALY, RESULT_NORMAL)
    result["reviewStatus"] = np.where(labels == -1, "Pendiente", "Revisada")
    return result, feature_names
