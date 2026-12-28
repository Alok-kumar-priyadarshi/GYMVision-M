# Profile: code

| File | What it does |
|---|---|
| `main.py` | Starts the app and allows calls from our website |
| `config.py` | Reads the settings from `.env` |
| `security.py` | Checks the login token |
| `routes.py` | The endpoints |
| `service.py` | Calculates age and BMI, checks the goal, saves the profile |
| `schemas.py` | Shape of requests and answers, and the allowed values |
| `models.py` | The table `profiles` |
| `database.py` | Connects to PostgreSQL |

A request goes through `routes.py` (HTTP), then `service.py` (rules), then `models.py` (data).

`__init__.py` is empty. It tells Python that this folder is a package.

How to run it is in the [README of the service](../README.md).
