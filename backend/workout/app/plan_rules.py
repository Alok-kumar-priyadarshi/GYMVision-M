"""Turns a profile into a plan. The rules are explained in docs/09.

There is no database and no network here, so the rules are easy to test.
"""

from collections import Counter
from dataclasses import dataclass

SETS = 3
SECONDS_PER_REP = 3
SECONDS_TO_GET_READY = 30
MIN_EXERCISES = 3
MAX_EXERCISES = 10
HIGH_IMPACT_MAX_AGE = 65
HIGH_IMPACT_MAX_BMI = 35

LEVELS = {"beginner": 1, "intermediate": 2, "advanced": 3}
REPS = {
    "lose_weight": {"beginner": 12, "intermediate": 16, "advanced": 20},
    "gain_weight": {"beginner": 8, "intermediate": 10, "advanced": 12},
    "stay_fit": {"beginner": 10, "intermediate": 12, "advanced": 16},
}
HOLD_SECONDS = {"beginner": 20, "intermediate": 30, "advanced": 45}
REST_SECONDS = {"lose_weight": 30, "gain_weight": 60, "stay_fit": 45}
CATEGORY_ORDER = {
    "lose_weight": ["cardio", "legs", "core", "upper_body"],
    "gain_weight": ["legs", "upper_body", "core", "cardio"],
    "stay_fit": ["legs", "cardio", "upper_body", "core"],
}


@dataclass(frozen=True)
class ExerciseInfo:
    id: str
    category: str
    difficulty: int
    tracking: str
    high_impact: bool
    loaded_areas: frozenset[str]


@dataclass(frozen=True)
class ProfileInfo:
    goal: str
    fitness_level: str
    days_per_week: int
    minutes_per_workout: int
    avoid_areas: frozenset[str]
    age: int
    bmi: float


@dataclass(frozen=True)
class PlannedExercise:
    exercise_id: str
    sets: int
    target: int
    rest_seconds: int


class PlanNotPossible(Exception):
    pass


def create_plan(
    profile: ProfileInfo, exercises: list[ExerciseInfo]
) -> list[list[PlannedExercise]]:
    """Returns one list of exercises for each day."""
    allowed = [e for e in exercises if _is_allowed(e, profile)]
    if len(allowed) < MIN_EXERCISES:
        raise PlanNotPossible

    count = min(_exercises_per_day(profile), len(allowed))
    times_used: Counter[str] = Counter()
    days = []
    for _ in range(profile.days_per_week):
        chosen = _choose_day(allowed, count, CATEGORY_ORDER[profile.goal], times_used)
        times_used.update(e.id for e in chosen)
        days.append([_with_target(e, profile) for e in chosen])
    return days


def _is_allowed(exercise: ExerciseInfo, profile: ProfileInfo) -> bool:
    if exercise.difficulty > LEVELS[profile.fitness_level]:
        return False
    if exercise.loaded_areas & profile.avoid_areas:
        return False
    needs_low_impact = (
        profile.age >= HIGH_IMPACT_MAX_AGE or profile.bmi >= HIGH_IMPACT_MAX_BMI
    )
    return not (exercise.high_impact and needs_low_impact)


def _exercises_per_day(profile: ProfileInfo) -> int:
    work = REPS[profile.goal][profile.fitness_level] * SECONDS_PER_REP
    seconds = SETS * (work + REST_SECONDS[profile.goal]) + SECONDS_TO_GET_READY
    fits = profile.minutes_per_workout * 60 // seconds
    return max(MIN_EXERCISES, min(MAX_EXERCISES, fits))


def _choose_day(
    allowed: list[ExerciseInfo],
    count: int,
    categories: list[str],
    times_used: Counter[str],
) -> list[ExerciseInfo]:
    chosen: list[ExerciseInfo] = []
    while len(chosen) < count:
        for category in categories:
            options = [e for e in allowed if e.category == category and e not in chosen]
            if options and len(chosen) < count:
                # Least used first, then the most difficult, then by ID.
                chosen.append(
                    min(options, key=lambda e: (times_used[e.id], -e.difficulty, e.id))
                )
    return chosen


def _with_target(exercise: ExerciseInfo, profile: ProfileInfo) -> PlannedExercise:
    if exercise.tracking == "hold":
        target = HOLD_SECONDS[profile.fitness_level]
    else:
        target = REPS[profile.goal][profile.fitness_level]
    return PlannedExercise(exercise.id, SETS, target, REST_SECONDS[profile.goal])
