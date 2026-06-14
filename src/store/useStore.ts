import { create } from 'zustand';
import type { Answer, TimelineEvent, Photo, FamilyMember, QuestionCategory } from '@/types';
import { storage, generateId } from '@/utils/storage';
import { questions } from '@/data/questions';

interface AppState {
  answers: Answer[];
  timelineEvents: TimelineEvent[];
  photos: Photo[];
  familyMembers: FamilyMember[];
  currentCategory: QuestionCategory | 'all';

  setCategory: (category: QuestionCategory | 'all') => void;

  addAnswer: (answer: Omit<Answer, 'id' | 'createdAt'>) => void;
  updateAnswer: (id: string, updates: Partial<Answer>) => void;
  deleteAnswer: (id: string) => void;
  toggleFavorite: (id: string) => void;

  addTimelineEvent: (event: Omit<TimelineEvent, 'id'>) => void;
  updateTimelineEvent: (id: string, updates: Partial<TimelineEvent>) => void;
  deleteTimelineEvent: (id: string) => void;

  addPhoto: (photo: Omit<Photo, 'id' | 'createdAt'>) => void;
  updatePhoto: (id: string, updates: Partial<Photo>) => void;
  deletePhoto: (id: string) => void;

  addFamilyMember: (member: Omit<FamilyMember, 'id'>) => void;
  updateFamilyMember: (id: string, updates: Partial<FamilyMember>) => void;
  deleteFamilyMember: (id: string) => void;

  getUnassignedCount: () => { answers: number; events: number; photos: number };

  getQuestions: () => typeof questions;
}

export const useStore = create<AppState>((set, get) => ({
  answers: storage.get<Answer[]>('answers', []),
  timelineEvents: storage.get<TimelineEvent[]>('timelineEvents', []),
  photos: storage.get<Photo[]>('photos', []),
  familyMembers: storage.get<FamilyMember[]>('familyMembers', []),
  currentCategory: 'all',

  setCategory: (category) => set({ currentCategory: category }),

  addAnswer: (answer) => {
    const newAnswer: Answer = {
      ...answer,
      id: generateId(),
      createdAt: Date.now(),
    };
    set((state) => {
      const answers = [...state.answers, newAnswer];
      storage.set('answers', answers);
      return { answers };
    });
  },

  updateAnswer: (id, updates) => {
    set((state) => {
      const answers = state.answers.map((a) =>
        a.id === id ? { ...a, ...updates } : a
      );
      storage.set('answers', answers);
      return { answers };
    });
  },

  deleteAnswer: (id) => {
    set((state) => {
      const answers = state.answers.filter((a) => a.id !== id);
      storage.set('answers', answers);
      return { answers };
    });
  },

  toggleFavorite: (id) => {
    set((state) => {
      const answers = state.answers.map((a) =>
        a.id === id ? { ...a, favorite: !a.favorite } : a
      );
      storage.set('answers', answers);
      return { answers };
    });
  },

  addTimelineEvent: (event) => {
    const newEvent: TimelineEvent = {
      ...event,
      id: generateId(),
    };
    set((state) => {
      const timelineEvents = [...state.timelineEvents, newEvent].sort((a, b) =>
        a.year.localeCompare(b.year)
      );
      storage.set('timelineEvents', timelineEvents);
      return { timelineEvents };
    });
  },

  updateTimelineEvent: (id, updates) => {
    set((state) => {
      const timelineEvents = state.timelineEvents
        .map((e) => (e.id === id ? { ...e, ...updates } : e))
        .sort((a, b) => a.year.localeCompare(b.year));
      storage.set('timelineEvents', timelineEvents);
      return { timelineEvents };
    });
  },

  deleteTimelineEvent: (id) => {
    set((state) => {
      const timelineEvents = state.timelineEvents.filter((e) => e.id !== id);
      storage.set('timelineEvents', timelineEvents);
      return { timelineEvents };
    });
  },

  addPhoto: (photo) => {
    const newPhoto: Photo = {
      ...photo,
      id: generateId(),
      createdAt: Date.now(),
    };
    set((state) => {
      const photos = [newPhoto, ...state.photos];
      storage.set('photos', photos);
      return { photos };
    });
  },

  updatePhoto: (id, updates) => {
    set((state) => {
      const photos = state.photos.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      );
      storage.set('photos', photos);
      return { photos };
    });
  },

  deletePhoto: (id) => {
    set((state) => {
      const photos = state.photos.filter((p) => p.id !== id);
      storage.set('photos', photos);
      return { photos };
    });
  },

  addFamilyMember: (member) => {
    const newMember: FamilyMember = {
      ...member,
      id: generateId(),
    };
    set((state) => {
      const familyMembers = [...state.familyMembers, newMember];
      storage.set('familyMembers', familyMembers);
      return { familyMembers };
    });
  },

  updateFamilyMember: (id, updates) => {
    set((state) => {
      const familyMembers = state.familyMembers.map((m) =>
        m.id === id ? { ...m, ...updates } : m
      );
      storage.set('familyMembers', familyMembers);
      return { familyMembers };
    });
  },

  deleteFamilyMember: (id) => {
    set((state) => {
      const familyMembers = state.familyMembers.filter((m) => m.id !== id);
      const answers = state.answers.map((a) =>
        a.memberId === id ? { ...a, memberId: undefined } : a
      );
      const timelineEvents = state.timelineEvents.map((e) =>
        e.memberId === id ? { ...e, memberId: undefined } : e
      );
      const photos = state.photos.map((p) =>
        p.memberId === id ? { ...p, memberId: undefined } : p
      );
      storage.set('familyMembers', familyMembers);
      storage.set('answers', answers);
      storage.set('timelineEvents', timelineEvents);
      storage.set('photos', photos);
      return { familyMembers, answers, timelineEvents, photos };
    });
  },

  getUnassignedCount: () => {
    const state = get();
    return {
      answers: state.answers.filter((a) => !a.memberId).length,
      events: state.timelineEvents.filter((e) => !e.memberId).length,
      photos: state.photos.filter((p) => !p.memberId).length,
    };
  },

  getQuestions: () => questions,
}));
