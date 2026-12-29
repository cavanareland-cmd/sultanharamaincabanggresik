import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { Platform } from "react-native";
import {
  deleteItemAsync,
  getItemAsync,
  setItemAsync,
} from "expo-secure-store";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "https://qgbrtwguscafytztakoc.supabase.co";
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export const isSupabaseConfigured = supabasePublishableKey.length > 0;

// SecureStore has a per-item size limit on some iOS versions. Split the
// session into small pieces so longer JWT/session payloads remain persistable.
const CHUNK_SIZE = 400;
const countKey = (key: string) => `${key}.chunk-count`;
const partKey = (key: string, index: number) => `${key}.chunk-${index}`;

const secureSessionStorage = {
  async getItem(key: string) {
    const countValue = await getItemAsync(countKey(key));
    if (!countValue) return getItemAsync(key);

    const count = Number.parseInt(countValue, 10);
    if (!Number.isSafeInteger(count) || count < 1 || count > 100) return null;

    const parts = await Promise.all(
      Array.from({ length: count }, (_, index) => getItemAsync(partKey(key, index))),
    );
    if (parts.some((part) => part === null)) return null;
    return parts.join("");
  },

  async setItem(key: string, value: string) {
    const characters = Array.from(value);
    const parts: string[] = [];
    for (let index = 0; index < characters.length; index += CHUNK_SIZE) {
      parts.push(characters.slice(index, index + CHUNK_SIZE).join(""));
    }
    if (parts.length === 0) parts.push("");
    const previousCount = Number.parseInt((await getItemAsync(countKey(key))) ?? "0", 10);

    await Promise.all(
      parts.map((part, index) => setItemAsync(partKey(key, index), part)),
    );
    await setItemAsync(countKey(key), String(parts.length));
    await deleteItemAsync(key);

    if (Number.isSafeInteger(previousCount) && previousCount > parts.length && previousCount <= 100) {
      await Promise.all(
        Array.from({ length: previousCount - parts.length }, (_, index) =>
          deleteItemAsync(partKey(key, parts.length + index)),
        ),
      );
    }
  },

  async removeItem(key: string) {
    const count = Number.parseInt((await getItemAsync(countKey(key))) ?? "0", 10);
    await deleteItemAsync(key);
    await deleteItemAsync(countKey(key));
    if (Number.isSafeInteger(count) && count > 0 && count <= 100) {
      await Promise.all(
        Array.from({ length: count }, (_, index) => deleteItemAsync(partKey(key, index))),
      );
    }
  },
};

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey || "missing-publishable-key",
  {
    auth: {
      storage: Platform.OS === "web" ? AsyncStorage : secureSessionStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      flowType: "pkce",
    },
  },
);
