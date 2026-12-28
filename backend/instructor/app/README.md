# Instructor: code

| File | What it does |
|---|---|
| `main.py` | Starts the app and allows calls from our website |
| `config.py` | Reads the settings from `.env` |
| `security.py` | Checks the login token |
| `routes.py` | The endpoints |
| `service.py` | Loads the workout, asks the coach, saves the feedback |
| `schemas.py` | Shape of requests and answers |
| `models.py` | The table `feedback` |
| `database.py` | Connects to PostgreSQL |
| `coach.py` | Writes the feedback, with AI or with a ready-made text |

A request goes through `routes.py` (HTTP), then `service.py` (rules), then `models.py` (data).

`__init__.py` is empty. It tells Python that this folder is a package.

How to run it is in the [README of the service](../README.md).
