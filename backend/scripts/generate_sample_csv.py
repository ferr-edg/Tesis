"""Genera un CSV sintético de minimarket para probar Isolation Forest."""

from __future__ import annotations

import csv
import random
from datetime import date, timedelta
from pathlib import Path

SEED = 42
N = 220
OUTPUT = Path(__file__).resolve().parents[1] / "data" / "transacciones_minimarket.csv"

CATEGORIES = ["Alimentos", "Bebidas", "Limpieza", "Abarrotes", "Golosinas", "Aseo personal", "Electrónica"]
METHODS = ["Efectivo", "Tarjeta", "Yape", "Plin"]
REGISTERS = ["Caja 1", "Caja 2", "Caja 3"]
START = date(2026, 9, 1)


def main() -> None:
    rng = random.Random(SEED)
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    rows: list[dict] = []

    for i in range(1, N + 1):
        category = rng.choice(CATEGORIES)
        typical = {
            "Alimentos": (12, 45),
            "Bebidas": (3, 18),
            "Limpieza": (8, 35),
            "Abarrotes": (10, 60),
            "Golosinas": (1, 12),
            "Aseo personal": (7, 40),
            "Electrónica": (40, 180),
        }[category]
        amount = round(rng.uniform(*typical), 2)
        hour = rng.randint(8, 20)
        minute = rng.randint(0, 59)
        quantity = rng.randint(1, 8)
        method = rng.choices(METHODS, weights=[40, 30, 20, 10], k=1)[0]
        day = START + timedelta(days=rng.randint(0, 13))

        if i % 22 == 0:
            amount = round(rng.uniform(400, 1400), 2)
            method = "Efectivo"
            quantity = rng.randint(1, 3)
        elif i % 31 == 0:
            hour = rng.choice([1, 2, 23])
            amount = round(rng.uniform(80, 250), 2)
        elif i % 37 == 0:
            quantity = rng.randint(20, 40)
            amount = round(rng.uniform(1, 4), 2)

        rows.append(
            {
                "id_transaccion": f"T{i:03d}",
                "fecha": day.isoformat(),
                "hora": f"{hour:02d}:{minute:02d}",
                "monto": amount,
                "metodo_pago": method,
                "categoria": category,
                "cantidad_productos": quantity,
                "caja": rng.choice(REGISTERS),
            }
        )

    rows.sort(key=lambda row: (row["fecha"], row["hora"], row["id_transaccion"]))
    with OUTPUT.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)
    print(f"CSV generado: {OUTPUT} ({len(rows)} filas)")


if __name__ == "__main__":
    main()
