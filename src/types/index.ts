export interface Member {
  id: string;
  name: string;
  phone: string;
  gender: 'male' | 'female';
  birthDate: string;
  height: number;
  avatar: string;
  goal: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  forbiddenExercises: string;
  remainingSessions: number;
  joinDate: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlanExercise {
  id: string;
  name: string;
  dayOfWeek: number;
  sets: number;
  repsRange: string;
  weight: number;
  intensity: 'low' | 'medium' | 'high';
  orderIndex: number;
  notes: string;
}

export interface TrainingPlan {
  id: string;
  memberId: string;
  weekStart: string;
  weekEnd: string;
  name: string;
  notes: string;
  exercises: PlanExercise[];
  createdAt: string;
}

export interface RecordSet {
  id: string;
  exerciseName: string;
  setNumber: number;
  actualWeight: number;
  actualReps: number;
  rpe: number;
  completed: boolean;
}

export interface TrainingRecord {
  id: string;
  memberId: string;
  planId: string;
  trainingDate: string;
  rpe: number;
  notes: string;
  photos: string[];
  sets: RecordSet[];
  createdAt: string;
}

export interface Assessment {
  id: string;
  memberId: string;
  assessmentDate: string;
  weight: number;
  bodyFat: number;
  muscleMass: number;
  bmi: number;
  chest: number;
  waist: number;
  hips: number;
  leftArm: number;
  rightArm: number;
  leftThigh: number;
  rightThigh: number;
  notes: string;
  nextReminder: string;
}

export interface Appointment {
  id: string;
  memberId: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'leave' | 'rescheduled';
  type: 'regular' | 'makeup';
  rescheduledFrom?: string;
  notes: string;
  createdAt: string;
}

export interface PlanTemplate {
  id: string;
  name: string;
  goalType: string;
  exercises: PlanExercise[];
  createdAt: string;
}

export type CalendarView = 'month' | 'week' | 'day';
