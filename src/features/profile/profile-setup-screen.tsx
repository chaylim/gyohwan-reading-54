import { profileService } from "@/services/profile-service";
import { useAuthStore } from "@/store/auth-store";
import { REGION_OPTIONS } from "@/types/domain";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
    ActivityIndicator,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function ProfileSetupScreen() {
  const router = useRouter();
  const { userId, email, setProfileComplete } = useAuthStore();

  const [nickname, setNickname] = useState("");
  const [bio, setBio] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedRegionOption = REGION_OPTIONS.find(
    (r) => r.code === selectedRegion
  );

  const handleSaveProfile = async () => {
    setError("");

    // Validation
    if (!nickname.trim()) {
      setError("Nickname is required");
      return;
    }
    if (!selectedRegion) {
      setError("Region selection is required");
      return;
    }

    if (!userId) {
      setError("User not found");
      return;
    }

    setIsLoading(true);
    try {
      const result = await profileService.upsertProfile(userId, {
        id: userId,
        email: email || undefined,
        nickname: nickname.trim(),
        region_code: selectedRegion,
        region_label: selectedRegionOption?.label || "",
        bio: bio.trim() || null,
      });

      if (result.success) {
        setProfileComplete(true);
        router.replace("/");
      } else {
        setError(result.error || "Failed to save profile");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>프로필 설정</Text>
          <Text style={styles.subtitle}>기본 정보를 입력해주세요</Text>
        </View>

        <View style={styles.formContainer}>
          {/* Nickname Input */}
          <View style={styles.section}>
            <Text style={styles.label}>닉네임 *</Text>
            <TextInput
              style={styles.input}
              placeholder="닉네임을 입력해주세요"
              placeholderTextColor="#999"
              value={nickname}
              onChangeText={setNickname}
              editable={!isLoading}
              maxLength={20}
            />
            <Text style={styles.helperText}>{nickname.length}/20</Text>
          </View>

          {/* Bio Input */}
          <View style={styles.section}>
            <Text style={styles.label}>자기소개 (선택)</Text>
            <TextInput
              style={[styles.input, styles.bioInput]}
              placeholder="자신에 대해 간단히 소개해주세요"
              placeholderTextColor="#999"
              value={bio}
              onChangeText={setBio}
              editable={!isLoading}
              maxLength={150}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            <Text style={styles.helperText}>{bio.length}/150</Text>
          </View>

          {/* Region Selection */}
          <View style={styles.section}>
            <Text style={styles.label}>활동 지역 *</Text>
            <View style={styles.regionGrid}>
              {REGION_OPTIONS.map((region) => (
                <TouchableOpacity
                  key={region.code}
                  style={[
                    styles.regionButton,
                    selectedRegion === region.code && styles.regionButtonActive,
                  ]}
                  onPress={() => setSelectedRegion(region.code)}
                  disabled={isLoading}
                >
                  <Text
                    style={[
                      styles.regionButtonText,
                      selectedRegion === region.code &&
                        styles.regionButtonTextActive,
                    ]}
                  >
                    {region.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Error Message */}
          {error && <Text style={styles.error}>{error}</Text>}

          {/* Save Button */}
          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleSaveProfile}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>프로필 저장</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9",
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 32,
    marginTop: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#000",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
  },
  formContainer: {
    width: "100%",
    gap: 24,
  },
  section: {
    width: "100%",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#fff",
    color: "#000",
  },
  bioInput: {
    minHeight: 100,
    paddingTop: 12,
  },
  helperText: {
    fontSize: 12,
    color: "#999",
    marginTop: 6,
    textAlign: "right",
  },
  regionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  regionButton: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
    width: "48%",
  },
  regionButtonActive: {
    backgroundColor: "#000",
    borderColor: "#000",
  },
  regionButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666",
    textAlign: "center",
  },
  regionButtonTextActive: {
    color: "#fff",
  },
  button: {
    backgroundColor: "#000",
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  error: {
    color: "#dc2626",
    fontSize: 14,
    backgroundColor: "#fee2e2",
    borderRadius: 6,
    padding: 10,
  },
});
