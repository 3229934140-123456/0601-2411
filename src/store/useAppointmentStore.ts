import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Appointment, CalendarView } from '../types';
import { generateId, timeToMinutes } from '../utils/date';
import { mockAppointments } from '../mock/seedData';

interface AppointmentState {
  appointments: Appointment[];
  selectedAppointment: Appointment | null;
  calendarView: CalendarView;
  currentDate: string;
  addAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt'>) => void;
  updateAppointment: (id: string, appointment: Partial<Appointment>) => void;
  deleteAppointment: (id: string) => void;
  checkConflict: (appointment: Omit<Appointment, 'id' | 'createdAt'>, excludeId?: string) => boolean;
  setSelectedAppointment: (appointment: Appointment | null) => void;
  setCalendarView: (view: CalendarView) => void;
  setCurrentDate: (date: string) => void;
  getDayAppointments: (date: string) => Appointment[];
  getMemberAppointments: (memberId: string) => Appointment[];
  markLeave: (id: string) => void;
  markMakeup: (originalId: string, newDate: string, newStartTime: string, newEndTime: string) => void;
}

export const useAppointmentStore = create<AppointmentState>()(
  persist(
    (set, get) => ({
      appointments: mockAppointments,
      selectedAppointment: null,
      calendarView: 'week',
      currentDate: new Date().toISOString().split('T')[0],
      
      addAppointment: (appointment) => {
        if (get().checkConflict(appointment)) {
          throw new Error('时间冲突');
        }
        set((state) => ({
          appointments: [...state.appointments, {
            ...appointment,
            id: generateId(),
            createdAt: new Date().toISOString()
          }]
        }));
      },
      
      updateAppointment: (id, appointment) => {
        const existing = get().appointments.find(a => a.id === id);
        if (existing && appointment.startTime && appointment.endTime && appointment.appointmentDate) {
          const checkAppt = { ...existing, ...appointment };
          if (get().checkConflict(checkAppt, id)) {
            throw new Error('时间冲突');
          }
        }
        set((state) => ({
          appointments: state.appointments.map(a => a.id === id ? { ...a, ...appointment } : a)
        }));
      },
      
      deleteAppointment: (id) => set((state) => ({
        appointments: state.appointments.filter(a => a.id !== id)
      })),
      
      checkConflict: (appointment, excludeId) => {
        return get().appointments.some(apt => {
          if (apt.id === excludeId) return false;
          if (apt.status === 'cancelled') return false;
          if (apt.appointmentDate !== appointment.appointmentDate) return false;
          
          const newStart = timeToMinutes(appointment.startTime);
          const newEnd = timeToMinutes(appointment.endTime);
          const aptStart = timeToMinutes(apt.startTime);
          const aptEnd = timeToMinutes(apt.endTime);
          
          return !(newEnd <= aptStart || newStart >= aptEnd);
        });
      },
      
      setSelectedAppointment: (appointment) => set({ selectedAppointment: appointment }),
      
      setCalendarView: (view) => set({ calendarView: view }),
      
      setCurrentDate: (date) => set({ currentDate: date }),
      
      getDayAppointments: (date) => {
        return get().appointments
          .filter(a => a.appointmentDate === date && a.status !== 'cancelled')
          .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
      },
      
      getMemberAppointments: (memberId) => {
        return get().appointments
          .filter(a => a.memberId === memberId)
          .sort((a, b) => new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime());
      },
      
      markLeave: (id) => set((state) => ({
        appointments: state.appointments.map(a =>
          a.id === id ? { ...a, status: 'leave' } : a
        )
      })),
      
      markMakeup: (originalId, newDate, newStartTime, newEndTime) => {
        const original = get().appointments.find(a => a.id === originalId);
        if (!original) return;
        
        const newAppointment: Omit<Appointment, 'id' | 'createdAt'> = {
          memberId: original.memberId,
          appointmentDate: newDate,
          startTime: newStartTime,
          endTime: newEndTime,
          status: 'scheduled',
          type: 'makeup',
          rescheduledFrom: originalId,
          notes: original.notes
        };
        
        if (get().checkConflict(newAppointment)) {
          throw new Error('补课时间冲突');
        }
        
        set((state) => ({
          appointments: [
            ...state.appointments.map(a =>
              a.id === originalId ? { ...a, status: 'rescheduled' as const } : a
            ),
            {
              ...newAppointment,
              id: generateId(),
              createdAt: new Date().toISOString()
            }
          ]
        }));
      }
    }),
    { name: 'appointment-storage' }
  )
);
