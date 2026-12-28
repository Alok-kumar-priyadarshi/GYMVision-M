import { front, side, swapSides, type Body } from "./body";

/** How a person moves in one exercise, and what every mistake looks like. */
export interface Movement {
  start: Body;
  /** The positions of one rep, or the position to hold. */
  rep: Body[];
  /** The position after the last rep, if it is not the start position. */
  finish?: Body;
  /** The next rep uses the other side. */
  alternates?: boolean;
  /** How much of the movement a half rep does. */
  half?: number;
  mistakes: Record<string, Body>;
  /** For the pictures on the pages, if another direction shows the exercise better. */
  preview?: { start: Body; rep: Body[] };
}

const HANGING: [number, number] = [178, 178];
const STRAIGHT: [number, number] = [180, 180];
const standSide = side(0, HANGING, STRAIGHT);
const standFront = front(0, [170, 170], STRAIGHT);
const change = (body: Body, extra: Partial<Body>): Body => ({ ...body, ...extra });

const squatLow = side(30, [90, 90], [100, 200]);
const lunge = side(5, HANGING, STRAIGHT, { leftLeg: [100, 180], rightLeg: [190, 280] });
const sideLunge = front(0, HANGING, STRAIGHT, {
  leftLeg: [120, 190],
  leftThighScale: 0.7,
  rightLeg: [230, 230],
});
const jumpUp = side(0, HANGING, STRAIGHT, { jump: 60 });
const landing = side(20, [120, 120], [140, 210]);

const LYING = 30;
const onBack = side(270, [90, 90], [45, 170], { hipHeight: LYING });
const highPlank = side(75, STRAIGHT, [255, 255]);
const plank = side(80, [180, 90], [260, 260]);
const kneeling = side(65, STRAIGHT, [245, 280], { hipHeight: 110 });
const pike = side(140, [145, 145], [200, 200]);
const taps = front(0, STRAIGHT, [180, 180], { trunkScale: 0.3 });
const tapLeft = change(taps, { leftArm: [200, 320] });
const armsOut = front(0, [100, 100], STRAIGHT);
const bicycle = side(285, [61, 200], [10, 100], { hipHeight: LYING });
const bicycleLeft = change(bicycle, { leftLeg: [-10, 130], rightLeg: [75, 85] });
const fours = side(80, STRAIGHT, [180, 270], { hipHeight: 120 });
const birdDogLeft = change(fours, { leftArm: [80, 80], rightLeg: [262, 262] });
const bug = side(270, [360, 360], [0, 90], { hipHeight: LYING });
const bugLeft = change(bug, { leftArm: [280, 280], rightLeg: [85, 88] });
const sidePlank = front(280, [100, 100], [100, 100], {
  rightArm: [180, 90],
  rightLeg: [100, 100],
  hipHeight: 100,
});
const onFront = side(90, [90, 90], [270, 270], { hipHeight: LYING });
const superman = change(onFront, {
  trunk: 75,
  leftArm: [75, 75],
  rightArm: [75, 75],
  leftLeg: [282, 282],
  rightLeg: [282, 282],
});
const jack = front(0, [20, 20], [155, 155]);
const highKnee = change(standFront, { leftThighScale: 0.1 });
const kick = side(0, HANGING, STRAIGHT, { leftLeg: [185, 310] });
const climb = change(highPlank, { leftLeg: [130, 230] });
const armsUp = side(0, [5, 5], STRAIGHT);
const handsAtHead = front(0, [120, 330], STRAIGHT);
const kneeToElbow = change(handsAtHead, {
  trunkScale: 0.65,
  rightArm: [150, 30],
  leftLeg: [270, 180],
  leftThighScale: 0.3,
});
const crouch = side(50, [150, 150], [100, 200]);

export const MOVEMENTS: Record<string, Movement> = {
  squat: {
    start: standSide,
    rep: [squatLow],
    mistakes: {
      chest_up: change(squatLow, { trunk: 60 }),
      heels_down: change(squatLow, { heelLift: 15 }),
    },
  },
  sumo_squat: {
    start: front(0, HANGING, [160, 170]),
    rep: [front(0, HANGING, [110, 199], { leftThighScale: 0.9, rightThighScale: 0.9 })],
    mistakes: {
      knee_out: front(0, HANGING, [175, 150]),
      wider_stance: front(0, HANGING, [170, 185]),
      torso_upright: front(28, HANGING, [160, 170]),
    },
  },
  forward_lunge: {
    start: standSide,
    rep: [lunge],
    alternates: true,
    mistakes: {
      knee_back: change(lunge, { leftLeg: [100, 230] }),
      longer_step: change(lunge, { leftLeg: [130, 215], rightLeg: [165, 260] }),
      torso_upright: change(lunge, { trunk: 35 }),
    },
  },
  reverse_lunge: {
    start: standSide,
    rep: [lunge],
    alternates: true,
    mistakes: {
      knee_back: change(lunge, { leftLeg: [100, 230] }),
      longer_step: change(lunge, { leftLeg: [130, 215], rightLeg: [165, 260] }),
      torso_upright: change(lunge, { trunk: 35 }),
    },
  },
  side_lunge: {
    start: standFront,
    rep: [sideLunge],
    alternates: true,
    half: 0.85,
    mistakes: {
      straighten_leg: change(sideLunge, { rightLeg: [250, 210] }),
      wider_step: front(0, HANGING, [120, 230], { leftThighScale: 0.6, rightThighScale: 0.6 }),
      chest_up: change(sideLunge, { trunkScale: 0.5 }),
    },
  },
  squat_jump: {
    start: standSide,
    rep: [squatLow, standSide, jumpUp, landing],
    mistakes: {
      soft_landing: standSide,
      chest_up: change(squatLow, { trunk: 60 }),
    },
  },
  glute_bridge: {
    start: onBack,
    rep: [side(250, [90, 90], [75, 180])],
    half: 0.55,
    mistakes: { feet_closer: side(250, [90, 90], [75, 130]) },
  },
  side_leg_raise: {
    start: standFront,
    rep: [change(standFront, { leftLeg: [140, 140] })],
    alternates: true,
    mistakes: {
      straighten_leg: change(standFront, { leftLeg: [130, 175] }),
      stay_upright: change(standFront, { trunk: 22 }),
    },
  },
  calf_raise: {
    start: standSide,
    rep: [change(standSide, { heelLift: 22 })],
    half: 0.45,
    mistakes: { straight_knees: side(0, HANGING, [165, 195]) },
  },
  wall_sit: {
    start: standSide,
    rep: [side(0, HANGING, [90, 180])],
    mistakes: {
      go_lower: side(0, HANGING, [125, 180]),
      go_higher: side(0, HANGING, [70, 180]),
      back_on_wall: side(25, HANGING, [90, 180]),
      feet_forward: side(0, HANGING, [100, 205]),
    },
  },
  push_up: {
    start: highPlank,
    rep: [side(88, [260, 160], [268, 268])],
    half: 0.8,
    mistakes: {
      hips_up: side(65, STRAIGHT, [270, 270]),
      hips_down: side(95, STRAIGHT, [240, 240]),
    },
  },
  knee_push_up: {
    start: kneeling,
    rep: [side(85, [260, 160], [265, 280], { hipHeight: 60 })],
    mistakes: {
      hips_up: change(kneeling, { trunk: 55, leftLeg: [265, 280], rightLeg: [265, 280] }),
      hips_down: change(kneeling, { trunk: 85, leftLeg: [225, 280], rightLeg: [225, 280] }),
    },
  },
  pike_push_up: {
    start: pike,
    rep: [change(pike, { leftArm: [200, 100], rightArm: [200, 100] })],
    mistakes: {
      hips_higher: side(100, STRAIGHT, [230, 230]),
      straighten_legs: side(140, [145, 145], [170, 215]),
    },
  },
  shoulder_taps: {
    start: taps,
    rep: [tapLeft],
    alternates: true,
    half: 0.65,
    preview: { start: highPlank, rep: [change(highPlank, { leftArm: [140, 20] })] },
    mistakes: {
      level_hips: change(tapLeft, { trunk: 22 }),
      hands_under: change(taps, { leftArm: [140, 170] }),
    },
  },
  arm_circles: {
    start: armsOut,
    rep: [front(0, [75, 75], STRAIGHT)],
    half: 0.6,
    mistakes: {
      raise_arms: front(0, [130, 130], STRAIGHT),
      lower_arms: front(0, [50, 50], STRAIGHT),
      straighten_arm: front(0, [120, 60], STRAIGHT),
    },
  },
  crunch: {
    start: onBack,
    rep: [change(onBack, { trunk: 280 })],
    half: 0.6,
    mistakes: {
      not_so_high: change(onBack, { trunk: 325 }),
      bend_knees: change(onBack, { leftLeg: [70, 110], rightLeg: [70, 110] }),
    },
  },
  sit_up: {
    start: onBack,
    rep: [change(onBack, { trunk: 345 })],
    mistakes: {
      feet_down: change(onBack, { leftLeg: [25, 130], rightLeg: [25, 130] }),
      bend_knees: change(onBack, { leftLeg: [70, 110], rightLeg: [70, 110] }),
    },
  },
  leg_raise: {
    start: change(onBack, { leftLeg: [90, 90], rightLeg: [90, 90] }),
    rep: [change(onBack, { leftLeg: [10, 10], rightLeg: [10, 10] })],
    mistakes: {
      straighten_leg: change(onBack, { leftLeg: [20, 70], rightLeg: [20, 70] }),
      legs_together: change(onBack, { leftLeg: [20, 20], rightLeg: [60, 60] }),
    },
  },
  bicycle_crunch: {
    start: bicycle,
    rep: [bicycleLeft],
    // A leg is back at rest only when the other knee comes in.
    finish: bicycleLeft,
    alternates: true,
    half: 0.6,
    mistakes: {
      elbow_to_knee: change(bicycleLeft, { rightArm: [270, 60] }),
      shoulders_up: change(bicycle, { trunk: 270 }),
    },
  },
  bird_dog: {
    start: fours,
    rep: [birdDogLeft],
    alternates: true,
    half: 0.6,
    mistakes: { straighten_leg: change(birdDogLeft, { rightLeg: [250, 300] }) },
  },
  dead_bug: {
    start: bug,
    rep: [bugLeft],
    alternates: true,
    half: 0.6,
    mistakes: { opposite_limbs: change(bug, { leftArm: [280, 280], leftLeg: [85, 88] }) },
  },
  plank: {
    start: plank,
    rep: [plank],
    mistakes: {
      hips_up: side(65, [180, 90], [270, 270]),
      hips_down: side(95, [180, 90], [240, 240]),
      elbows_under: side(80, [140, 90], [260, 260]),
      straighten_legs: side(80, [180, 90], [245, 285]),
    },
  },
  side_plank: {
    start: sidePlank,
    rep: [sidePlank],
    mistakes: {
      hips_up: change(sidePlank, { trunk: 300, leftLeg: [88, 88], rightLeg: [88, 88] }),
      hips_down: change(sidePlank, { trunk: 262, leftLeg: [125, 125], rightLeg: [125, 125] }),
      elbow_under: change(sidePlank, { rightArm: [230, 90] }),
      straighten_legs: change(sidePlank, { leftLeg: [80, 120], rightLeg: [80, 120] }),
    },
  },
  superman_hold: {
    start: onFront,
    rep: [superman],
    mistakes: {
      raise_arm: change(superman, { leftArm: [110, 110] }),
      raise_leg: change(superman, { leftLeg: [270, 270] }),
      raise_chest: change(superman, { trunk: 88 }),
      straighten_leg: change(superman, { leftLeg: [270, 320] }),
    },
  },
  jumping_jack: { start: standFront, rep: [jack], half: 0.6, mistakes: {} },
  high_knees: {
    start: standFront,
    rep: [highKnee],
    alternates: true,
    mistakes: { stay_upright: change(standFront, { trunk: 22 }) },
  },
  butt_kicks: {
    start: standSide,
    rep: [kick],
    alternates: true,
    half: 0.75,
    mistakes: {
      knee_down: change(kick, { leftLeg: [130, 260] }),
      stay_upright: change(standSide, { trunk: 28 }),
    },
  },
  mountain_climber: {
    start: highPlank,
    rep: [climb],
    alternates: true,
    mistakes: {
      hips_down: side(105, STRAIGHT, [225, 225]),
      hips_up: side(60, STRAIGHT, [275, 275]),
    },
  },
  burpee: {
    start: standSide,
    rep: [crouch, highPlank, crouch, armsUp, change(armsUp, { jump: 60 }), landing],
    mistakes: {
      hips_up: side(65, STRAIGHT, [270, 270]),
      arms_overhead: jumpUp,
    },
  },
  standing_knee_to_elbow: {
    start: handsAtHead,
    rep: [kneeToElbow],
    alternates: true,
    half: 0.7,
    mistakes: {},
  },
};

/** The positions of rep number `index`, starting with 0. */
export const repOf = (movement: Movement, index: number): Body[] =>
  movement.alternates && index % 2 === 1 ? movement.rep.map(swapSides) : movement.rep;
