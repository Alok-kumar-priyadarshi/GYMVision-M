# Speech: tests

| File | What it does |
|---|---|
| `conftest.py` | Prepares the tests: a secret that is only for tests |
| `test_health.py` | The service answers, and the website may call it |
| `test_speech.py` | Creates real audio with the model, wrong input, model errors |

Run them in the folder of the service:

```powershell
.venv\Scripts\python -m pytest
```

They need no database. The first run can take longer, because the model is loaded.
