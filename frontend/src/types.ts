import { Exercise, Workout } from "./workout-api-client";

export interface FormValues {
  workouts: Workout[];
  exerciseReferences: Exercise[];
}
