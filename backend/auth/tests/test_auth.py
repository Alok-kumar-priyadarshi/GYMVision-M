from datetime import UTC, datetime, timedelta
from types import SimpleNamespace

import httpx2
import jwt
import pytest

from app.config import settings

SAM = {"email": "Sam@Example.com", "password": "my-long-password"}


@pytest.fixture
def token(client):
    return client.post("/auth/register", json=SAM).json()["access_token"]


def headers(token):
    return {"Authorization": f"Bearer {token}"}


def login(client, password=SAM["password"]):
    body = {"email": "sam@example.com", "password": password}
    return client.post("/auth/login", json=body)


def test_register_then_login_then_me(client):
    created = client.post("/auth/register", json=SAM)
    assert created.status_code == 201
    assert created.json()["user"]["email"] == "sam@example.com"

    answer = login(client)
    assert answer.status_code == 200
    me = client.get("/auth/me", headers=headers(answer.json()["access_token"]))
    assert me.json() == created.json()["user"]


def test_an_email_can_be_used_once(client, token):
    assert client.post("/auth/register", json=SAM).status_code == 409


@pytest.mark.parametrize(
    "change",
    [{"email": "not-an-email"}, {"password": "short"}, {"password": "x" * 129}],
)
def test_wrong_input_is_rejected(client, change):
    assert client.post("/auth/register", json=SAM | change).status_code == 422


def test_unknown_email_and_wrong_password_look_the_same(client, token):
    wrong = login(client, "wrong")
    unknown = client.post(
        "/auth/login", json={"email": "a@example.com", "password": "x"}
    )
    assert wrong.status_code == unknown.status_code == 401
    assert wrong.json() == unknown.json()


def test_five_wrong_passwords_lock_the_account(client, token):
    assert [login(client, "wrong").status_code for _ in range(5)] == [401] * 5
    assert login(client).status_code == 429


def test_a_correct_login_resets_the_counter(client, token):
    for _ in range(4):
        login(client, "wrong")
    assert login(client).status_code == 200
    assert login(client, "wrong").status_code == 401
    assert login(client).status_code == 200


def test_bad_tokens_are_rejected(client):
    later = datetime.now(UTC) + timedelta(hours=1)
    earlier = datetime.now(UTC) - timedelta(seconds=1)
    sub = "0d6c1f5e-6f0e-4f53-8b7e-2a1b9b0c7a10"
    bad = [
        "nonsense",
        jwt.encode({"sub": sub, "exp": later}, "another-secret" * 4, "HS256"),
        jwt.encode({"sub": sub, "exp": earlier}, settings.jwt_secret, "HS256"),
        jwt.encode({"sub": sub}, settings.jwt_secret, "HS256"),
        jwt.encode({"sub": "x", "exp": later}, settings.jwt_secret, "HS256"),
        jwt.encode({"sub": sub, "exp": later}, None, "none"),
    ]
    assert client.get("/auth/me").status_code == 401
    for token in bad:
        assert client.get("/auth/me", headers=headers(token)).status_code == 401


@pytest.fixture
def other_services(monkeypatch):
    """Records the delete calls. Services in `broken` answer with an error."""

    fake = SimpleNamespace(calls=[], broken=set())

    def delete(url, headers, timeout):
        fake.calls.append(url.rsplit("/", 1)[1])
        status = 503 if fake.calls[-1] in fake.broken else 204
        return httpx2.Response(status, request=httpx2.Request("DELETE", url))

    monkeypatch.setattr("app.service.httpx2.delete", delete)
    return fake


def delete_account(client, token, password=SAM["password"]):
    return client.post(
        "/auth/delete-account", json={"password": password}, headers=headers(token)
    )


def test_delete_account_deletes_the_data_everywhere(client, token, other_services):
    assert delete_account(client, token).status_code == 204
    assert other_services.calls == ["feedback", "workout-data", "profile"]
    assert login(client).status_code == 401
    assert client.get("/auth/me", headers=headers(token)).status_code == 401


def test_delete_account_needs_the_password(client, token, other_services):
    assert delete_account(client, token, "wrong").status_code == 403
    assert other_services.calls == []


@pytest.mark.parametrize("broken", ["feedback", "workout-data", "profile"])
def test_if_a_service_fails_the_user_can_try_again(
    client, token, other_services, broken
):
    other_services.broken = {broken}
    assert delete_account(client, token).status_code == 503
    assert login(client).status_code == 200

    other_services.broken = set()
    assert delete_account(client, token).status_code == 204
