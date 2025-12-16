import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "sss_requests_v1";

export async function getRequests() {
  const raw = await AsyncStorage.getItem(KEY);
  try {
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export async function addRequest(payload) {
  const list = await getRequests();

  const item = {
    id: String(Date.now()),
    createdAt: new Date().toISOString(),
    status: "new", // new | in_progress | done
    ...payload,
  };

  const next = [item, ...list];
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  return item;
}

export async function updateRequest(id, patch) {
  const list = await getRequests();
  const next = list.map((r) => (r.id === id ? { ...r, ...patch } : r));
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export async function removeRequest(id) {
  const list = await getRequests();
  const next = list.filter((r) => r.id !== id);
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export async function clearRequests() {
  await AsyncStorage.removeItem(KEY);
}
