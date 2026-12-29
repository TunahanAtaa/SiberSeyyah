"""
core/findings.py
----------------
Bulguların ortak son işlemi: severity ataması ve canlı "finding" mesajı.
"""

import json

# detection_method -> severity. CVSS/sayısal skor bilinçli olarak üretilmez.
SEVERITY_BY_METHOD = {
    "auth_bypass": "critical",
    "union_based": "critical",
    "dom_execution_stored": "critical",
    "error_based": "high",
    "boolean_based": "high",
    "dom_execution_reflected": "medium",
    "dom_execution": "medium",
}


def severity_for(detection_method) -> str:
    """Eşlemede olmayan yöntem "low" değil, açıkça "unclassified" sayılır."""
    return SEVERITY_BY_METHOD.get(detection_method, "unclassified")


def record_result(results: list, result: dict, category: str) -> list:
    """
    Kesinleşmiş test sonucuna severity yazıp toplu listeye ekler ve hemen
    gönderilecek mesajları döner: zafiyetse tek bir "finding", değilse boş liste.
    Canlı ve toplu mesaj aynı nesneden üretildiği için içerikleri aynıdır.
    Zafiyet bulunmayan sonuçta severity, detection_method gibi None'dır.
    """
    result["severity"] = (
        severity_for(result.get("detection_method")) if result.get("vulnerable") else None
    )
    results.append(result)
    if not result.get("vulnerable"):
        return []
    return [json.dumps({"type": "finding", "category": category, "data": result}, ensure_ascii=False)]
