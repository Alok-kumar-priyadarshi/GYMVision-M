# Instructor: migrations

A migration is a small script that changes the tables of the database. The tool is called Alembic.

| Name | What it is for |
|---|---|
| `versions/` | The migrations, in order |
| `env.py` | Connects Alembic to our database |
| `script.py.mako` | The template for a new migration |

In the folder of the service:

```powershell
# Create or update the tables
.venv\Scripts\python -m alembic upgrade head

# After a change in app/models.py, write a new migration
.venv\Scripts\python -m alembic revision --autogenerate -m "what changed"
```

Always read a new migration before you use it.
