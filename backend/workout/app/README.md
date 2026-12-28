# Workout: code

| File | What it does |
|---|---|
| `main.py` | Starts the app and allows calls from our website |
| `config.py` | Reads the settings from `.env` |
| `security.py` | Checks the login token |
| `routes.py` | The endpoints |
| `service.py` | Creates plans, saves workouts, reads the history |
| `schemas.py` | Shape of requests and answers |
| `models.py` | The tables for exercises, plans and workouts |
| `database.py` | Connects to PostgreSQL |
| `plan_rules.py` | The rules that turn a profile into a plan |

A request goes through `routes.py` (HTTP), then `service.py` (rules), then `models.py` (data).

`__init__.py` is empty. It tells Python that this folder is a package.

How to run it is in the [README of the service](../README.md).
