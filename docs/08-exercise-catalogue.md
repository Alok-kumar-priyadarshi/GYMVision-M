# 08. Exercise catalogue

The 30 exercises. Names such as `K`, `H` and `hipOffset` are explained in [07-pose-tracking.md](07-pose-tracking.md). **All limits are starting values** and must be tuned.

- The overview table goes into the database.
- Everything else goes into one rule file per exercise in `frontend/src/pose/exercises/`.
- `{side}` becomes "left" or "right".
- **Half rep** sentences are used when the peak was not reached. **Posture** sentences are used while the mistake is happening.

To add an exercise later: add it here, add a database row and add a rule file.

## Overview

| # | Exercise | ID | Category | Difficulty | Tracking | High impact | Loaded areas |
|---|---|---|---|---|---|---|---|
| 1 | Squat | `squat` | Legs | 1 | reps | no | knee, hip |
| 2 | Sumo Squat | `sumo_squat` | Legs | 1 | reps | no | knee, hip |
| 3 | Forward Lunge | `forward_lunge` | Legs | 2 | reps | no | knee, hip |
| 4 | Reverse Lunge | `reverse_lunge` | Legs | 2 | reps | no | knee, hip |
| 5 | Side Lunge | `side_lunge` | Legs | 2 | reps | no | knee, hip |
| 6 | Squat Jump | `squat_jump` | Legs | 3 | reps | yes | knee, hip, ankle |
| 7 | Glute Bridge | `glute_bridge` | Legs | 1 | reps | no | hip |
| 8 | Standing Side Leg Raise | `side_leg_raise` | Legs | 1 | reps | no | hip |
| 9 | Calf Raise | `calf_raise` | Legs | 1 | reps | no | ankle |
| 10 | Wall Sit | `wall_sit` | Legs | 1 | hold | no | knee |
| 11 | Push-Up | `push_up` | Upper body | 2 | reps | no | shoulder, elbow, wrist |
| 12 | Knee Push-Up | `knee_push_up` | Upper body | 1 | reps | no | shoulder, elbow, wrist, knee |
| 13 | Pike Push-Up | `pike_push_up` | Upper body | 3 | reps | no | shoulder, elbow, wrist |
| 14 | Shoulder Taps | `shoulder_taps` | Upper body | 2 | reps | no | shoulder, wrist, back |
| 15 | Arm Circles | `arm_circles` | Upper body | 1 | reps | no | shoulder |
| 16 | Crunch | `crunch` | Core | 1 | reps | no | neck, back |
| 17 | Sit-Up | `sit_up` | Core | 2 | reps | no | neck, back, hip |
| 18 | Lying Leg Raise | `leg_raise` | Core | 2 | reps | no | back, hip |
| 19 | Bicycle Crunch | `bicycle_crunch` | Core | 2 | reps | no | neck, back, hip |
| 20 | Bird Dog | `bird_dog` | Core | 1 | reps | no | wrist, knee |
| 21 | Dead Bug | `dead_bug` | Core | 1 | reps | no | none |
| 22 | Plank | `plank` | Core | 1 | hold | no | shoulder, back |
| 23 | Side Plank | `side_plank` | Core | 2 | hold | no | shoulder |
| 24 | Superman Hold | `superman_hold` | Core | 1 | hold | no | neck, back |
| 25 | Jumping Jack | `jumping_jack` | Cardio | 1 | reps | yes | shoulder, knee, ankle |
| 26 | High Knees | `high_knees` | Cardio | 2 | reps | yes | hip, knee, ankle |
| 27 | Butt Kicks | `butt_kicks` | Cardio | 1 | reps | yes | knee, ankle |
| 28 | Mountain Climber | `mountain_climber` | Cardio | 2 | reps | no | shoulder, wrist, hip |
| 29 | Burpee | `burpee` | Cardio | 3 | reps | yes | shoulder, wrist, back, knee, ankle |
| 30 | Standing Knee to Elbow | `standing_knee_to_elbow` | Cardio | 1 | reps | no | hip |

**Hardest to track:** calf raise, arm circles, bicycle crunch, dead bug, mountain climber and burpee. The movement is very small or fast, or body parts hide each other.

**The camera cannot check** a rounded back, tight muscles or breathing, so the app does not claim to.

## 1. Squat

Side view.

- **Setup:** Stand sideways to the camera with your feet shoulder width apart.
- **How to:** Push your hips back and bend your knees until your hips reach knee level, then stand up tall.
- **Rest:** K ≥ 160°
- **Peak:** K ≤ 100°

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `go_lower` | K never reached 100° | Go lower. Bring your hips down to knee level. |
| Posture | `chest_up` | T > 50° | Lift your chest. You are leaning too far forward. |
| Posture | `heels_down` | heelLift > 0.20 | Keep your {side} heel on the floor. |

## 2. Sumo Squat

Front view.

- **Setup:** Face the camera with your feet wide apart and your toes pointing outwards.
- **How to:** Bend your knees out to the sides and lower your hips, then press back up.
- **Rest:** thighDrop ≥ 0.90
- **Peak:** thighDrop ≤ 0.45

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `go_lower` | thighDrop never reached 0.45 | Go lower. Bend your knees more. |
| Posture | `knee_out` | knee is more than 0.15 SW inside the ankle | Push your {side} knee outwards, over your toes. |
| Posture | `wider_stance` | ankle distance < 1.5 SW | Move your feet further apart. |
| Posture | `torso_upright` | T > 20° towards {side} | Keep your upper body upright. Don't lean to the {side}. |

## 3. Forward Lunge

Alternates sides. Side view.

- **Setup:** Stand sideways to the camera with your feet together.
- **How to:** Step forward, lower your back knee towards the floor, then push back to standing.
- **Rest:** K ≥ 160° on both legs
- **Peak:** K ≤ 110° on both legs

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `go_lower` | K never reached 110° on both legs | Go lower. Bring your back knee closer to the floor. |
| Posture | `knee_back` | front knee is more than 0.10 LL ahead of the front toes | Move your {side} knee back, so it stays above your ankle. |
| Posture | `longer_step` | at the peak, ankle distance < 0.70 LL | Take a longer step forward. |
| Posture | `torso_upright` | T > 25° | Lift your chest and keep your upper body upright. |

## 4. Reverse Lunge

Alternates sides. Side view.

- **Setup:** Stand sideways to the camera with your feet together.
- **How to:** Step backwards, lower your back knee towards the floor, then return to standing.
- **Rest:** K ≥ 160° on both legs
- **Peak:** K ≤ 110° on both legs

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `go_lower` | K never reached 110° on both legs | Go lower. Bring your back knee closer to the floor. |
| Posture | `knee_back` | front knee is more than 0.10 LL ahead of the front toes | Move your {side} knee back, so it stays above your ankle. |
| Posture | `longer_step` | at the peak, ankle distance < 0.70 LL | Step your {side} foot further back. |
| Posture | `torso_upright` | T > 25° | Lift your chest and keep your upper body upright. |

## 5. Side Lunge

Alternates sides. Front view.

- **Setup:** Face the camera with your feet together and space on both sides.
- **How to:** Step wide to one side, bend that knee and push your hips back, then return to the middle.
- **Rest:** hipHeight ≥ 0.93
- **Peak:** hipHeight ≤ 0.70

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `go_lower` | hipHeight never reached 0.70 | Bend your {side} knee more. |
| Posture | `straighten_leg` | at the peak, K of the trailing leg < 155° | Keep your {side} leg straight. |
| Posture | `wider_step` | at the peak, ankle distance < 2.0 SW | Take a wider step to the side. |
| Posture | `chest_up` | vertical shoulder-to-hip distance < 0.70 TL | Lift your chest. |

## 6. Squat Jump

Side view.

- **Setup:** Stand sideways to the camera with your feet shoulder width apart.
- **How to:** Lower into a squat, jump straight up, then land softly with bent knees.
- **Rest:** K ≥ 160° with both feet down
- **Peak:** phases in order: K ≤ 110°, then airborne

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `go_lower` | K never reached 110° before the jump | Squat lower before you jump. |
| Half rep | `jump_higher` | never airborne after the squat | Push harder through your feet and jump higher. |
| Posture | `soft_landing` | K stays > 155° for 200 ms after landing | Bend your knees as you land. |
| Posture | `chest_up` | T > 50° | Lift your chest. You are leaning too far forward. |

## 7. Glute Bridge

Side view.

- **Setup:** Put the laptop low, near floor level. Lie on your back, side on to the camera, with your knees bent.
- **How to:** Push through your heels and lift your hips until your body is straight from shoulders to knees, then lower.
- **Rest:** H ≤ 140°
- **Peak:** H ≥ 165°

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `hips_higher` | H never reached 165° | Lift your hips higher. |
| Posture | `feet_closer` | at the peak, K > 110° | Move your {side} foot closer to your hips. |

## 8. Standing Side Leg Raise

Alternates sides. Front view.

- **Setup:** Face the camera and stand tall with your feet together.
- **How to:** Lift one straight leg out to the side, then lower it slowly.
- **Rest:** legOut ≤ 10°
- **Peak:** legOut ≥ 30°

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `lift_higher` | legOut never reached 30° | Lift your {side} leg higher. |
| Posture | `straighten_leg` | K of the raised leg < 155° | Straighten your {side} knee. |
| Posture | `stay_upright` | T > 15° towards {side} | Stand upright. Don't lean to the {side}. |

## 9. Calf Raise

Side view.

- **Setup:** Stand sideways to the camera with your feet hip width apart. Make sure your feet are visible.
- **How to:** Rise up onto your toes, pause, then lower your heels slowly.
- **Rest:** heelLift ≤ 0.10
- **Peak:** heelLift ≥ 0.35

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `heels_higher` | heelLift never reached 0.35 | Lift your heels higher. |
| Posture | `straight_knees` | K < 160° | Keep your {side} knee straight. |

## 10. Wall Sit

Side view.

- **Setup:** Stand sideways to the camera with your back against a wall.
- **How to:** Slide down the wall until your knees are bent at a right angle, and hold.
- **Correct position:** K from 80° to 110° and T ≤ 15°

| Type | Code | When | Sentence |
|---|---|---|---|
| Posture | `go_lower` | K > 110° | Slide lower, until your hips are level with your knees. |
| Posture | `go_higher` | K < 80° | Slide up a little. Your hips are below your knees. |
| Posture | `back_on_wall` | T > 15° | Press your back against the wall. |
| Posture | `feet_forward` | knee is more than 0.15 LL ahead of the ankle | Move your feet a little further from the wall. |

## 11. Push-Up

Side view.

- **Setup:** Put the laptop low, near floor level. Get into a high plank, side on to the camera, with your hands under your shoulders.
- **How to:** Bend your elbows and lower your chest towards the floor, then push back up.
- **Rest:** E ≥ 155°
- **Peak:** E ≤ 95°

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `go_lower` | E never reached 95° | Go lower. Bring your chest closer to the floor. |
| Posture | `hips_up` | hipOffset < -0.10 | Lift your hips. Keep your body in a straight line. |
| Posture | `hips_down` | hipOffset > 0.12 | Lower your hips. Keep your body in a straight line. |

## 12. Knee Push-Up

Side view.

- **Setup:** Put the laptop low, near floor level. Kneel side on to the camera, with your hands under your shoulders.
- **How to:** Bend your elbows and lower your chest towards the floor, then push back up.
- **Rest:** E ≥ 155°
- **Peak:** E ≤ 95°

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `go_lower` | E never reached 95° | Go lower. Bring your chest closer to the floor. |
| Posture | `hips_up` | hipOffset (to the knee) < -0.10 | Lift your hips. Keep a straight line from shoulders to knees. |
| Posture | `hips_down` | hipOffset (to the knee) > 0.12 | Lower your hips. Keep a straight line from shoulders to knees. |

## 13. Pike Push-Up

Side view.

- **Setup:** Put the laptop low, near floor level. Make an upside down V shape, side on to the camera, with your hips high.
- **How to:** Bend your elbows and lower your head towards the floor, then push back up.
- **Rest:** E ≥ 150°
- **Peak:** E ≤ 100°

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `go_lower` | E never reached 100° | Go lower. Bring your head closer to the floor. |
| Posture | `hips_higher` | H > 120° | Lift your hips higher. |
| Posture | `straighten_legs` | K < 150° | Straighten your {side} leg. |

## 14. Shoulder Taps

Alternates sides. Front view.

- **Setup:** Put the laptop low, near floor level. Get into a high plank, facing the camera.
- **How to:** Lift one hand to touch the opposite shoulder, put it down, then change hands.
- **Rest:** tapDistance ≥ 1.30
- **Peak:** tapDistance ≤ 0.50

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `reach_shoulder` | tapDistance never reached 0.50 | Bring your {side} hand all the way up to your shoulder. |
| Posture | `level_hips` | hip line tilts more than 15° towards {side} | Keep your hips level. Don't tip to the {side}. |
| Posture | `hands_under` | at rest, wrist is more than 0.40 SW outside the shoulder | Place your {side} hand under your shoulder. |

## 15. Arm Circles

Front view.

- **Setup:** Face the camera and hold both arms straight out to the sides.
- **How to:** Draw smooth circles with your arms, keeping them at shoulder height.
- **Rest:** wristHeight ≤ -0.10
- **Peak:** wristHeight ≥ 0.10

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `bigger_circles` | wristHeight never reached 0.10 | Make your circles bigger. |
| Posture | `raise_arms` | average wristHeight over the last second < -0.25 | Raise your arms to shoulder height. |
| Posture | `lower_arms` | average wristHeight over the last second > 0.25 | Lower your arms to shoulder height. |
| Posture | `straighten_arm` | E < 150° | Straighten your {side} elbow. |

## 16. Crunch

Side view.

- **Setup:** Put the laptop low, near floor level. Lie on your back, side on to the camera, with your knees bent.
- **How to:** Lift your shoulders off the floor towards your knees, then lower slowly.
- **Rest:** headLift ≤ 0.05 and shoulderLift ≤ 0.02
- **Peak:** headLift ≥ 0.15 and shoulderLift ≥ 0.05

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `lift_higher` | headLift or shoulderLift never reached the peak | Lift your shoulders higher off the floor. |
| Posture | `not_so_high` | trunkRise > 45° | Not so high. Keep your lower back on the floor. |
| Posture | `bend_knees` | K > 120° | Bend your {side} knee. |

## 17. Sit-Up

Side view.

- **Setup:** Put the laptop low, near floor level. Lie on your back, side on to the camera, with your knees bent.
- **How to:** Lift your upper body all the way up towards your knees, then lower slowly.
- **Rest:** trunkRise ≤ 15°
- **Peak:** trunkRise ≥ 65°

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `come_higher` | trunkRise never reached 65° | Come all the way up towards your knees. |
| Posture | `feet_down` | ankle rises more than 0.25 TL above its start height | Keep your {side} foot on the floor. |
| Posture | `bend_knees` | K > 120° | Bend your {side} knee. |

## 18. Lying Leg Raise

Side view.

- **Setup:** Put the laptop low, near floor level. Lie on your back, side on to the camera, with your legs straight.
- **How to:** Lift both legs until they point up, then lower them slowly.
- **Rest:** legRise ≤ 20°
- **Peak:** legRise ≥ 70°

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `lift_higher` | legRise never reached 70° | Lift your legs higher. |
| Posture | `straighten_leg` | K < 150° | Straighten your {side} knee. |
| Posture | `legs_together` | legRise differs by more than 20° between the legs | Keep your legs together. |

## 19. Bicycle Crunch

Alternates sides. Side view.

- **Setup:** Put the laptop low, near floor level. Lie on your back, side on to the camera, with your legs lifted.
- **How to:** Bring one elbow towards the opposite knee while you straighten the other leg, then change sides.
- **Rest:** H ≥ 120° on the working leg; K ≤ 100° on the other leg
- **Peak:** H ≤ 70° on the working leg; K ≥ 145° on the other leg

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `knee_in` | H of the working leg never reached 70° | Move your {side} leg towards your hip. |
| Half rep | `extend_leg` | K of the other leg never reached 145° | Straighten your {side} leg further. |
| Posture | `elbow_to_knee` | at the peak, elbow to opposite knee > 0.60 TL | Bring your {side} elbow closer to the opposite knee. |
| Posture | `shoulders_up` | trunkRise < 2° | Keep your shoulders off the floor. |

## 20. Bird Dog

Alternates sides. Side view.

- **Setup:** Put the laptop low, near floor level. Get on your hands and knees, side on to the camera.
- **How to:** Reach one arm forward and the opposite leg back until both are straight, then change sides.
- **Rest:** S ≤ 110° and opposite H ≤ 110°
- **Peak:** S ≥ 150° and opposite H ≥ 155°

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `raise_arm` | S never reached 150° | Lift your {side} arm level with your shoulder. |
| Half rep | `raise_leg` | H never reached 155° | Lift your {side} leg level with your hip. |
| Posture | `straighten_leg` | at the peak, K of the raised leg < 150° | Straighten your {side} leg behind you. |

## 21. Dead Bug

Alternates sides. Side view.

- **Setup:** Put the laptop low, near floor level. Lie on your back, side on to the camera, with your arms up and your knees above your hips.
- **How to:** Lower one arm and the opposite leg towards the floor, bring them back, then change sides.
- **Rest:** S ≤ 110° and opposite H ≤ 110°
- **Peak:** S ≥ 150° and opposite H ≥ 150°

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `lower_arm` | S never reached 150° | Lower your {side} arm closer to the floor. |
| Half rep | `lower_leg` | H never reached 150° | Lower your {side} leg closer to the floor. |
| Posture | `opposite_limbs` | S and H on the same side are both ≥ 150° | Use your opposite arm and leg. |

## 22. Plank

Side view.

- **Setup:** Put the laptop low, near floor level. Rest on your forearms and toes, side on to the camera.
- **How to:** Keep your body in a straight line from your shoulders to your ankles, and hold.
- **Correct position:** hipOffset from -0.10 to 0.12 and K ≥ 155°

| Type | Code | When | Sentence |
|---|---|---|---|
| Posture | `hips_up` | hipOffset < -0.10 | Lift your hips. They are too low. |
| Posture | `hips_down` | hipOffset > 0.12 | Lower your hips. They are too high. |
| Posture | `elbows_under` | horizontal elbow-to-shoulder distance > 0.25 TL | Move your {side} elbow under your shoulder. |
| Posture | `straighten_legs` | K < 155° | Straighten your {side} knee. |

## 23. Side Plank

Change sides after half of the time. Front view.

- **Setup:** Put the laptop low, near floor level. Lie on your side, facing the camera, and rest on one forearm.
- **How to:** Lift your hips until your body is in a straight line, and hold.
- **Correct position:** hipOffset from -0.12 to 0.15 and K ≥ 155°

| Type | Code | When | Sentence |
|---|---|---|---|
| Posture | `hips_up` | hipOffset < -0.12 | Lift your hips higher. |
| Posture | `hips_down` | hipOffset > 0.15 | Lower your hips a little. |
| Posture | `elbow_under` | horizontal elbow-to-shoulder distance of the supporting arm > 0.25 TL | Move your {side} elbow under your shoulder. |
| Posture | `straighten_legs` | K < 155° | Straighten your {side} knee. |

## 24. Superman Hold

Side view.

- **Setup:** Put the laptop low, near floor level. Lie on your front, side on to the camera, with your arms stretched forward.
- **How to:** Lift your arms, chest and legs off the floor, and hold.
- **Correct position:** above start height: wrist ≥ 0.10 TL, shoulder ≥ 0.08 TL, ankle ≥ 0.10 TL

| Type | Code | When | Sentence |
|---|---|---|---|
| Posture | `raise_arm` | wrist < 0.10 TL above its start height | Lift your {side} arm higher. |
| Posture | `raise_leg` | ankle < 0.10 TL above its start height | Lift your {side} leg higher. |
| Posture | `raise_chest` | shoulder < 0.08 TL above its start height | Lift your chest off the floor. |
| Posture | `straighten_leg` | K < 150° | Straighten your {side} knee. |

## 25. Jumping Jack

Front view.

- **Setup:** Face the camera with your feet together and your arms by your sides.
- **How to:** Jump your feet apart while you raise your arms overhead, then jump back.
- **Rest:** S ≤ 40° on both arms and ankle distance ≤ 1.0 SW
- **Peak:** S ≥ 120° on both arms and ankle distance ≥ 1.5 SW

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `arms_higher` | S never reached 120° | Raise your {side} arm all the way above your head. |
| Half rep | `feet_wider` | ankle distance never reached 1.5 SW | Jump your feet wider apart. |

## 26. High Knees

Alternates sides. Front view.

- **Setup:** Face the camera and stand tall with your feet hip width apart.
- **How to:** Run on the spot, lifting each knee up to hip height.
- **Rest:** kneeHeight ≤ -0.80
- **Peak:** kneeHeight ≥ -0.20

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `knee_higher` | kneeHeight never reached -0.20 | Lift your {side} knee up to hip height. |
| Posture | `stay_upright` | T > 15° towards {side} | Stand upright. Don't lean to the {side}. |

## 27. Butt Kicks

Alternates sides. Side view.

- **Setup:** Stand sideways to the camera with your feet hip width apart.
- **How to:** Jog on the spot, kicking each heel up towards your hips.
- **Rest:** K ≥ 140°
- **Peak:** K ≤ 70°

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `heel_higher` | K never reached 70° | Kick your {side} heel closer to your hips. |
| Posture | `knee_down` | H of the working leg < 145° | Keep your {side} knee pointing down. |
| Posture | `stay_upright` | T > 20° | Stand tall. You are leaning too far forward. |

## 28. Mountain Climber

Alternates sides. Side view.

- **Setup:** Put the laptop low, near floor level. Get into a high plank, side on to the camera.
- **How to:** Drive one knee towards your chest, then switch legs quickly.
- **Rest:** H ≥ 140°
- **Peak:** H ≤ 80°

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `knee_in` | H never reached 80° | Bring your {side} knee closer to your chest. |
| Posture | `hips_down` | hipOffset (to the straight leg) > 0.25 | Lower your hips. They are too high. |
| Posture | `hips_up` | hipOffset (to the straight leg) < -0.12 | Lift your hips. They are too low. |

## 29. Burpee

Side view.

- **Setup:** Stand sideways to the camera with plenty of space in front of you.
- **How to:** Squat down, put your hands on the floor, jump back to a plank, jump your feet in, then jump up.
- **Rest:** K ≥ 160° and T ≤ 20° with both feet down
- **Peak:** phases in order: K ≤ 110°, plank (T ≥ 60° and B ≥ 155°), K ≤ 110°, airborne

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `full_plank` | the plank phase never happened | Jump your feet further back into a full plank. |
| Half rep | `jump_at_top` | never airborne after the plank | Finish with a jump. |
| Posture | `hips_up` | in the plank phase, hipOffset < -0.12 | Lift your hips in the plank. They are too low. |
| Posture | `arms_overhead` | while airborne, S < 90° | Raise your {side} arm above your head as you jump. |

## 30. Standing Knee to Elbow

Alternates sides. Front view.

- **Setup:** Face the camera with your feet hip width apart and your hands beside your head.
- **How to:** Lift one knee and bring the opposite elbow down to meet it, then change sides.
- **Rest:** elbowKnee ≥ 1.00 and kneeHeight ≤ -0.80
- **Peak:** elbowKnee ≤ 0.50 and kneeHeight ≥ -0.20

| Type | Code | When | Sentence |
|---|---|---|---|
| Half rep | `knee_higher` | kneeHeight never reached -0.20 | Lift your {side} knee higher. |
| Half rep | `elbow_closer` | elbowKnee never reached 0.50 | Bring your {side} elbow closer to the opposite knee. |
