import type { Exercise } from "./exercise";
import { armCircles } from "./armCircles";
import { bicycleCrunch } from "./bicycleCrunch";
import { birdDog } from "./birdDog";
import { burpee } from "./burpee";
import { buttKicks } from "./buttKicks";
import { calfRaise } from "./calfRaise";
import { crunch } from "./crunch";
import { deadBug } from "./deadBug";
import { forwardLunge } from "./forwardLunge";
import { gluteBridge } from "./gluteBridge";
import { highKnees } from "./highKnees";
import { jumpingJack } from "./jumpingJack";
import { kneePushUp } from "./kneePushUp";
import { legRaise } from "./legRaise";
import { mountainClimber } from "./mountainClimber";
import { pikePushUp } from "./pikePushUp";
import { plank } from "./plank";
import { pushUp } from "./pushUp";
import { reverseLunge } from "./reverseLunge";
import { shoulderTaps } from "./shoulderTaps";
import { sideLegRaise } from "./sideLegRaise";
import { sideLunge } from "./sideLunge";
import { sidePlank } from "./sidePlank";
import { sitUp } from "./sitUp";
import { squat } from "./squat";
import { squatJump } from "./squatJump";
import { standingKneeToElbow } from "./standingKneeToElbow";
import { sumoSquat } from "./sumoSquat";
import { supermanHold } from "./supermanHold";
import { wallSit } from "./wallSit";

/** To add an exercise, write its rule file and list it here. */
const ALL: Exercise[] = [
  squat,
  sumoSquat,
  forwardLunge,
  reverseLunge,
  sideLunge,
  squatJump,
  gluteBridge,
  sideLegRaise,
  calfRaise,
  wallSit,
  pushUp,
  kneePushUp,
  pikePushUp,
  shoulderTaps,
  armCircles,
  crunch,
  sitUp,
  legRaise,
  bicycleCrunch,
  birdDog,
  deadBug,
  plank,
  sidePlank,
  supermanHold,
  jumpingJack,
  highKnees,
  buttKicks,
  mountainClimber,
  burpee,
  standingKneeToElbow,
];

export const EXERCISES: ReadonlyMap<string, Exercise> = new Map(ALL.map((e) => [e.id, e]));
