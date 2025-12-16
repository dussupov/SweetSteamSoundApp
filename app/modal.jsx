import React, { useMemo, useRef, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Pressable,
  Animated,
  ActivityIndicator,
} from "react-native";
import { Calendar } from "react-native-calendars";
import { useLocalSearchParams, useRouter } from "expo-router";
import PrimaryButton from "../components/PrimaryButton";
import { COLORS } from "../constants/colors";
import { SERVICES } from "../data/services";
import { ENGINEERS, TIME_SLOTS } from "../data/booking";
import { addRequest } from "../utils/requestsStore";

// ===== helpers =====
function onlyDigits(s) {
  return (s || "").replace(/\D/g, "");
}

// Казахстанский формат: +7 (###) ###-##-##
function normalizeKZDigits(input) {
  let digits = onlyDigits(input);

  // если ввели 8..., приводим к 7...
  if (digits.startsWith("8")) digits = "7" + digits.slice(1);

  // если не начинается с 7 — считаем что это номер без кода и добавим 7
  if (!digits.startsWith("7")) digits = "7" + digits;

  // ограничим 11 цифрами (7 + 10)
  return digits.slice(0, 11);
}

function formatKZPhone(d) {
  const digits = normalizeKZDigits(d);
  const p = digits.slice(1); // 10 цифр после 7

  const a = p.slice(0, 3);
  const b = p.slice(3, 6);
  const c = p.slice(6, 8);
  const e = p.slice(8, 10);

  let out = "+7";
  if (a.length) out += ` (${a}`;
  if (a.length === 3) out += ")";
  if (b.length) out += ` ${b}`;
  if (c.length) out += `-${c}`;
  if (e.length) out += `-${e}`;

  return out;
}

function isValidName(name) {
  return name.trim().length >= 2;
}

function isValidPhoneDigits(d) {
  const digits = normalizeKZDigits(d);
  return digits.length === 11; // 7 + 10
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function todayISO() {
  const dt = new Date();
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
}

function formatDateHuman(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

function formatMoney(n) {
  try {
    return new Intl.NumberFormat("ru-RU").format(n);
  } catch (e) {
    return String(n);
  }
}

// ===== component =====
export default function RequestModal() {
  const router = useRouter();
  const { serviceId } = useLocalSearchParams();

  const service = useMemo(
    () => SERVICES.find((s) => s.id === serviceId),
    [serviceId]
  );

  // booking
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState(null);
  const [engineerId, setEngineerId] = useState(ENGINEERS?.[0]?.id || null);

  const engineer = useMemo(
    () => ENGINEERS.find((e) => e.id === engineerId),
    [engineerId]
  );

  const pricePerHour = engineer?.rate || 0;

  // form
  const [name, setName] = useState("");
  const [phoneDigits, setPhoneDigits] = useState("7"); // начинаем с 7
  const [comment, setComment] = useState("");

  // ui
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success

  // ===== shake anims =====
  const nameShake = useRef(new Animated.Value(0)).current;
  const phoneShake = useRef(new Animated.Value(0)).current;
  const bookingShake = useRef(new Animated.Value(0)).current;

  const runShake = (anim) => {
    anim.setValue(0);
    Animated.sequence([
      Animated.timing(anim, { toValue: 1, duration: 50, useNativeDriver: true }),
      Animated.timing(anim, { toValue: -1, duration: 50, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 1, duration: 50, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };

  const nameTranslateX = nameShake.interpolate({
    inputRange: [-1, 1],
    outputRange: [-8, 8],
  });
  const phoneTranslateX = phoneShake.interpolate({
    inputRange: [-1, 1],
    outputRange: [-8, 8],
  });
  const bookingTranslateX = bookingShake.interpolate({
    inputRange: [-1, 1],
    outputRange: [-8, 8],
  });

  // ===== validation =====
  const canSubmit =
    isValidName(name) &&
    isValidPhoneDigits(phoneDigits) &&
    !!date &&
    !!time &&
    !!engineerId &&
    status !== "sending";

  const validate = () => {
    const newErrors = {};

    if (!isValidName(name)) newErrors.name = "Введите имя (минимум 2 символа)";
    if (!isValidPhoneDigits(phoneDigits)) newErrors.phone = "Введите корректный номер (+7 ... 10 цифр)";
    if (!date) newErrors.date = "Выберите дату";
    if (!time) newErrors.time = "Выберите время";
    if (!engineerId) newErrors.engineer = "Выберите звукорежиссёра";

    setErrors(newErrors);

    if (newErrors.name) runShake(nameShake);
    if (newErrors.phone) runShake(phoneShake);
    if (newErrors.date || newErrors.time || newErrors.engineer) runShake(bookingShake);

    return Object.keys(newErrors).length === 0;
  };

  const submit = async () => {
    if (!validate()) return;

    setStatus("sending");

    try {
      await addRequest({
        serviceId: service?.id || String(serviceId || ""),
        serviceTitle: service?.title || "",
        serviceMode: service?.mode || "",

        name: name.trim(),
        phone: formatKZPhone(phoneDigits),
        comment: comment?.trim() || "",

        bookingDate: date || "",
        bookingTime: time || "",
        engineerId: engineerId || "",
        engineerName: engineer?.name || "",
        pricePerHour: pricePerHour || 0,
      });

      setTimeout(() => setStatus("success"), 600);
    } catch (e) {
      setStatus("idle");
      // можешь заменить на Alert если хочешь
      console.log("save request error:", e);
    }
  };


  const resetForm = () => {
    setStatus("idle");
    setErrors({});
    setName("");
    setPhoneDigits("7");
    setComment("");
    setDate(todayISO());
    setTime(null);
    setEngineerId(ENGINEERS?.[0]?.id || null);
  };

  // ===== success screen =====
  if (status === "success") {
    return (
      <View style={styles.successWrap}>
        <View style={styles.successCard}>
          <Text style={styles.successTitle}>Готово ✅</Text>
          <Text style={styles.successSub}>Заявка отправлена</Text>

          <View style={styles.successInfo}>
            <Text style={styles.successLine}>
              {service ? `${service.mode} • ${service.title}` : "Услуга"}
            </Text>
            <Text style={styles.successLine}>{name}</Text>
            <Text style={styles.successLine}>{formatKZPhone(phoneDigits)}</Text>
            <Text style={styles.successLine}>Дата: {formatDateHuman(date)}</Text>
            <Text style={styles.successLine}>Время: {time}</Text>
            <Text style={styles.successLine}>Инженер: {engineer?.name || "—"}</Text>
            <Text style={styles.successLine}>Стоимость: {formatMoney(pricePerHour)} ₸/час</Text>
          </View>

          <PrimaryButton title="Закрыть" onPress={() => router.back()} />
          <View style={{ height: 10 }} />
          <PrimaryButton title="Отправить ещё одну" onPress={resetForm} />
        </View>
      </View>
    );
  }

  // ===== main form =====
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Оставить заявку</Text>
      <Text style={styles.sub}>
        {service ? `${service.mode} • ${service.title}` : "Услуга"}
      </Text>

      {/* BOOKING BLOCK */}
      <Animated.View style={{ transform: [{ translateX: bookingTranslateX }], gap: 12 }}>
        {/* Date */}
        <View style={styles.block}>
          <Text style={styles.blockTitle}>Выберите дату</Text>
          <View style={styles.calendarWrap}>
            <Calendar
              onDayPress={(day) => {
                setDate(day.dateString);
                if (errors.date) setErrors((p) => ({ ...p, date: null }));
              }}
              markedDates={{
                [date]: { selected: true, selectedColor: COLORS.text, selectedTextColor: "#fff" },
              }}
              theme={{
                calendarBackground: "#fff",
                dayTextColor: COLORS.text,
                monthTextColor: COLORS.text,
                textSectionTitleColor: COLORS.muted,
                arrowColor: COLORS.text,
                textDayFontFamily: "Montserrat_500",
                textMonthFontFamily: "Montserrat_700",
                textDayHeaderFontFamily: "Montserrat_600",
              }}
            />
          </View>
          {errors.date && <Text style={styles.error}>{errors.date}</Text>}
        </View>

        {/* Time */}
        <View style={styles.block}>
          <Text style={styles.blockTitle}>Выберите время</Text>

          <View style={styles.timeGrid}>
            {TIME_SLOTS.map((slot) => {
              const active = slot === time;
              return (
                <Pressable
                  key={slot}
                  onPress={() => {
                    setTime(slot);
                    if (errors.time) setErrors((p) => ({ ...p, time: null }));
                  }}
                  style={({ pressed }) => [
                    styles.timeSlot,
                    active && styles.timeSlotActive,
                    pressed && !active && { opacity: 0.85 },
                  ]}
                >
                  <Text style={active ? styles.timeTextActive : styles.timeText}>{slot}</Text>
                </Pressable>
              );
            })}
          </View>

          {errors.time && <Text style={styles.error}>{errors.time}</Text>}
        </View>

        {/* Engineer */}
        <View style={styles.block}>
          <Text style={styles.blockTitle}>Выберите звукорежиссёра</Text>

          <View style={{ gap: 10 }}>
            {ENGINEERS.map((e) => {
              const active = e.id === engineerId;
              return (
                <Pressable
                  key={e.id}
                  onPress={() => {
                    setEngineerId(e.id);
                    if (errors.engineer) setErrors((p) => ({ ...p, engineer: null }));
                  }}
                  style={({ pressed }) => [
                    styles.engineerCard,
                    active && styles.engineerActive,
                    pressed && !active && { opacity: 0.9 },
                  ]}
                >
                  <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.engineerName}>{e.name}</Text>
                      <Text style={styles.engineerMeta}>{e.role}</Text>
                      <Text style={styles.engineerMeta}>{e.exp}</Text>
                    </View>

                    <View style={{ alignItems: "flex-end" }}>
                      <Text style={styles.rateLabel}>Стоимость</Text>
                      <Text style={styles.rateValue}>{formatMoney(e.rate)} ₸/час</Text>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {errors.engineer && <Text style={styles.error}>{errors.engineer}</Text>}
        </View>

        {/* Summary */}
        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>Детали записи</Text>

          <View style={styles.row}>
            <Text style={styles.k}>Дата</Text>
            <Text style={styles.v}>{formatDateHuman(date) || "—"}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.k}>Время</Text>
            <Text style={styles.v}>{time || "—"}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.k}>Звукорежиссёр</Text>
            <Text style={styles.v}>{engineer?.name || "—"}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <Text style={styles.k}>Стоимость</Text>
            <Text style={styles.price}>{formatMoney(pricePerHour)} ₸/час</Text>
          </View>
        </View>
      </Animated.View>

      {/* NAME */}
      <View style={{ marginTop: 6 }}>
        <Animated.View style={{ transform: [{ translateX: nameTranslateX }] }}>
          <TextInput
            placeholder="Имя"
            value={name}
            onChangeText={(v) => {
              setName(v);
              if (errors.name) setErrors((p) => ({ ...p, name: null }));
            }}
            style={[styles.input, errors.name && styles.inputError]}
            placeholderTextColor={COLORS.muted}
          />
        </Animated.View>
        {errors.name && <Text style={styles.error}>{errors.name}</Text>}
      </View>

      {/* PHONE */}
      <View>
        <Animated.View style={{ transform: [{ translateX: phoneTranslateX }] }}>
          <TextInput
            placeholder="+7 (___) ___-__-__"
            value={formatKZPhone(phoneDigits)}
            onChangeText={(v) => {
              const digits = normalizeKZDigits(v);
              setPhoneDigits(digits);
              if (errors.phone) setErrors((p) => ({ ...p, phone: null }));
            }}
            keyboardType="phone-pad"
            style={[styles.input, errors.phone && styles.inputError]}
            placeholderTextColor={COLORS.muted}
          />
        </Animated.View>
        {errors.phone && <Text style={styles.error}>{errors.phone}</Text>}
      </View>

      {/* COMMENT */}
      <TextInput
        placeholder="Комментарий (необязательно)"
        value={comment}
        onChangeText={setComment}
        style={[styles.input, styles.textarea]}
        placeholderTextColor={COLORS.muted}
        multiline
      />

      <PrimaryButton
        title={status === "sending" ? "Отправляем..." : "Отправить"}
        onPress={submit}
        disabled={!canSubmit}
        loading={status === "sending"}
      />

      <View style={{ height: 8 }} />
      <PrimaryButton title="Закрыть" onPress={() => router.back()} disabled={status === "sending"} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: COLORS.bg, gap: 12 },

  title: { fontSize: 22, color: COLORS.text, fontFamily: "Montserrat_800" },
  sub: { color: COLORS.muted, marginBottom: 6, fontFamily: "Montserrat_500", lineHeight: 18 },

  block: {
    backgroundColor: "#fff",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 12,
  },
  blockTitle: { fontFamily: "Montserrat_700", fontSize: 14, color: COLORS.text },

  calendarWrap: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    overflow: "hidden",
  },

  timeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  timeSlot: {
    width: "22.5%",
    minWidth: 70,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    backgroundColor: "#fff",
  },
  timeSlotActive: { backgroundColor: COLORS.text, borderColor: COLORS.text },
  timeText: { fontFamily: "Montserrat_600", color: COLORS.text, fontSize: 12 },
  timeTextActive: { color: "#fff", fontFamily: "Montserrat_700", fontSize: 12 },

  engineerCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 14,
    backgroundColor: "#fff",
  },
  engineerActive: { backgroundColor: "#F3F7FF", borderColor: "#2D6BFF" },
  engineerName: { fontFamily: "Montserrat_800", color: COLORS.text, fontSize: 14 },
  engineerMeta: { fontFamily: "Montserrat_500", color: COLORS.muted, fontSize: 12 },

  rateLabel: { fontFamily: "Montserrat_600", color: COLORS.muted, fontSize: 12 },
  rateValue: { fontFamily: "Montserrat_900", color: COLORS.text, fontSize: 12 },

  summary: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: COLORS.soft || "#F6F6F7",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summaryTitle: { fontFamily: "Montserrat_800", color: COLORS.text, marginBottom: 10 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6, gap: 12 },
  k: { fontFamily: "Montserrat_500", color: COLORS.muted, fontSize: 12, flex: 1 },
  v: { fontFamily: "Montserrat_700", color: COLORS.text, fontSize: 12, flex: 1, textAlign: "right" },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 10 },
  price: { fontFamily: "Montserrat_900", color: COLORS.text, fontSize: 14, textAlign: "right" },

  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: COLORS.text,
    backgroundColor: "#fff",
    fontFamily: "Montserrat_400",
  },
  textarea: { minHeight: 110, textAlignVertical: "top" },

  inputError: { borderColor: "#E54848" },
  error: { marginTop: 4, color: "#E54848", fontSize: 12, fontFamily: "Montserrat_500" },

  successWrap: { flex: 1, padding: 16, backgroundColor: COLORS.bg, justifyContent: "center" },
  successCard: {
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#fff",
    gap: 10,
  },
  successTitle: { fontSize: 22, fontFamily: "Montserrat_800", color: COLORS.text },
  successSub: { fontFamily: "Montserrat_500", color: COLORS.muted },
  successInfo: {
    marginTop: 4,
    padding: 12,
    borderRadius: 14,
    backgroundColor: COLORS.soft || "#F6F6F7",
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  successLine: { fontFamily: "Montserrat_600", color: COLORS.text },
});
