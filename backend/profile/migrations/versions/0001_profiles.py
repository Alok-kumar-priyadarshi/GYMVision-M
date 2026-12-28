"""Create the profiles table"""

import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "profiles",
        sa.Column("user_id", sa.Uuid, primary_key=True),
        sa.Column("date_of_birth", sa.Date, nullable=False),
        sa.Column("sex", sa.Text, nullable=False),
        sa.Column("height_cm", sa.Integer, nullable=False),
        sa.Column("weight_kg", sa.Numeric(4, 1), nullable=False),
        sa.Column("goal", sa.Text, nullable=False),
        sa.Column("fitness_level", sa.Text, nullable=False),
        sa.Column("days_per_week", sa.Integer, nullable=False),
        sa.Column("minutes_per_workout", sa.Integer, nullable=False),
        sa.Column(
            "avoid_areas", sa.ARRAY(sa.Text), nullable=False, server_default="{}"
        ),
        sa.Column("health_confirmed_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.CheckConstraint("sex IN ('female', 'male', 'other')"),
        sa.CheckConstraint("height_cm BETWEEN 100 AND 250"),
        sa.CheckConstraint("weight_kg BETWEEN 30 AND 300"),
        sa.CheckConstraint("goal IN ('lose_weight', 'gain_weight', 'stay_fit')"),
        sa.CheckConstraint("fitness_level IN ('beginner', 'intermediate', 'advanced')"),
        sa.CheckConstraint("days_per_week BETWEEN 2 AND 6"),
        sa.CheckConstraint("minutes_per_workout IN (15, 30, 45)"),
        schema="profile",
    )


def downgrade() -> None:
    op.drop_table("profiles", schema="profile")
