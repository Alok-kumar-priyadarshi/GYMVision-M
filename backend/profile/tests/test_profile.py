from datetime import date

import pytest

from app.schemas import age_on

PROFILE = {
    "date_of_birth": "1996-04-18",
    "sex": "female",
    "height_cm": 165,
    "weight_kg": 68.5,
    "goal": "lose_weight",
    "fitness_level": "beginner",
    "days_per_week": 3,
    "minutes_per_workout": 30,
    "avoid_areas": ["knee"],
    "health_confirmed": True,
}


def save(client, user, **changes):
    return client.put("/profile", json=PROFILE | changes, headers=user)


def test_save_and_read(client, user):
    assert client.get("/profile", headers=user).status_code == 404
    saved = save(client, user)
    assert saved.status_code == 200
    assert saved.json() == PROFILE | {
        "age": age_on(date.today(), date(1996, 4, 18)),
        "bmi": 25.2,
    }
    assert client.get("/profile", headers=user).json() == saved.json()


def test_saving_again_replaces_the_profile(client, user):
    save(client, user)
    save(client, user, goal="stay_fit", avoid_areas=["hip", "back", "hip"])
    profile = client.get("/profile", headers=user).json()
    assert profile["goal"] == "stay_fit"
    assert profile["avoid_areas"] == ["back", "hip"]


def test_users_see_only_their_own_profile(client, new_user):
    sam, kim = new_user(), new_user()
    save(client, sam)
    assert client.get("/profile", headers=kim).status_code == 404
    client.delete("/profile", headers=kim)
    assert client.get("/profile", headers=sam).status_code == 200


def test_delete_works_twice(client, user):
    save(client, user)
    assert client.delete("/profile", headers=user).status_code == 204
    assert client.delete("/profile", headers=user).status_code == 204
    assert client.get("/profile", headers=user).status_code == 404


def test_login_is_needed(client):
    assert client.get("/profile").status_code == 401


@pytest.mark.parametrize(
    "change",
    [
        {"date_of_birth": f"{date.today().year - 17}-01-01"},
        {"date_of_birth": "1900-01-01"},
        {"sex": "x"},
        {"height_cm": 99},
        {"weight_kg": 301},
        {"goal": "fly"},
        {"days_per_week": 7},
        {"minutes_per_workout": 20},
        {"avoid_areas": ["nose"]},
        {"health_confirmed": False},
    ],
)
def test_wrong_input_is_rejected(client, user, change):
    assert save(client, user, **change).status_code == 422


def test_losing_weight_is_refused_when_underweight(client, user):
    assert save(client, user, weight_kg=45).status_code == 400
    assert save(client, user, weight_kg=45, goal="gain_weight").status_code == 200


def test_age_changes_on_the_birthday():
    born = date(2000, 6, 15)
    assert age_on(date(2018, 6, 14), born) == 17
    assert age_on(date(2018, 6, 15), born) == 18
