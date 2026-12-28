from itertools import combinations, product

import pytest
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Exercise
from app.plan_rules import ExerciseInfo, PlanNotPossible, ProfileInfo, create_plan

AREAS = ["neck", "shoulder", "elbow", "wrist", "back", "hip", "knee", "ankle"]


@pytest.fixture(scope="module")
def exercises(tables):
    with Session(engine) as db:
        return [
            ExerciseInfo(
                e.id,
                e.category,
                e.difficulty,
                e.tracking,
                e.high_impact,
                frozenset(e.loaded_areas),
            )
            for e in db.scalars(select(Exercise))
        ]


def profile(**changes):
    values = {
        "goal": "lose_weight",
        "fitness_level": "beginner",
        "days_per_week": 3,
        "minutes_per_workout": 30,
        "avoid_areas": frozenset({"knee"}),
        "age": 30,
        "bmi": 25.2,
    }
    return ProfileInfo(**(values | changes))


def test_there_are_30_exercises_and_4_holds(exercises):
    assert len(exercises) == 30
    holds = {e.id for e in exercises if e.tracking == "hold"}
    assert holds == {"plank", "side_plank", "wall_sit", "superman_hold"}


def test_the_example_from_the_documentation(exercises):
    first_day = create_plan(profile(), exercises)[0]
    assert [i.exercise_id for i in first_day] == [
        "standing_knee_to_elbow",
        "calf_raise",
        "crunch",
        "arm_circles",
        "glute_bridge",
        "dead_bug",
        "side_leg_raise",
    ]
    assert {(i.sets, i.target, i.rest_seconds) for i in first_day} == {(3, 12, 30)}


def test_every_profile_gets_a_valid_plan(exercises):
    by_id = {e.id: e for e in exercises}
    levels = {"beginner": 1, "intermediate": 2, "advanced": 3}
    goals = ["lose_weight", "gain_weight", "stay_fit"]
    avoided = [frozenset(c) for n in range(9) for c in combinations(AREAS, n)]
    for goal, level, minutes, age, areas in product(
        goals, levels, [15, 30, 45], [30, 65], avoided
    ):
        person = profile(
            goal=goal,
            fitness_level=level,
            minutes_per_workout=minutes,
            age=age,
            avoid_areas=areas,
        )
        try:
            days = create_plan(person, exercises)
        except PlanNotPossible:
            assert len(areas) >= 4
            continue
        assert len(days) == 3
        for day in days:
            chosen = [by_id[i.exercise_id] for i in day]
            assert 3 <= len(chosen) == len(set(chosen)) <= 10
            for exercise in chosen:
                assert exercise.difficulty <= levels[level]
                assert not exercise.loaded_areas & areas
                assert not (exercise.high_impact and age == 65)


def test_a_high_bmi_also_removes_high_impact(exercises):
    person = profile(
        fitness_level="advanced",
        minutes_per_workout=45,
        bmi=35,
        avoid_areas=frozenset(),
    )
    used = {i.exercise_id for day in create_plan(person, exercises) for i in day}
    assert not used & {e.id for e in exercises if e.high_impact}


def test_holds_get_seconds(exercises):
    person = profile(fitness_level="advanced", minutes_per_workout=45, days_per_week=6)
    days = create_plan(person, exercises)
    targets = {i.exercise_id: i.target for day in days for i in day}
    assert targets["plank"] == 45
    assert targets["crunch"] == 20
