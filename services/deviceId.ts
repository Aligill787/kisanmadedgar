import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "@kisan_device_uid";

/** Stable pseudo-anonymous id for Firestore aggregation (no sign-in required). */
export async function getOrCreateDeviceId(): Promise<string> {
  let id = await AsyncStorage.getItem(KEY);
  if (!id) {
    id = `d_${Math.random().toString(36).slice(2, 12)}${Date.now().toString(36)}`;
    await AsyncStorage.setItem(KEY, id);
  }
  return id;
}
