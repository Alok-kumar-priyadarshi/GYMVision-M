# 12. Decisions

Each decision with its reason and its downside. These are also likely interview questions.

| Question | Answer | Downside |
|---|---|---|
| Why does the tracking run in the browser? | The video stays private, feedback has no network delay, and the server costs nothing | It depends on the user's laptop |
| Why microservices? | The parts have different needs: Speech needs a lot of processor time, and Auth must be secure. Each can be deployed, restarted and scaled alone | More setup and network calls. For an app this small, one backend would also work |
| Why five services? | One for each clear job | |
| Why one database with separate schemas? | Each service still owns its data, and we need only one free database | If the database is down, almost everything is down |
| Why must the database be close to the services? | One request needs several trips to the database. Measured: a trip to Ohio (USA) takes about 0.28 seconds, so creating a plan took 10 seconds. With a database on the laptop it takes 0.2 seconds | A Neon project cannot be moved to another region. A new one must be created |
| Why does the browser remember loaded data? | Pages open at once the second time. Every login or saved change clears it | A change made on another laptop is seen only after reloading the page |
| Why is there no shared code between services? | Each can be deployed alone | About three short files are repeated |
| Why JWT? | Each service can check the login without asking Auth | A token cannot be cancelled. It stays valid for up to 24 hours after logout |
| Why one shared JWT secret? | The simplest way for several services to check tokens | If one service leaks it, all are affected. A larger system would use a private and a public key |
| Why is the token in local storage? | Simple, and works when the services have different addresses | A harmful script could read it, so we never insert raw HTML |
| Why does Workout call Profile directly? | It needs the current profile to create a plan, and a direct call is easy to follow | If Profile is down, no new plan can be created |
| Why does the browser make the session ID? | If the network fails, the workout can be sent again and is saved only once | |
| Why a Content Security Policy? | MediaPipe sends usage statistics to Google (never pictures). We promise that nothing leaves the laptop, so the browser blocks every address except our own | A new service address must be allowed first |
| Why is a single exercise saved like a workout? | The summary, the feedback and the history work without new code | `plan_id` and `day` can be empty in the database |
| Why rules and not AI for corrections? | Rules are fast, free and explainable. "Knee angle over 100°" can be tested | Limits must be tuned for each exercise |
| Why Groq only after the workout? | The free limit is about 100 calls a day, and an AI call is too slow during a rep | Feedback comes only at the end |
| Why `gpt-oss-120b`? | It is the larger model, and the free limits are the same as for `gpt-oss-20b`. We make only one call per workout, so its speed does not matter | It is slower than the small model |
| Why Kokoro for speech? | Free, small and runs without a graphics card | Slow: about 1 second for a short sentence |
| Why prepare sentences before an exercise? | A correction must be heard at once | Some prepared sentences are never used |
| Why are plans made by rules? | The same profile always gives the same plan, so it can be tested | Less personal than a human trainer |

## Decided by the user

React, FastAPI and PostgreSQL. The five services. Tracking in the browser. 30 exercises without equipment, laptop only. Speech created live with a Hugging Face model. History in the Workout service. No email verification, password change or password reset. Minimum age 18. No exercises without an account. AI feedback only after the workout. Simple enough for a portfolio project. Frontend and services deployed separately, later.

## Still open

| Question | Decide before |
|---|---|
| **Where can Speech run for free?** One workout needs about 3 minutes of processor time for speech. Free Vercel includes 4 hours a month, which is only about 80 workouts for all users together. A free Hugging Face account cannot host this kind of service. Options: run Speech only on the laptop for demos, or create the fixed sentences once and store them | Deployment |
| Is the voice clear? Nobody has listened to it yet | First real workout |
| Can a laptop camera see floor exercises well enough? | First real workout |

## Facts and sources

Read on 2026-12-28. Check them again before deployment.

- [Groq free limits](https://console.groq.com/docs/rate-limits): about 10 calls a minute and 100 a day, the same for `openai/gpt-oss-120b` and `openai/gpt-oss-20b`. The page is not clearly labelled, so check the Groq account.
- [Kokoro-82M](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX): Apache 2.0 licence. It also uses eSpeak NG, which is under the GPL.
- [Hugging Face Spaces](https://huggingface.co/docs/hub/spaces-overview): Docker Spaces need a paid plan.
- [MediaPipe Pose Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker): 33 body points, runs in the browser.
- [Vercel free plan](https://vercel.com/docs/plans/hobby): 4 processor-hours a month, for [non-commercial use](https://vercel.com/legal/terms).
- [Neon free plan](https://neon.com/pricing): 1 GB, sleeps after 5 minutes without use.
