"""
core/dispatcher.py
-------------------
Faz 2 - SQLi doğrulama modülü.
Injection targets listesindeki GET query parametrelerine ve
login formlarına SQLi testleri uygular.
"""

import httpx

SQLI_ERROR_PAYLOADS = ["'", "''", "\\'"]
SQLI_BOOLEAN_TRUE = "' AND '1'='1"
SQLI_BOOLEAN_FALSE = "' AND '1'='2"

AUTH_BYPASS_PAYLOADS = ["admin' -- ", "admin'--", "' OR '1'='1' -- "]


async def test_sqli_get_target(client: httpx.AsyncClient, target: dict, headers: dict = None) -> dict:
    url = target["url"]
    param = target["param_name"]
    baseline_value = target.get("original_value", "test")

    result = {
        "target": target,
        "vulnerable": False,
        "detection_method": None,
        "evidence": None,
    }

    try:
        baseline_resp = await client.get(url, params={param: baseline_value}, headers=headers, timeout=10.0)
        baseline_status = baseline_resp.status_code
        baseline_len = len(baseline_resp.text)

        for payload in SQLI_ERROR_PAYLOADS:
            err_resp = await client.get(url, params={param: payload}, headers=headers, timeout=10.0)
            if err_resp.status_code == 500 and baseline_status != 500:
                result["vulnerable"] = True
                result["detection_method"] = "error_based"
                result["evidence"] = f"Payload '{payload}' -> HTTP {err_resp.status_code} (baseline: {baseline_status})"
                return result

        true_resp = await client.get(url, params={param: baseline_value + SQLI_BOOLEAN_TRUE}, headers=headers, timeout=10.0)
        false_resp = await client.get(url, params={param: baseline_value + SQLI_BOOLEAN_FALSE}, headers=headers, timeout=10.0)

        true_len = len(true_resp.text)
        false_len = len(false_resp.text)

        if true_resp.status_code == 200 and false_resp.status_code == 200:
            if abs(true_len - baseline_len) < 20 and abs(true_len - false_len) > 20:
                result["vulnerable"] = True
                result["detection_method"] = "boolean_based"
                result["evidence"] = f"TRUE payload length={true_len} (baseline={baseline_len}), FALSE payload length={false_len}"
                return result

    except Exception as e:
        result["error"] = str(e)

    return result


def _is_login_success(resp: httpx.Response) -> bool:
    if resp.status_code != 200:
        return False
    try:
        data = resp.json()
        return bool(data.get("success")) or bool(data.get("token"))
    except Exception:
        return False


async def test_sqli_login_form(client: httpx.AsyncClient, backend_url: str,
                                username_field: str, password_field: str) -> dict:
    result = {
        "target": {"url": backend_url, "param_name": username_field, "method": "FORM"},
        "vulnerable": False,
        "detection_method": None,
        "evidence": None,
    }

    baseline_body = {username_field: "nonexistent_user_xyz", password_field: "wrong_pass_xyz"}
    try:
        baseline_resp = await client.post(backend_url, json=baseline_body, timeout=10.0)
        baseline_success = _is_login_success(baseline_resp)

        for payload in AUTH_BYPASS_PAYLOADS:
            body = dict(baseline_body)
            body[username_field] = payload
            resp = await client.post(backend_url, json=body, timeout=10.0)
            if _is_login_success(resp) and not baseline_success:
                result["vulnerable"] = True
                result["detection_method"] = "auth_bypass"
                result["evidence"] = (
                    f"'{payload}' kullanıcı adı alanına yazıldığında, yanlış şifreyle bile "
                    f"giriş başarılı oldu (normalde başarısız olması gerekirdi)."
                )
                return result
    except Exception as e:
        result["error"] = str(e)

    return result


def _group_login_targets(injection_targets: list) -> dict:
    groups = {}
    for t in injection_targets:
        if t.get("param_source") == "login_form" and t.get("backend_url"):
            key = t["backend_url"]
            groups.setdefault(key, []).append(t)
    return groups


async def run_sqli_tests(injection_targets: list, auth_token: str = None) -> list:
    """
    GET query kaynaklı hedeflere ve login formlarına SQLi testi uygular.
    auth_token verilirse, GET isteklerine Authorization: Bearer <token> header'ı eklenir
    (auth_config'e göre login gerektiren endpoint'lerin de test edilebilmesi için).
    """
    get_targets = [t for t in injection_targets if t.get("method") == "GET" and t.get("param_source") == "query"]

    headers = {}
    if auth_token:
        headers["Authorization"] = f"Bearer {auth_token}"

    results = []
    async with httpx.AsyncClient(follow_redirects=True) as client:
        for target in get_targets:
            res = await test_sqli_get_target(client, target, headers=headers)
            results.append(res)

        login_groups = _group_login_targets(injection_targets)
        for backend_url, fields in login_groups.items():
            username_field = next((f["param_name"] for f in fields if f["field_type"] == "text"), None)
            password_field = next((f["param_name"] for f in fields if f["field_type"] == "password"), None)
            if username_field and password_field:
                res = await test_sqli_login_form(client, backend_url, username_field, password_field)
                results.append(res)

    return results