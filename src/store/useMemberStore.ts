import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Member } from '../types';
import { generateId } from '../utils/date';
import { mockMembers } from '../mock/seedData';

interface MemberState {
  members: Member[];
  selectedMember: Member | null;
  searchQuery: string;
  filterLevel: string;
  addMember: (member: Omit<Member, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateMember: (id: string, member: Partial<Member>) => void;
  deleteMember: (id: string) => void;
  setSelectedMember: (member: Member | null) => void;
  setSearchQuery: (query: string) => void;
  setFilterLevel: (level: string) => void;
  getFilteredMembers: () => Member[];
}

export const useMemberStore = create<MemberState>()(
  persist(
    (set, get) => ({
      members: mockMembers,
      selectedMember: null,
      searchQuery: '',
      filterLevel: 'all',
      
      addMember: (member) => set((state) => ({
        members: [...state.members, {
          ...member,
          id: generateId(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }]
      })),
      
      updateMember: (id, member) => set((state) => ({
        members: state.members.map(m => 
          m.id === id ? { ...m, ...member, updatedAt: new Date().toISOString() } : m
        ),
        selectedMember: state.selectedMember?.id === id 
          ? { ...state.selectedMember, ...member, updatedAt: new Date().toISOString() }
          : state.selectedMember
      })),
      
      deleteMember: (id) => set((state) => ({
        members: state.members.filter(m => m.id !== id),
        selectedMember: state.selectedMember?.id === id ? null : state.selectedMember
      })),
      
      setSelectedMember: (member) => set({ selectedMember: member }),
      
      setSearchQuery: (query) => set({ searchQuery: query }),
      
      setFilterLevel: (level) => set({ filterLevel: level }),
      
      getFilteredMembers: () => {
        const { members, searchQuery, filterLevel } = get();
        return members.filter(m => {
          const matchesSearch = m.name.includes(searchQuery) || m.phone.includes(searchQuery);
          const matchesLevel = filterLevel === 'all' || m.level === filterLevel;
          return matchesSearch && matchesLevel;
        });
      }
    }),
    { name: 'member-storage' }
  )
);
