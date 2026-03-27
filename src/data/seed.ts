export const KG_EXERCISES = ["Dumbbell Pullover"];

export const getUnit = (exercise: string) => KG_EXERCISES.includes(exercise) ? "kg" : "lbs";

export const EXERCISES = [
  "Leg Extension",
  "Dumbbell Pullover",
  "Machine Chest Press",
  "Lat Pull Down",
  "Machine Seated Row",
  "Machine Shoulder Press",
  "Barbell Curl",
  "Triceps Press Down",
];

export type SetData = { w: number; r: number };
export type ExerciseEntry = { exercise: string; sets: SetData[] };
export type DayLog = Record<string, ExerciseEntry[]>;

export type SleepLog = Record<string, number>;

export const SLEEP_SEED: SleepLog = {
  "2026-03-17": 4,
  "2026-03-19": 5.5,
  "2026-03-23": 6,
  "2026-03-24": 7,
  "2026-03-25": 5,
};

export const SEED: DayLog = {
  "2026-03-17": [
    { exercise: "Leg Extension", sets: [{ w: 35, r: 10 }, { w: 40, r: 10 }, { w: 40, r: 10 }] },
    { exercise: "Dumbbell Pullover", sets: [{ w: 7.5, r: 10 }, { w: 7.5, r: 10 }, { w: 10, r: 8 }] },
    { exercise: "Machine Chest Press", sets: [{ w: 50, r: 10 }, { w: 60, r: 10 }, { w: 70, r: 9 }] },
    { exercise: "Lat Pull Down", sets: [{ w: 50, r: 10 }, { w: 60, r: 10 }, { w: 80, r: 6 }] },
    { exercise: "Machine Seated Row", sets: [{ w: 40, r: 10 }, { w: 40, r: 10 }, { w: 45, r: 10 }] },
    { exercise: "Machine Shoulder Press", sets: [{ w: 45, r: 10 }, { w: 45, r: 10 }, { w: 50, r: 6 }] },
    { exercise: "Triceps Press Down", sets: [{ w: 60, r: 10 }, { w: 70, r: 6 }, { w: 70, r: 6 }] },
  ],
  "2026-03-19": [
    { exercise: "Leg Extension", sets: [{ w: 40, r: 10 }, { w: 45, r: 10 }, { w: 50, r: 8 }] },
    { exercise: "Dumbbell Pullover", sets: [{ w: 7.5, r: 10 }, { w: 7.5, r: 10 }, { w: 10, r: 10 }] },
    { exercise: "Machine Chest Press", sets: [{ w: 60, r: 10 }, { w: 60, r: 10 }, { w: 70, r: 10 }] },
    { exercise: "Lat Pull Down", sets: [{ w: 60, r: 10 }, { w: 70, r: 10 }, { w: 80, r: 6 }] },
    { exercise: "Machine Seated Row", sets: [{ w: 40, r: 10 }, { w: 45, r: 10 }, { w: 50, r: 10 }] },
    { exercise: "Machine Shoulder Press", sets: [{ w: 35, r: 10 }, { w: 40, r: 10 }, { w: 50, r: 7 }] },
    { exercise: "Barbell Curl", sets: [{ w: 5, r: 8 }, { w: 5, r: 8 }, { w: 7.5, r: 4 }] },
    { exercise: "Triceps Press Down", sets: [{ w: 60, r: 10 }, { w: 70, r: 10 }, { w: 80, r: 6 }] },
  ],
  "2026-03-23": [
    { exercise: "Leg Extension", sets: [{ w: 45, r: 10 }, { w: 45, r: 10 }, { w: 50, r: 10 }] },
    { exercise: "Dumbbell Pullover", sets: [{ w: 7.5, r: 10 }, { w: 10, r: 10 }, { w: 10, r: 10 }] },
    { exercise: "Machine Chest Press", sets: [{ w: 60, r: 10 }, { w: 70, r: 10 }, { w: 70, r: 10 }] },
    { exercise: "Lat Pull Down", sets: [{ w: 60, r: 10 }, { w: 70, r: 10 }, { w: 70, r: 10 }] },
    { exercise: "Machine Seated Row", sets: [{ w: 40, r: 10 }, { w: 50, r: 8 }, { w: 50, r: 8 }] },
    { exercise: "Machine Shoulder Press", sets: [{ w: 35, r: 10 }, { w: 40, r: 10 }, { w: 50, r: 8 }] },
    { exercise: "Barbell Curl", sets: [{ w: 2.5, r: 10 }, { w: 2.5, r: 10 }, { w: 2.5, r: 10 }] },
    { exercise: "Triceps Press Down", sets: [{ w: 60, r: 10 }, { w: 70, r: 10 }, { w: 80, r: 8 }] },
  ],
  "2026-03-26": [
    { exercise: "Leg Extension", sets: [{ w: 45, r: 10 }, { w: 50, r: 10 }, { w: 50, r: 10 }] },
    { exercise: "Dumbbell Pullover", sets: [{ w: 7.5, r: 10 }, { w: 10, r: 10 }, { w: 10, r: 10 }] },
    { exercise: "Machine Chest Press", sets: [{ w: 50, r: 10 }, { w: 70, r: 10 }, { w: 90, r: 10 }] },
    { exercise: "Lat Pull Down", sets: [{ w: 60, r: 10 }, { w: 70, r: 10 }, { w: 80, r: 10 }] },
    { exercise: "Machine Seated Row", sets: [{ w: 40, r: 10 }, { w: 50, r: 10 }, { w: 50, r: 8 }] },
    { exercise: "Machine Shoulder Press", sets: [{ w: 35, r: 10 }, { w: 45, r: 10 }, { w: 50, r: 8 }] },
    { exercise: "Barbell Curl", sets: [{ w: 2.5, r: 10 }, { w: 2.5, r: 10 }, { w: 2.5, r: 10 }] },
    { exercise: "Triceps Press Down", sets: [{ w: 60, r: 10 }, { w: 70, r: 10 }, { w: 80, r: 8 }] },
  ],
};
