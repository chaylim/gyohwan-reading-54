import { supabase } from "@/lib/supabase";
import type { Book, BookCondition } from "@/types/domain";

export type CreateBookInput = {
  owner_id: string;
  title: string;
  author: string;
  publisher?: string;
  description?: string;
  exchange_reason?: string;
  book_condition: BookCondition;
  annotation_allowed: boolean;
  region_code: string;
  region_label: string;
};

export async function createBook(input: CreateBookInput): Promise<Book> {
  const { data, error } = await supabase
    .from("books")
    .insert({
      owner_id: input.owner_id,
      title: input.title,
      author: input.author,
      publisher: input.publisher ?? null,
      description: input.description ?? null,
      exchange_reason: input.exchange_reason ?? null,
      book_condition: input.book_condition,
      annotation_allowed: input.annotation_allowed,
      region_code: input.region_code,
      region_label: input.region_label,
      status: "available",
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data as Book;
}

export async function getMyBooks(userId: string): Promise<Book[]> {
  const { data, error } = await supabase
    .from("books")
    .select("*")
    .eq("owner_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as Book[];
}