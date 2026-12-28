# Instructor: tests

| File | What it does |
|---|---|
| `conftest.py` | Prepares the tests: a test database, empty tables and a test user |
| `test_health.py` | The service answers, and the website may call it |
| `test_feedback.py` | AI answer, all kinds of AI problems, ready-made text. Groq is replaced by a fake |

Run them in the folder of the service:

```powershell
.venv\Scripts\python -m pytest
```

The tests empty their tables, so they use the database `gymvision_test` and never the real one. They take `DATABASE_URL` from `.env` and add `_test` to the name. How to create it is in the [main README](../../../README.md).
