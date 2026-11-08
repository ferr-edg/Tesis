from __future__ import annotations

from io import BytesIO

import pandas as pd

COLUMN_ALIASES = {
    "id": ["id", "id_transaccion", "transaction_id", "codigo"],
    "date": ["date", "fecha"],
    "time": ["time", "hora"],
    "amount": ["amount", "monto", "importe"],
    "paymentMethod": ["payment_method", "metodo_pago", "metodo", "medio_pago"],
    "category": ["category", "categoria", "producto", "rubro"],
    "productQuantity": ["product_quantity", "cantidad_productos", "cantidad", "items"],
    "cashRegister": ["cash_register", "caja", "terminal"],
}

PAYMENT_NORMALIZE = {
    "efectivo": "Efectivo",
    "tarjeta": "Tarjeta",
    "tarjeta_debito": "Tarjeta",
    "tarjeta_credito": "Tarjeta",
    "yape": "Yape",
    "plin": "Plin",
    "yape_plin": "Yape",
}


def _normalize_name(name: str) -> str:
    return (
        str(name)
        .strip()
        .lower()
        .replace(" ", "_")
        .replace("-", "_")
    )


def _map_columns(df: pd.DataFrame) -> pd.DataFrame:
    normalized = {_normalize_name(col): col for col in df.columns}
    mapped = pd.DataFrame(index=df.index)

    for target, aliases in COLUMN_ALIASES.items():
        source = next((normalized[alias] for alias in aliases if alias in normalized), None)
        if source is None:
            mapped[target] = None
        else:
            mapped[target] = df[source]

    return mapped


def _normalize_payment(value: object) -> str:
    if value is None or (isinstance(value, float) and pd.isna(value)):
        return "Efectivo"
    key = _normalize_name(value)
    return PAYMENT_NORMALIZE.get(key, str(value).strip() or "Efectivo")


def load_transactions_csv(content: bytes) -> pd.DataFrame:
    try:
        df = pd.read_csv(BytesIO(content), encoding="utf-8-sig")
    except Exception as exc:
        raise ValueError("No se pudo leer el CSV. Verifica que el archivo esté separado por comas.") from exc

    if df.empty:
        raise ValueError("El archivo CSV no contiene registros.")

    mapped = _map_columns(df)

    if mapped["amount"].isna().all():
        raise ValueError("El CSV debe incluir una columna de monto (monto o amount).")

    mapped["id"] = mapped["id"].fillna("").astype(str)
    mapped.loc[mapped["id"].isin(["", "nan", "None"]), "id"] = [
        f"T{str(i).zfill(4)}" for i in range(1, len(mapped) + 1)
    ]

    dates = pd.to_datetime(mapped["date"], errors="coerce", dayfirst=True)
    mapped["date"] = dates.dt.strftime("%Y-%m-%d")
    mapped["date"] = mapped["date"].where(dates.notna(), "2026-09-14")

    times = mapped["time"].fillna("12:00").astype(str)
    mapped["time"] = times.str.slice(0, 8)
    mapped.loc[mapped["time"].isin(["", "nan"]), "time"] = "12:00"

    mapped["amount"] = pd.to_numeric(mapped["amount"], errors="coerce")
    if mapped["amount"].isna().any():
        raise ValueError("Hay montos que no se pudieron interpretar como números.")

    mapped["paymentMethod"] = mapped["paymentMethod"].map(_normalize_payment)
    mapped["category"] = mapped["category"].fillna("General").astype(str).replace({"nan": "General"})
    mapped["productQuantity"] = (
        pd.to_numeric(mapped["productQuantity"], errors="coerce").fillna(1).clip(lower=1).astype(int)
    )
    mapped["cashRegister"] = mapped["cashRegister"].fillna("Caja 1").astype(str).replace({"nan": "Caja 1"})

    return mapped.reset_index(drop=True)
