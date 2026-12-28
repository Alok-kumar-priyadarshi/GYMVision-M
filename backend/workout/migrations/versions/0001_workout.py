"""Create the workout tables and add the 30 exercises"""

import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None

# id, name, category, difficulty, tracking, high impact, loaded body areas
EXERCISES = [
    ("squat", "Squat", "legs", 1, "reps", False, "knee hip"),
    ("sumo_squat", "Sumo Squat", "legs", 1, "reps", False, "knee hip"),
    ("forward_lunge", "Forward Lunge", "legs", 2, "reps", False, "knee hip"),
    ("reverse_lunge", "Reverse Lunge", "legs", 2, "reps", False, "knee hip"),
    ("side_lunge", "Side Lunge", "legs", 2, "reps", False, "knee hip"),
    ("squat_jump", "Squat Jump", "legs", 3, "reps", True, "knee hip ankle"),
    ("glute_bridge", "Glute Bridge", "legs", 1, "reps", False, "hip"),
    ("side_leg_raise", "Standing Side Leg Raise", "legs", 1, "reps", False, "hip"),
    ("calf_raise", "Calf Raise", "legs", 1, "reps", False, "ankle"),
    ("wall_sit", "Wall Sit", "legs", 1, "hold", False, "knee"),
    ("push_up", "Push-Up", "upper_body", 2, "reps", False, "shoulder elbow wrist"),
    (
        "knee_push_up",
        "Knee Push-Up",
        "upper_body",
        1,
        "reps",
        False,
        "shoulder elbow wrist knee",
    ),
    (
        "pike_push_up",
        "Pike Push-Up",
        "upper_body",
        3,
        "reps",
        False,
        "shoulder elbow wrist",
    ),
    (
        "shoulder_taps",
        "Shoulder Taps",
        "upper_body",
        2,
        "reps",
        False,
        "shoulder wrist back",
    ),
    ("arm_circles", "Arm Circles", "upper_body", 1, "reps", False, "shoulder"),
    ("crunch", "Crunch", "core", 1, "reps", False, "neck back"),
    ("sit_up", "Sit-Up", "core", 2, "reps", False, "neck back hip"),
    ("leg_raise", "Lying Leg Raise", "core", 2, "reps", False, "back hip"),
    ("bicycle_crunch", "Bicycle Crunch", "core", 2, "reps", False, "neck back hip"),
    ("bird_dog", "Bird Dog", "core", 1, "reps", False, "wrist knee"),
    ("dead_bug", "Dead Bug", "core", 1, "reps", False, ""),
    ("plank", "Plank", "core", 1, "hold", False, "shoulder back"),
    ("side_plank", "Side Plank", "core", 2, "hold", False, "shoulder"),
    ("superman_hold", "Superman Hold", "core", 1, "hold", False, "neck back"),
    ("jumping_jack", "Jumping Jack", "cardio", 1, "reps", True, "shoulder knee ankle"),
    ("high_knees", "High Knees", "cardio", 2, "reps", True, "hip knee ankle"),
    ("butt_kicks", "Butt Kicks", "cardio", 1, "reps", True, "knee ankle"),
    (
        "mountain_climber",
        "Mountain Climber",
        "cardio",
        2,
        "reps",
        False,
        "shoulder wrist hip",
    ),
    ("burpee", "Burpee", "cardio", 3, "reps", True, "shoulder wrist back knee ankle"),
    (
        "standing_knee_to_elbow",
        "Standing Knee to Elbow",
        "cardio",
        1,
        "reps",
        False,
        "hip",
    ),
]


def upgrade() -> None:
    exercises = op.create_table(
        "exercises",
        sa.Column("id", sa.Text, primary_key=True),
        sa.Column("name", sa.Text, nullable=False),
        sa.Column("category", sa.Text, nullable=False),
        sa.Column("difficulty", sa.Integer, nullable=False),
        sa.Column("tracking", sa.Text, nullable=False),
        sa.Column("high_impact", sa.Boolean, nullable=False),
        sa.Column("loaded_areas", sa.ARRAY(sa.Text), nullable=False),
        sa.CheckConstraint("category IN ('legs', 'upper_body', 'core', 'cardio')"),
        sa.CheckConstraint("difficulty BETWEEN 1 AND 3"),
        sa.CheckConstraint("tracking IN ('reps', 'hold')"),
        schema="workout",
    )
    op.create_table(
        "plans",
        sa.Column("id", sa.Uuid, primary_key=True),
        sa.Column("user_id", sa.Uuid, nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        schema="workout",
    )
    op.create_index(
        "plans_user_idx",
        "plans",
        ["user_id", sa.text("created_at DESC")],
        schema="workout",
    )
    op.create_table(
        "plan_items",
        sa.Column(
            "plan_id",
            sa.Uuid,
            sa.ForeignKey("workout.plans.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("day", sa.Integer, primary_key=True),
        sa.Column("position", sa.Integer, primary_key=True),
        sa.Column(
            "exercise_id",
            sa.Text,
            sa.ForeignKey("workout.exercises.id"),
            nullable=False,
        ),
        sa.Column("sets", sa.Integer, nullable=False),
        sa.Column("target", sa.Integer, nullable=False),
        sa.Column("rest_seconds", sa.Integer, nullable=False),
        sa.CheckConstraint("day BETWEEN 1 AND 6"),
        sa.CheckConstraint("target > 0"),
        schema="workout",
    )
    op.create_table(
        "sessions",
        sa.Column("id", sa.Uuid, primary_key=True),
        sa.Column("user_id", sa.Uuid, nullable=False),
        sa.Column(
            "plan_id",
            sa.Uuid,
            sa.ForeignKey("workout.plans.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("day", sa.Integer, nullable=False),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("ended_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("form_score", sa.Integer, nullable=False),
        sa.CheckConstraint("day BETWEEN 1 AND 6"),
        sa.CheckConstraint("ended_at >= started_at"),
        sa.CheckConstraint("form_score BETWEEN 0 AND 100"),
        schema="workout",
    )
    op.create_index(
        "sessions_user_idx",
        "sessions",
        ["user_id", sa.text("ended_at DESC")],
        schema="workout",
    )
    op.create_table(
        "session_sets",
        sa.Column(
            "session_id",
            sa.Uuid,
            sa.ForeignKey("workout.sessions.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column(
            "exercise_id",
            sa.Text,
            sa.ForeignKey("workout.exercises.id"),
            primary_key=True,
        ),
        sa.Column("set_number", sa.Integer, primary_key=True),
        sa.Column("target", sa.Integer, nullable=False),
        sa.Column("completed", sa.Integer, nullable=False),
        sa.Column("half_reps", sa.Integer, nullable=False),
        sa.Column("form_score", sa.Integer, nullable=False),
        sa.Column(
            "corrections", sa.ARRAY(sa.Text), nullable=False, server_default="{}"
        ),
        sa.CheckConstraint("set_number BETWEEN 1 AND 3"),
        sa.CheckConstraint("target > 0"),
        sa.CheckConstraint("completed >= 0"),
        sa.CheckConstraint("half_reps >= 0"),
        sa.CheckConstraint("form_score BETWEEN 0 AND 100"),
        schema="workout",
    )
    op.bulk_insert(
        exercises,
        [
            {
                "id": id_,
                "name": name,
                "category": category,
                "difficulty": difficulty,
                "tracking": tracking,
                "high_impact": high_impact,
                "loaded_areas": areas.split(),
            }
            for id_, name, category, difficulty, tracking, high_impact, areas in EXERCISES
        ],
    )


def downgrade() -> None:
    for table in ("session_sets", "sessions", "plan_items", "plans", "exercises"):
        op.drop_table(table, schema="workout")
