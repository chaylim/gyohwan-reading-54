import { supabase } from "@/lib/supabase";
import { Profile } from "@/types/domain";

export type ProfileResponse = {
  success: boolean;
  data?: Profile;
  message?: string;
  error?: string;
};

export const profileService = {
  /**
   * Get user profile by ID
   */
  async getProfile(userId: string): Promise<ProfileResponse> {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error && error.code !== "PGRST116") {
        // PGRST116 = no rows found
        return { success: false, error: error.message };
      }

      if (!data) {
        // Profile doesn't exist yet
        return { success: true, data: undefined };
      }

      return { success: true, data };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      return { success: false, error: errorMessage };
    }
  },

  /**
   * Upsert user profile (create or update)
   */
  async upsertProfile(
    userId: string,
    profile: Partial<Profile>
  ): Promise<ProfileResponse> {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .upsert(
          {
            id: userId,
            email: profile.email,
            nickname: profile.nickname,
            region_code: profile.region_code,
            region_label: profile.region_label,
            bio: profile.bio || null,
            avatar_url: profile.avatar_url || null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        )
        .select()
        .single();

      if (error) {
        return { success: false, error: error.message };
      }

      return {
        success: true,
        data,
        message: "Profile saved successfully",
      };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      return { success: false, error: errorMessage };
    }
  },
};
