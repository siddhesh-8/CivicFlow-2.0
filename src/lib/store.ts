import { create } from 'zustand';
import { AppView, User, UserRole } from '../types';
import { INITIAL_USERS } from './mockData';

export type { AppView };

export interface UserLocation {
  city: string;
  ward_id: string;
  ward_name: string;
  locality: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface AppState {
  // Current user & Auth
  currentUser: User;
  setCurrentUser: (user: User) => void;
  switchRole: (role: UserRole) => void;

  // Citizen Saved Location (for targeted notifications)
  userLocation: UserLocation;
  setUserLocation: (location: Partial<UserLocation>) => void;

  // View Navigation
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  selectedIssueId: string | null;
  setSelectedIssueId: (id: string | null) => void;

  // Filters & Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategoryFilter: string;
  setSelectedCategoryFilter: (category: string) => void;
  selectedStatusFilter: string;
  setSelectedStatusFilter: (status: string) => void;
  selectedWardFilter: string;
  setSelectedWardFilter: (ward: string) => void;

  // Alert Filters & Unread State
  selectedAlertCategory: string;
  setSelectedAlertCategory: (category: string) => void;
  selectedAlertStatus: string;
  setSelectedAlertStatus: (status: string) => void;
  unreadAlertsCount: number;
  setUnreadAlertsCount: (count: number) => void;

  // Toast Notifications
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;

  // Modals
  isAuthModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  isCreateAlertModalOpen: boolean;
  setCreateAlertModalOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentUser: INITIAL_USERS[0], // Default Citizen (Priya)
  setCurrentUser: (user) => set({ currentUser: user }),
  switchRole: (role) => {
    const matching = INITIAL_USERS.find(u => u.role === role) || {
      id: `user-demo-${role}`,
      name: `Demo ${role.replace('_', ' ').toUpperCase()}`,
      email: `${role}@civicflow.gov`,
      role: role,
      created_at: new Date().toISOString()
    };
    set({ currentUser: matching });
  },

  userLocation: {
    city: 'Central City',
    ward_id: 'ward-1',
    ward_name: 'Ward 1 - Central District',
    locality: '4th Ave & Oak Street Sector'
  },
  setUserLocation: (loc) => set((state) => ({ userLocation: { ...state.userLocation, ...loc } })),

  currentView: 'home',
  setCurrentView: (view) => set({ currentView: view }),
  selectedIssueId: null,
  setSelectedIssueId: (id) => set({ selectedIssueId: id }),

  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),
  selectedCategoryFilter: 'all',
  setSelectedCategoryFilter: (category) => set({ selectedCategoryFilter: category }),
  selectedStatusFilter: 'all',
  setSelectedStatusFilter: (status) => set({ selectedStatusFilter: status }),
  selectedWardFilter: 'all',
  setSelectedWardFilter: (ward) => set({ selectedWardFilter: ward }),

  selectedAlertCategory: 'all',
  setSelectedAlertCategory: (category) => set({ selectedAlertCategory: category }),
  selectedAlertStatus: 'active',
  setSelectedAlertStatus: (status) => set({ selectedAlertStatus: status }),
  unreadAlertsCount: 2,
  setUnreadAlertsCount: (count) => set({ unreadAlertsCount: count }),

  toasts: [],
  addToast: (toast) => set((state) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    const newToasts = [...state.toasts, { ...toast, id }];
    setTimeout(() => {
      set((st) => ({ toasts: st.toasts.filter((t) => t.id !== id) }));
    }, 4000);
    return { toasts: newToasts };
  }),
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  isAuthModalOpen: false,
  setAuthModalOpen: (open) => set({ isAuthModalOpen: open }),
  isCreateAlertModalOpen: false,
  setCreateAlertModalOpen: (open) => set({ isCreateAlertModalOpen: open })
}));
