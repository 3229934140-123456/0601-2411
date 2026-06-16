import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TrainingRecord, RecordSet } from '../types';
import { generateId } from '../utils/date';
import { mockRecords } from '../mock/seedData';

interface RecordState {
  records: TrainingRecord[];
  selectedRecord: TrainingRecord | null;
  addRecord: (record: Omit<TrainingRecord, 'id' | 'createdAt'>) => void;
  updateRecord: (id: string, record: Partial<TrainingRecord>) => void;
  deleteRecord: (id: string) => void;
  addSet: (recordId: string, set: Omit<RecordSet, 'id'>) => void;
  updateSet: (recordId: string, setId: string, set: Partial<RecordSet>) => void;
  deleteSet: (recordId: string, setId: string) => void;
  getMemberRecords: (memberId: string) => TrainingRecord[];
  getLatestRecord: (memberId: string) => TrainingRecord | undefined;
  getOrCreateTodayRecord: (memberId: string, planId: string, trainingDate: string) => TrainingRecord;
}

export const useRecordStore = create<RecordState>()(
  persist(
    (set, get) => ({
      records: mockRecords,
      selectedRecord: null,
      
      addRecord: (record) => set((state) => ({
        records: [...state.records, {
          ...record,
          id: generateId(),
          createdAt: new Date().toISOString()
        }]
      })),
      
      updateRecord: (id, record) => set((state) => ({
        records: state.records.map(r => r.id === id ? { ...r, ...record } : r)
      })),
      
      deleteRecord: (id) => set((state) => ({
        records: state.records.filter(r => r.id !== id)
      })),
      
      addSet: (recordId, recordSet) => set((state) => ({
        records: state.records.map(r =>
          r.id === recordId
            ? { ...r, sets: [...r.sets, { ...recordSet, id: generateId() }] }
            : r
        )
      })),
      
      updateSet: (recordId, setId, recordSet) => set((state) => ({
        records: state.records.map(r =>
          r.id === recordId
            ? {
                ...r,
                sets: r.sets.map(s =>
                  s.id === setId ? { ...s, ...recordSet } : s
                )
              }
            : r
        )
      })),
      
      deleteSet: (recordId, setId) => set((state) => ({
        records: state.records.map(r =>
          r.id === recordId
            ? { ...r, sets: r.sets.filter(s => s.id !== setId) }
            : r
        )
      })),
      
      getMemberRecords: (memberId) => {
        return get().records
          .filter(r => r.memberId === memberId)
          .sort((a, b) => new Date(b.trainingDate).getTime() - new Date(a.trainingDate).getTime());
      },
      
      getLatestRecord: (memberId) => {
        return get().records
          .filter(r => r.memberId === memberId)
          .sort((a, b) => new Date(b.trainingDate).getTime() - new Date(a.trainingDate).getTime())[0];
      },
      
      getOrCreateTodayRecord: (memberId, planId, trainingDate) => {
        let record = get().records.find(
          r => r.memberId === memberId && r.trainingDate === trainingDate
        );
        
        if (!record) {
          const newRecord: TrainingRecord = {
            id: generateId(),
            memberId,
            planId,
            trainingDate,
            rpe: 0,
            notes: '',
            photos: [],
            sets: [],
            createdAt: new Date().toISOString()
          };
          set((state) => ({ records: [...state.records, newRecord] }));
          return newRecord;
        }
        
        return record;
      }
    }),
    { name: 'record-storage' }
  )
);
