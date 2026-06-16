import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TrainingPlan, PlanExercise, PlanTemplate } from '../types';
import { generateId, formatDate, getWeekStart, getWeekEnd } from '../utils/date';
import { mockPlans, mockTemplates } from '../mock/seedData';

interface PlanState {
  plans: TrainingPlan[];
  templates: PlanTemplate[];
  selectedPlan: TrainingPlan | null;
  addPlan: (plan: Omit<TrainingPlan, 'id' | 'createdAt'>) => void;
  updatePlan: (id: string, plan: Partial<TrainingPlan>) => void;
  deletePlan: (id: string) => void;
  addExercise: (planId: string, exercise: Omit<PlanExercise, 'id'>) => void;
  updateExercise: (planId: string, exerciseId: string, exercise: Partial<PlanExercise>) => void;
  deleteExercise: (planId: string, exerciseId: string) => void;
  getOrCreateCurrentWeekPlan: (memberId: string) => TrainingPlan;
  copyTemplateToPlan: (templateId: string, planId: string) => void;
  savePlanAsTemplate: (planId: string, name: string, goalType: string) => void;
  addTemplate: (template: Omit<PlanTemplate, 'id' | 'createdAt'>) => void;
  deleteTemplate: (templateId: string) => void;
}

export const usePlanStore = create<PlanState>()(
  persist(
    (set, get) => ({
      plans: mockPlans,
      templates: mockTemplates,
      selectedPlan: null,
      
      addPlan: (plan) => set((state) => ({
        plans: [...state.plans, {
          ...plan,
          id: generateId(),
          createdAt: new Date().toISOString()
        }]
      })),
      
      updatePlan: (id, plan) => set((state) => ({
        plans: state.plans.map(p => p.id === id ? { ...p, ...plan } : p)
      })),
      
      deletePlan: (id) => set((state) => ({
        plans: state.plans.filter(p => p.id !== id)
      })),
      
      addExercise: (planId, exercise) => set((state) => ({
        plans: state.plans.map(p => 
          p.id === planId 
            ? { ...p, exercises: [...p.exercises, { ...exercise, id: generateId() }] }
            : p
        )
      })),
      
      updateExercise: (planId, exerciseId, exercise) => set((state) => ({
        plans: state.plans.map(p => 
          p.id === planId
            ? {
                ...p,
                exercises: p.exercises.map(e =>
                  e.id === exerciseId ? { ...e, ...exercise } : e
                )
              }
            : p
        )
      })),
      
      deleteExercise: (planId, exerciseId) => set((state) => ({
        plans: state.plans.map(p =>
          p.id === planId
            ? { ...p, exercises: p.exercises.filter(e => e.id !== exerciseId) }
            : p
        )
      })),
      
      getOrCreateCurrentWeekPlan: (memberId) => {
        const weekStart = formatDate(getWeekStart());
        const weekEnd = formatDate(getWeekEnd());
        
        let plan = get().plans.find(
          p => p.memberId === memberId && p.weekStart === weekStart
        );
        
        if (!plan) {
          const newPlan: TrainingPlan = {
            id: generateId(),
            memberId,
            weekStart,
            weekEnd,
            name: '本周训练计划',
            notes: '',
            exercises: [],
            createdAt: new Date().toISOString()
          };
          set((state) => ({ plans: [...state.plans, newPlan] }));
          return newPlan;
        }
        
        return plan;
      },
      
      copyTemplateToPlan: (templateId, planId) => {
        const template = get().templates.find(t => t.id === templateId);
        if (!template) return;
        
        set((state) => ({
          plans: state.plans.map(p =>
            p.id === planId
              ? {
                  ...p,
                  exercises: [
                    ...p.exercises,
                    ...template.exercises.map(e => ({ ...e, id: generateId() }))
                  ]
                }
              : p
          )
        }));
      },
      
      savePlanAsTemplate: (planId, name, goalType) => {
        const plan = get().plans.find(p => p.id === planId);
        if (!plan) return;
        
        const newTemplate: PlanTemplate = {
          id: generateId(),
          name,
          goalType,
          exercises: plan.exercises.map(e => ({ ...e, id: generateId() })),
          createdAt: new Date().toISOString()
        };
        
        set((state) => ({ templates: [...state.templates, newTemplate] }));
      },
      
      addTemplate: (template) => set((state) => ({
        templates: [...state.templates, {
          ...template,
          id: generateId(),
          createdAt: new Date().toISOString()
        }]
      })),
      
      deleteTemplate: (templateId) => set((state) => ({
        templates: state.templates.filter(t => t.id !== templateId)
      }))
    }),
    { name: 'plan-storage' }
  )
);
