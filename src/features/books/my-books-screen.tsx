import { getMyBooks } from "@/services/book-service";
import { useAuthStore } from "@/store/auth-store";
import type { Book, BookCondition } from "@/types/domain";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter, type Href } from "expo-router";
import React, { useCallback, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const BOOK_CONDITIONS: Record<BookCondition, string> = {
  new: "새 상태",
  good: "좋음",
  fair: "보통",
};

export default function MyBooksScreen() {
  const router = useRouter();
  const { userId } = useAuthStore();

  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBooks = useCallback(async () => {
    if (!userId) {
      setError("사용자 정보를 찾을 수 없습니다.");
      setIsLoading(false);
      return;
    }

    try {
      setError(null);
      const myBooks = await getMyBooks(userId);
      setBooks(myBooks);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "책 목록을 불러오지 못했습니다.";
      setError(errorMessage);
      console.error("Error loading books:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      loadBooks();
    }, [loadBooks])
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadBooks();
  };

  const handleCreateBook = () => {
    router.push("/create-book" as Href);
  };

  const renderBookItem = ({ item }: { item: Book }) => {
    return (
      <View style={styles.bookCard}>
        <View style={styles.bookHeader}>
          <View style={styles.bookInfo}>
            <Text style={styles.bookTitle} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={styles.bookAuthor} numberOfLines={1}>
              {item.author}
            </Text>
          </View>

          <View style={styles.conditionBadge}>
            <Text style={styles.conditionText}>
              {BOOK_CONDITIONS[item.book_condition]}
            </Text>
          </View>
        </View>

        {item.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {item.description}
          </Text>
        ) : null}

        <View style={styles.bookFooter}>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>상태</Text>
            <Text style={styles.metaValue}>{item.status}</Text>
          </View>

          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>지역</Text>
            <Text style={styles.metaValue}>{item.region_label}</Text>
          </View>

          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>메모</Text>
            <Text style={styles.metaValue}>
              {item.annotation_allowed ? "허용" : "비허용"}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>아직 등록한 책이 없어요</Text>
        <Text style={styles.emptySubtitle}>
          첫 번째 교환용 책을 등록해보세요.
        </Text>

        <TouchableOpacity style={styles.primaryButton} onPress={handleCreateBook}>
          <Text style={styles.primaryButtonText}>책 등록하기</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>내 책</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleCreateBook}>
          <Text style={styles.addButtonText}>+ 등록</Text>
        </TouchableOpacity>
      </View>

      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={handleRefresh}>
            <Text style={styles.retryText}>다시 시도</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <FlatList
        data={books}
        keyExtractor={(item) => item.id}
        renderItem={renderBookItem}
        contentContainerStyle={[
          styles.listContent,
          books.length === 0 ? styles.listContentEmpty : null,
        ]}
        ListEmptyComponent={!error ? renderEmptyState : null}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eeeeee",
    backgroundColor: "#ffffff",
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#111111",
  },
  addButton: {
    backgroundColor: "#111111",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  addButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
  errorContainer: {
    marginHorizontal: 20,
    marginTop: 16,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#fdecec",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  errorText: {
    flex: 1,
    color: "#b42318",
    fontSize: 14,
  },
  retryText: {
    color: "#111111",
    fontWeight: "600",
  },
  listContent: {
    padding: 20,
    gap: 12,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  bookCard: {
    backgroundColor: "#f8f8f8",
    borderRadius: 16,
    padding: 16,
  },
  bookHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  bookInfo: {
    flex: 1,
    marginRight: 12,
  },
  bookTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111111",
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: 14,
    color: "#666666",
  },
  conditionBadge: {
    backgroundColor: "#e9eefb",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  conditionText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#3659a2",
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: "#555555",
    marginBottom: 12,
  },
  bookFooter: {
    gap: 6,
  },
  metaRow: {
    flexDirection: "row",
    gap: 8,
  },
  metaLabel: {
    width: 36,
    fontSize: 13,
    color: "#777777",
    fontWeight: "600",
  },
  metaValue: {
    fontSize: 13,
    color: "#333333",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111111",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: "#666666",
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 22,
  },
  primaryButton: {
    backgroundColor: "#111111",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
});