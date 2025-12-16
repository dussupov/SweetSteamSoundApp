import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, FlatList, Pressable, RefreshControl } from "react-native";
import { useFocusEffect } from "expo-router";
import { COLORS } from "../../constants/colors";
import { getRequests, updateRequest, removeRequest, clearRequests } from "../../utils/requestsStore";

function formatDateTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${dd}.${mm}.${yy} ${hh}:${mi}`;
}

function statusLabel(s) {
  if (s === "in_progress") return "В работе";
  if (s === "done") return "Готово";
  return "Новая";
}

function statusColor(s) {
  if (s === "in_progress") return "#EAF2FF";
  if (s === "done") return "#E9FFF1";
  return "#FFF1E2";
}

export default function Admin() {
  const [items, setItems] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const list = await getRequests();
    setItems(list);
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const setStatus = async (id, status) => {
    await updateRequest(id, { status });
    await load();
  };

  const del = async (id) => {
    await removeRequest(id);
    await load();
  };

  const clearAll = async () => {
    await clearRequests();
    await load();
  };

  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.title}>Admin • Заявки</Text>
        <Pressable onPress={clearAll} style={({ pressed }) => [styles.clearBtn, pressed && { opacity: 0.85 }]}>
          <Text style={styles.clearText}>Очистить</Text>
        </Pressable>
      </View>

      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Пока нет заявок</Text>
            <Text style={styles.emptySub}>Когда клиент отправит заявку — она появится тут.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.service}>{item.serviceTitle || "Услуга"}</Text>
              <View style={[styles.badge, { backgroundColor: statusColor(item.status) }]}>
                <Text style={styles.badgeText}>{statusLabel(item.status)}</Text>
              </View>
            </View>

            <Text style={styles.meta}>
              Создано: <Text style={styles.metaStrong}>{formatDateTime(item.createdAt)}</Text>
            </Text>

            <View style={styles.block}>
              <Text style={styles.k}>Клиент</Text>
              <Text style={styles.v}>{item.name || "—"}</Text>
            </View>

            <View style={styles.block}>
              <Text style={styles.k}>Телефон</Text>
              <Text style={styles.v}>{item.phone || "—"}</Text>
            </View>

            <View style={styles.block}>
              <Text style={styles.k}>Дата / время</Text>
              <Text style={styles.v}>
                {(item.bookingDate || "—") + (item.bookingTime ? ` • ${item.bookingTime}` : "")}
              </Text>
            </View>

            <View style={styles.block}>
              <Text style={styles.k}>Инженер</Text>
              <Text style={styles.v}>{item.engineerName || "—"}</Text>
            </View>

            <View style={styles.block}>
              <Text style={styles.k}>Цена</Text>
              <Text style={styles.v}>{item.pricePerHour ? `${item.pricePerHour.toLocaleString()} ₸/час` : "—"}</Text>
            </View>

            {!!item.comment && (
              <View style={[styles.note]}>
                <Text style={styles.noteTitle}>Комментарий</Text>
                <Text style={styles.noteText}>{item.comment}</Text>
              </View>
            )}

            <View style={styles.actions}>
              <Pressable
                onPress={() => setStatus(item.id, "in_progress")}
                style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.9 }]}
              >
                <Text style={styles.actionText}>В работу</Text>
              </Pressable>

              <Pressable
                onPress={() => setStatus(item.id, "done")}
                style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.9 }]}
              >
                <Text style={styles.actionText}>Готово</Text>
              </Pressable>

              <Pressable
                onPress={() => del(item.id)}
                style={({ pressed }) => [styles.actionBtnDanger, pressed && { opacity: 0.9 }]}
              >
                <Text style={styles.actionTextDanger}>Удалить</Text>
              </Pressable>
            </View>
          </View>
        )}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { fontFamily: "Montserrat_800", fontSize: 16, color: COLORS.text },

  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#fff",
  },
  clearText: { fontFamily: "Montserrat_700", color: COLORS.text, fontSize: 12 },

  list: { padding: 16, paddingBottom: 24 },

  empty: {
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#fff",
  },
  emptyTitle: { fontFamily: "Montserrat_800", color: COLORS.text, fontSize: 14 },
  emptySub: { marginTop: 6, fontFamily: "Montserrat_500", color: COLORS.muted, fontSize: 12 },

  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 8,
  },
  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  service: { flex: 1, fontFamily: "Montserrat_800", color: COLORS.text, fontSize: 14 },

  badge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  badgeText: { fontFamily: "Montserrat_700", fontSize: 11, color: COLORS.text },

  meta: { fontFamily: "Montserrat_500", color: COLORS.muted, fontSize: 12 },
  metaStrong: { fontFamily: "Montserrat_700", color: COLORS.text },

  block: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  k: { fontFamily: "Montserrat_500", color: COLORS.muted, fontSize: 12, flex: 1 },
  v: { fontFamily: "Montserrat_700", color: COLORS.text, fontSize: 12, flex: 1, textAlign: "right" },

  note: {
    marginTop: 6,
    padding: 12,
    borderRadius: 14,
    backgroundColor: COLORS.soft || "#F6F6F7",
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  noteTitle: { fontFamily: "Montserrat_800", color: COLORS.text, fontSize: 12 },
  noteText: { fontFamily: "Montserrat_500", color: COLORS.text, fontSize: 12, lineHeight: 16 },

  actions: { flexDirection: "row", gap: 10, marginTop: 6, flexWrap: "wrap" },
  actionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#fff",
  },
  actionText: { fontFamily: "Montserrat_800", color: COLORS.text, fontSize: 12 },

  actionBtnDanger: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E54848",
    backgroundColor: "#FFF5F5",
  },
  actionTextDanger: { fontFamily: "Montserrat_800", color: "#E54848", fontSize: 12 },
});
