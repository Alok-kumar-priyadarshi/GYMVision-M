# Speech: code

| File | What it does |
|---|---|
| `main.py` | Starts the app and allows calls from our website |
| `config.py` | Reads the settings from `.env` |
| `security.py` | Checks the login token |
| `routes.py` | The endpoints |
| `synthesizer.py` | Downloads and loads the model, and creates the audio |

A request goes from `routes.py` to `synthesizer.py`. Sentences that were created before come from memory.

`__init__.py` is empty. It tells Python that this folder is a package.

How to run it is in the [README of the service](../README.md).
