import { authService } from "@/services/auth-service";
import { profileService } from "@/services/profile-service";
import { create } from "zustand";

type AuthStore = {
  isLoading: boolean;
  isAuthenticated: boolean;
  userId: string | null;
  email: string | null;
  profileId: string | null;
  profileComplete: boolean;
  error: string | null;

  // Actions
  initializeAuth: () => Promise<void>;
  signUp: (email: string, password: string) => Promise<boolean>;
  signIn: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  clearError: () => void;
  setProfileComplete: (complete: boolean) => void;
};

export const useAuthStore = create<AuthStore>((set) => ({
  isLoading: true,
  isAuthenticated: false,
  userId: null,
  email: null,
  profileId: null,
  profileComplete: false,
  error: null,

  initializeAuth: async () => {
    set({ isLoading: true });
    try {
      const session = await authService.getSession();

      if (session?.user) {
        // Check if profile is complete
        const profileRes = await profileService.getProfile(session.user.id);
        const hasProfile = profileRes.data && profileRes.data.nickname;

        set({
          isAuthenticated: true,
          userId: session.user.id,
          email: session.user.email || null,
          profileId: session.user.id,
          profileComplete: !!hasProfile,
        });
      } else {
        set({
          isAuthenticated: false,
          userId: null,
          email: null,
          profileId: null,
          profileComplete: false,
        });
      }
    } catch (err) {
      console.error("Auth initialization error:", err);
      set({
        isAuthenticated: false,
        userId: null,
        email: null,
        profileId: null,
        profileComplete: false,
      });
    } finally {
      set({ isLoading: false });
    }
  },

  signUp: async (email: string, password: string): Promise<boolean> => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.signUp(email, password);

      if (response.success) {
        // Get the new session
        const session = await authService.getSession();
        if (session?.user) {
          set({
            isAuthenticated: true,
            userId: session.user.id,
            email: session.user.email || null,
            profileId: session.user.id,
            profileComplete: false,
          });
          return true;
        }
        return false;
      } else {
        set({ error: response.error || "Sign up failed" });
        return false;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      set({ error: errorMessage });
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  signIn: async (email: string, password: string): Promise<boolean> => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.signIn(email, password);

      if (response.success) {
        const session = await authService.getSession();
        if (session?.user) {
          const profileRes = await profileService.getProfile(session.user.id);
          const hasProfile = profileRes.data && profileRes.data.nickname;

          set({
            isAuthenticated: true,
            userId: session.user.id,
            email: session.user.email || null,
            profileId: session.user.id,
            profileComplete: !!hasProfile,
          });
          return true;
        }
        return false;
      } else {
        set({ error: response.error || "Sign in failed" });
        return false;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      set({ error: errorMessage });
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  signOut: async () => {
    set({ isLoading: true });
    try {
      await authService.signOut();
      set({
        isAuthenticated: false,
        userId: null,
        email: null,
        profileId: null,
        profileComplete: false,
        error: null,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      set({ error: errorMessage });
    } finally {
      set({ isLoading: false });
    }
  },

  clearError: () => {
    set({ error: null });
  },

  setProfileComplete: (complete: boolean) => {
    set({ profileComplete: complete });
  },
}));
