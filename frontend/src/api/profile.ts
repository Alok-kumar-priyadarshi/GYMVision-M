import { getJson, nullIfMissing, sendJson } from "./client";

export interface ProfileInput {
  date_of_birth: string;
  sex: string;
  height_cm: number;
  weight_kg: number;
  goal: string;
  fitness_level: string;
  days_per_week: number;
  minutes_per_workout: number;
  avoid_areas: string[];
  health_confirmed: boolean;
}

export interface Profile extends ProfileInput {
  age: number;
  bmi: number;
}

export const getProfile = () => nullIfMissing(getJson<Profile>("profile", "/profile"));

export const saveProfile = (profile: ProfileInput) =>
  sendJson<Profile>("profile", "PUT", "/profile", profile);
