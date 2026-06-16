import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Assessment } from '../types';
import { generateId } from '../utils/date';
import { mockAssessments } from '../mock/seedData';

interface AssessmentState {
  assessments: Assessment[];
  selectedAssessment: Assessment | null;
  addAssessment: (assessment: Omit<Assessment, 'id'>) => void;
  updateAssessment: (id: string, assessment: Partial<Assessment>) => void;
  deleteAssessment: (id: string) => void;
  getMemberAssessments: (memberId: string) => Assessment[];
  getLatestAssessment: (memberId: string) => Assessment | undefined;
  getUpcomingReminders: () => Assessment[];
}

export const useAssessmentStore = create<AssessmentState>()(
  persist(
    (set, get) => ({
      assessments: mockAssessments,
      selectedAssessment: null,
      
      addAssessment: (assessment) => set((state) => ({
        assessments: [...state.assessments, { ...assessment, id: generateId() }]
      })),
      
      updateAssessment: (id, assessment) => set((state) => ({
        assessments: state.assessments.map(a => a.id === id ? { ...a, ...assessment } : a)
      })),
      
      deleteAssessment: (id) => set((state) => ({
        assessments: state.assessments.filter(a => a.id !== id)
      })),
      
      getMemberAssessments: (memberId) => {
        return get().assessments
          .filter(a => a.memberId === memberId)
          .sort((a, b) => new Date(b.assessmentDate).getTime() - new Date(a.assessmentDate).getTime());
      },
      
      getLatestAssessment: (memberId) => {
        return get().assessments
          .filter(a => a.memberId === memberId)
          .sort((a, b) => new Date(b.assessmentDate).getTime() - new Date(a.assessmentDate).getTime())[0];
      },
      
      getUpcomingReminders: () => {
        const today = new Date();
        const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
        
        return get().assessments.filter(a => {
          const reminderDate = new Date(a.nextReminder);
          return reminderDate >= today && reminderDate <= nextWeek;
        });
      }
    }),
    { name: 'assessment-storage' }
  )
);
