from concurrent.futures import ThreadPoolExecutor
from uuid import uuid4

import httpx2
import pytest

PROFILE = {
    "goal": "lose_weight",
    "fitness_level": "beginner",
    "days_per_week": 3,
    "minutes_per_workout": 30,
    "avoid_areas": ["knee"],
    "age": 30,
    "bmi": 25.2,
}


@pytest.fixture(autouse=True)
def profile_service(monkeypatch):
    class Fake:
        status = 200
        profile = PROFILE

    fake = Fake()

    def get(url, headers, timeout):
        if fake.status == 0:
            raise httpx2.ConnectError("down")
        return httpx2.Response(
            fake.status, json=fake.profile, request=httpx2.Request("GET", url)
        )

    monkeypatch.setattr("app.service.httpx2.get", get)
    return fake


def create_plan(client, user):
    answer = client.post("/plans", headers=user)
    assert answer.status_code == 201
    return answer.json()


def one_set(**changes):
    values = {
        "exercise_id": "standing_knee_to_elbow",
        "set_number": 1,
        "target": 12,
        "completed": 12,
        "half_reps": 2,
        "form_score": 86,
        "corrections": ["knee_higher"],
    }
    return values | changes


def session_for(plan, **changes):
    values = {
        "id": str(uuid4()),
        "plan_id": plan["id"],
        "day": 1,
        "started_at": "2027-01-16T06:00:00Z",
        "ended_at": "2027-01-16T06:27:10Z",
        "sets": [
            one_set(),
            one_set(
                exercise_id="calf_raise",
                half_reps=0,
                form_score=75,
                corrections=["straight_knees"],
            ),
        ],
    }
    return values | changes


def save(client, user, session):
    return client.post("/sessions", json=session, headers=user)


def test_list_exercises(client, user):
    exercises = client.get("/exercises", headers=user).json()
    assert len(exercises) == 30
    assert {
        "id": "calf_raise",
        "name": "Calf Raise",
        "category": "legs",
        "difficulty": 1,
        "tracking": "reps",
        "high_impact": False,
        "loaded_areas": ["ankle"],
    } in exercises


def test_create_and_read_a_plan(client, user):
    assert client.get("/plans/current", headers=user).status_code == 404
    plan = create_plan(client, user)
    assert plan["next_day"] == 1
    assert [d["day"] for d in plan["days"]] == [1, 2, 3]
    assert client.get("/plans/current", headers=user).json() == plan


def test_the_newest_plan_is_the_current_one(client, user):
    create_plan(client, user)
    newer = create_plan(client, user)
    assert client.get("/plans/current", headers=user).json()["id"] == newer["id"]


@pytest.mark.parametrize(
    ("profile_status", "expected"), [(404, 404), (500, 503), (0, 503)]
)
def test_problems_with_the_profile(
    client, user, profile_service, profile_status, expected
):
    profile_service.status = profile_status
    assert client.post("/plans", headers=user).status_code == expected


def test_too_many_areas_to_avoid(client, user, profile_service):
    areas = ["neck", "shoulder", "elbow", "wrist", "back", "hip", "knee", "ankle"]
    profile_service.profile = PROFILE | {"avoid_areas": areas}
    assert client.post("/plans", headers=user).status_code == 400


def test_save_a_session(client, user):
    session = session_for(create_plan(client, user))
    saved = save(client, user, session)
    assert saved.status_code == 201
    body = saved.json()
    assert body["form_score"] == 81
    assert sorted(body["sets"], key=str) == sorted(session["sets"], key=str)
    assert client.get(f"/sessions/{session['id']}", headers=user).json() == body


def test_saving_twice_saves_once(client, user):
    session = session_for(create_plan(client, user))
    first, second = save(client, user, session), save(client, user, session)
    assert (first.status_code, second.status_code) == (201, 200)
    assert first.json() == second.json()
    assert len(client.get("/sessions", headers=user).json()) == 1


def test_saving_at_the_same_moment_saves_once(client, user):
    session = session_for(create_plan(client, user))
    with ThreadPoolExecutor(8) as pool:
        answers = list(pool.map(lambda _: save(client, user, session), range(8)))
    assert sorted(a.status_code for a in answers) == [200] * 7 + [201]
    assert len(client.get("/sessions", headers=user).json()) == 1


def test_the_next_day_follows_the_last_session(client, user):
    plan = create_plan(client, user)
    for day, expected in [(1, 2), (2, 3), (3, 1)]:
        exercise = plan["days"][day - 1]["items"][0]["exercise_id"]
        session = session_for(
            plan,
            day=day,
            ended_at=f"2027-01-1{6 + day}T07:00:00Z",
            sets=[one_set(exercise_id=exercise)],
        )
        assert save(client, user, session).status_code == 201
        current = client.get("/plans/current", headers=user).json()
        assert current["next_day"] == expected


def test_a_single_exercise_needs_no_plan(client, user):
    session = session_for({"id": None}, day=None, sets=[one_set(exercise_id="burpee")])
    saved = save(client, user, session)
    assert saved.status_code == 201
    assert saved.json()["plan_id"] is None
    assert client.get(f"/sessions/{session['id']}", headers=user).json() == saved.json()
    assert len(client.get("/sessions", headers=user).json()) == 1

    client.delete("/workout-data", headers=user)
    assert client.get("/sessions", headers=user).json() == []


def test_a_single_exercise_does_not_change_the_plan(client, user):
    create_plan(client, user)
    save(client, user, session_for({"id": None}, day=None))
    assert client.get("/plans/current", headers=user).json()["next_day"] == 1


def test_an_unknown_single_exercise_is_rejected(client, user):
    sets = [one_set(exercise_id="unknown")]
    session = session_for({"id": None}, day=None, sets=sets)
    assert save(client, user, session).status_code == 422


def test_history_is_sorted_and_has_pages(client, user):
    plan = create_plan(client, user)
    for day in (17, 19, 18):
        save(client, user, session_for(plan, ended_at=f"2027-01-{day}T07:00:00Z"))
    dates = [s["ended_at"][8:10] for s in client.get("/sessions", headers=user).json()]
    assert dates == ["19", "18", "17"]
    page = client.get("/sessions?limit=1&offset=1", headers=user).json()
    assert [s["ended_at"][8:10] for s in page] == ["18"]
    assert client.get("/sessions?limit=51", headers=user).status_code == 422


def test_users_cannot_touch_the_data_of_others(client, new_user):
    sam, kim = new_user(), new_user()
    plan = create_plan(client, sam)
    session = session_for(plan)
    save(client, sam, session)

    assert client.get("/plans/current", headers=kim).status_code == 404
    assert client.get("/sessions", headers=kim).json() == []
    assert client.get(f"/sessions/{session['id']}", headers=kim).status_code == 404
    assert save(client, kim, session).status_code == 409
    assert save(client, kim, session_for(plan)).status_code == 404

    client.delete("/workout-data", headers=kim)
    assert client.get(f"/sessions/{session['id']}", headers=sam).status_code == 200


def test_delete_removes_everything_and_works_twice(client, user):
    session = session_for(create_plan(client, user))
    save(client, user, session)
    for _ in range(2):
        assert client.delete("/workout-data", headers=user).status_code == 204
    assert client.get("/plans/current", headers=user).status_code == 404
    assert client.get("/sessions", headers=user).json() == []


@pytest.mark.parametrize(
    "change",
    [
        {"sets": []},
        {"sets": [one_set(), one_set()]},
        {"sets": [one_set(set_number=4)]},
        {"sets": [one_set(form_score=101)]},
        {"sets": [one_set(completed=-1)]},
        {"sets": [one_set(exercise_id="unknown")]},
        {"sets": [one_set(exercise_id="burpee")]},
        {"sets": [one_set(corrections=["<script>"])]},
        {"day": 7},
        {"day": None},
        {"plan_id": None},
        {"ended_at": "2027-01-16T05:00:00Z"},
        {"started_at": "2027-01-16T06:00:00"},
    ],
)
def test_wrong_sessions_are_rejected(client, user, change):
    session = session_for(create_plan(client, user), **change)
    assert save(client, user, session).status_code == 422


def test_login_is_needed(client):
    assert client.get("/exercises").status_code == 401
    assert client.get("/sessions").status_code == 401
