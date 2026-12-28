"""Workouts without a plan: one exercise, started on the exercises page."""

import sqlalchemy as sa
from alembic import op

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.alter_column("sessions", "plan_id", nullable=True, schema="workout")
    op.alter_column("sessions", "day", nullable=True, schema="workout")
    op.create_check_constraint(
        "sessions_plan_and_day",
        "sessions",
        sa.text("(plan_id IS NULL) = (day IS NULL)"),
        schema="workout",
    )


def downgrade() -> None:
    # The old table has no place for these workouts.
    op.execute("DELETE FROM workout.sessions WHERE plan_id IS NULL")
    op.drop_constraint("sessions_plan_and_day", "sessions", schema="workout")
    op.alter_column("sessions", "day", nullable=False, schema="workout")
    op.alter_column("sessions", "plan_id", nullable=False, schema="workout")
