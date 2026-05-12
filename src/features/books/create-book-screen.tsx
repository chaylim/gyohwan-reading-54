import { createBook } from "@/services/book-service";
import { profileService } from "@/services/profile-service";
import { useAuthStore } from "@/store/auth-store";
import { BookCondition } from "@/types/domain";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function CreateBookScreen() {
  const router = useRouter();
  const { userId } = useAuthStore();
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [publisher, setPublisher] = useState("");
  const [description, setDescription] = useState("");
  const [exchangeReason, setExchangeReason] = useState("");
  const [bookCondition, setBookCondition] = useState<BookCondition>("good");
  const [annotationAllowed, setAnnotationAllowed] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [regionCode, setRegionCode] = useState<string | null>(null);
  const [regionLabel, setRegionLabel] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // Fetch user's profile to get region
  useEffect(() => {
    const loadUserProfile = async () => {
      if (!userId) {
        setError("사용자 정보를 찾을 수 없습니다");
        setIsInitializing(false);
        return;
      }

      try {
        const profileRes = await profileService.getProfile(userId);
        if (profileRes.success && profileRes.data) {
          setRegionCode(profileRes.data.region_code);
          setRegionLabel(profileRes.data.region_label);
        } else {
          setError("프로필 정보를 로드할 수 없습니다");
        }
      } catch (err) {
        console.error("Error loading profile:", err);
        setError("프로필 정보 로드 실패");
      } finally {
        setIsInitializing(false);
      }
    };

    loadUserProfile();
  }, [userId]);

  const handleConditionChange = (condition: BookCondition) => {
    setBookCondition(condition);
  };

  const handleSubmit = async () => {
    setError(null);

    // Validation
    if (!title.trim()) {
      setError("제목을 입력해주세요");
      return;
    }
    if (!author.trim()) {
      setError("작가를 입력해주세요");
      return;
    }
    if (!userId) {
      setError("사용자 정보를 찾을 수 없습니다");
      return;
    }
    if (!regionCode || !regionLabel) {
      setError("지역 정보를 찾을 수 없습니다");
      return;
    }

    setIsLoading(true);
    try {
      await createBook({
        owner_id: userId,
        title: title.trim(),
        author: author.trim(),
        publisher: publisher.trim() || undefined,
        description: description.trim() || undefined,
        exchange_reason: exchangeReason.trim() || undefined,
        book_condition: bookCondition,
        annotation_allowed: annotationAllowed,
        region_code: regionCode,
        region_label: regionLabel,
      });

      // Success - navigate back to my books
      router.back();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "책 등록 실패";
      setError(errorMessage);
      console.error("Error creating book:", err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isInitializing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.spinnerContainer}>
          <ActivityIndicator size="large" color="#0066cc" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.cancelButton}>취소</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>책 등록</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Title Input */}
        <View style={styles.section}>
          <Text style={styles.label}>제목 *</Text>
          <TextInput
            style={styles.input}
            placeholder="책 제목을 입력해주세요"
            placeholderTextColor="#999"
            value={title}
            onChangeText={setTitle}
            editable={!isLoading}
          />
        </View>

        {/* Author Input */}
        <View style={styles.section}>
          <Text style={styles.label}>작가 *</Text>
          <TextInput
            style={styles.input}
            placeholder="작가명을 입력해주세요"
            placeholderTextColor="#999"
            value={author}
            onChangeText={setAuthor}
            editable={!isLoading}
          />
        </View>

        <View style={styles.section}>
            <Text style={styles.label}>출판사 (선택)</Text>
            <TextInput
                style={styles.input}
                placeholder="출판사를 입력해주세요"
                placeholderTextColor="#999"
                value={publisher}
                onChangeText={setPublisher}
                editable={!isLoading}
            />
        </View>

        {/* Description Input */}
        <View style={styles.section}>
          <Text style={styles.label}>설명 (선택)</Text>
          <TextInput
            style={[styles.input, styles.descriptionInput]}
            placeholder="책에 대한 간단한 설명을 작성해주세요"
            placeholderTextColor="#999"
            value={description}
            onChangeText={setDescription}
            editable={!isLoading}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            maxLength={500}
          />
          <Text style={styles.helperText}>{description.length}/500</Text>
        </View>

        {/* Exchange Reason */}
        <View style={styles.section}>
          <Text style={styles.label}>교환 사유 (선택)</Text>
          <TextInput
            style={styles.input}
            placeholder="왜 이 책을 교환하려고 하나요?"
            placeholderTextColor="#999"
            value={exchangeReason}
            onChangeText={setExchangeReason}
            editable={!isLoading}
            maxLength={200}
          />
          <Text style={styles.helperText}>{exchangeReason.length}/200</Text>
        </View>

        {/* Book Condition */}
        <View style={styles.section}>
          <Text style={styles.label}>책 상태 *</Text>
          <View style={styles.conditionContainer}>
            {(["new", "good", "fair"] as const).map((condition) => (
              <TouchableOpacity
                key={condition}
                style={[
                  styles.conditionButton,
                  bookCondition === condition && styles.conditionButtonActive,
                ]}
                onPress={() => handleConditionChange(condition)}
                disabled={isLoading}
              >
                <Text
                  style={[
                    styles.conditionButtonText,
                    bookCondition === condition &&
                      styles.conditionButtonTextActive,
                  ]}
                >
                  {condition === "new"
                    ? "새 상태"
                    : condition === "good"
                      ? "좋음"
                      : "보통"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Annotation Allowed */}
        <View style={styles.section}>
          <View style={styles.switchContainer}>
            <View>
              <Text style={styles.label}>주석 허용</Text>
              <Text style={styles.helperText}>
                책에 밑줄, 메모 등이 가능한가요?
              </Text>
            </View>
            <Switch
              value={annotationAllowed}
              onValueChange={setAnnotationAllowed}
              disabled={isLoading}
              trackColor={{ false: "#ddd", true: "#81c784" }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* Region Info */}
        <View style={styles.section}>
          <Text style={styles.label}>활동 지역</Text>
          <View style={styles.regionInfo}>
            <Text style={styles.regionLabel}>{regionLabel || "로딩 중..."}</Text>
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>책 등록하기</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
  },
  cancelButton: {
    fontSize: 16,
    color: "#0066cc",
    fontWeight: "600",
  },
  spinnerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingBottom: 32,
  },
  errorContainer: {
    backgroundColor: "#ffe6e6",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: "#cc0000",
    fontSize: 14,
    fontWeight: "500",
  },
  section: {
    marginBottom: 20,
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
    fontSize: 14,
    backgroundColor: "#fff",
    color: "#000",
  },
  descriptionInput: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  helperText: {
    fontSize: 12,
    color: "#999",
    marginTop: 6,
  },
  conditionContainer: {
    flexDirection: "row",
    gap: 8,
  },
  conditionButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    backgroundColor: "#fff",
    alignItems: "center",
  },
  conditionButtonActive: {
    backgroundColor: "#0066cc",
    borderColor: "#0066cc",
  },
  conditionButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666",
  },
  conditionButtonTextActive: {
    color: "#fff",
  },
  switchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  regionInfo: {
    backgroundColor: "#e6f0ff",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },
  regionLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0066cc",
  },
  submitButton: {
    backgroundColor: "#0066cc",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
