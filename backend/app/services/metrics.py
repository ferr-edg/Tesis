from __future__ import annotations

from collections import Counter
from statistics import mean, median

from app.models.schemas import TransactionOut


def _scores(rows: list[TransactionOut], anomalous: bool | None = None) -> list[float]:
    selected = rows
    if anomalous is True:
        selected = [row for row in rows if row.result != "Normal"]
    elif anomalous is False:
        selected = [row for row in rows if row.result == "Normal"]
    return [float(row.anomalyScore) for row in selected]


def _summarize_scores(values: list[float]) -> dict:
    if not values:
        return {"count": 0, "min": 0, "max": 0, "mean": 0, "median": 0}
    return {
        "count": len(values),
        "min": round(min(values), 4),
        "max": round(max(values), 4),
        "mean": round(mean(values), 4),
        "median": round(median(values), 4),
    }


def build_metrics(rows: list[TransactionOut], file_name: str, contamination: float, persisted: bool) -> dict:
    pending = sum(1 for row in rows if row.reviewStatus == "Pendiente" and row.result != "Normal")
    reviewed = sum(1 for row in rows if row.reviewStatus == "Revisada" and row.result != "Normal")
    anomalous = [row for row in rows if row.result != "Normal"]

    by_method = Counter(row.paymentMethod for row in anomalous)
    by_category = Counter(row.category for row in anomalous)

    bins = [0, 0.2, 0.4, 0.6, 0.8, 1.01]
    labels = ["0.00-0.20", "0.20-0.40", "0.40-0.60", "0.60-0.80", "0.80-1.00"]
    histogram = [0] * 5
    for score in _scores(rows):
        for i in range(5):
            if bins[i] <= score < bins[i + 1]:
                histogram[i] += 1
                break

    return {
        "fileName": file_name,
        "contamination": contamination,
        "persisted": persisted,
        "total": len(rows),
        "normal": len(rows) - len(anomalous),
        "anomalous": len(anomalous),
        "pendingReview": pending,
        "reviewedAnomalies": reviewed,
        "scoresAll": _summarize_scores(_scores(rows)),
        "scoresAnomalous": _summarize_scores(_scores(rows, True)),
        "scoresNormal": _summarize_scores(_scores(rows, False)),
        "anomalousByPaymentMethod": dict(by_method),
        "anomalousByCategory": dict(by_category),
        "scoreHistogram": {"labels": labels, "values": histogram},
        "notice": (
            "Métricas descriptivas del lote analizado. No miden fraude ni exactitud legal. "
            "Isolation Forest no usa etiquetas de fraude para entrenar."
        ),
    }
