import { Exercise } from "./workout-api-client";

export interface FormValues {
  date: string;
  exercises: Exercise[];
  exerciseReferences: Exercise[];
  // Metadata
  _exists: boolean;
}
