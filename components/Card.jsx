import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { COLORS } from "../constants/colors";

function formatMoney(n) {
  if (n === null || n === undefined) return "";
  try {
    return new Intl.NumberFormat("ru-RU").format(n);
  } catch (e) {
    return String(n);
  }
}

function IconCircle({ icon }) {
  // Без библиотек: простые emoji-иконки.
  // Можешь поменять маппинг под свои типы.
  const map = {
    mic: "🎙️",
    mix: "🎚️",
    master: "🔊",
    music: "🎵",
    voice: "🗣️",
    box: "📦",
    brief: "💼",
    ads: "📣",
  };

  return (
    <View style={styles.iconCircle}>
      <Text style={styles.iconText}>{map[icon] || "✨"}</Text>
    </View>
  );
}

function badgeBg(tag) {
  const t = (tag || "").toLowerCase();
  if (t.includes("запись")) return "#EAF2FF";
  if (t.includes("обработка")) return "#F1E9FF";
  if (t.includes("создание")) return "#E9FFF1";
  if (t.includes("пакет")) return "#FFF1E2";
  return COLORS.soft || "#F6F6F7";
}

export default function Card({
                               title,
                               desc,
                               tag,
                               icon,
                               price,
                               priceUnit = "₸",
                               duration,
                               buttonText = "Подробнее",
                               onPress,
                             }) {
  return (
    <View style={styles.card}>
      {/* top row */}
      <View style={styles.topRow}>
        <IconCircle icon={icon} />

        {!!tag && (
          <View style={[styles.badge, { backgroundColor: badgeBg(tag) }]}>
            <Text style={styles.badgeText}>{tag}</Text>
          </View>
        )}
      </View>

      {/* content */}
      <Text style={styles.title} numberOfLines={2}>
        {title}
      </Text>

      {!!desc && (
        <Text style={styles.desc} numberOfLines={3}>
          {desc}
        </Text>
      )}

      {/* price */}
      <View style={styles.priceBlock}>
        {!!price && (
          <Text style={styles.price}>
            {formatMoney(price)} {priceUnit}
          </Text>
        )}
        {!!duration && <Text style={styles.duration}>{duration}</Text>}
      </View>

      {/* button */}
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] },
        ]}
      >
        <Text style={styles.buttonText}>{buttonText}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 10,

    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },

  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: COLORS.soft || "#F6F6F7",
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: { fontSize: 16 },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: "Montserrat_700",
    fontSize: 11,
    color: COLORS.text,
  },

  title: {
    fontFamily: "Montserrat_800",
    color: COLORS.text,
    fontSize: 14,
    marginTop: 4,
  },

  desc: {
    fontFamily: "Montserrat_500",
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 17,
  },

  priceBlock: {
    gap: 4,
    marginTop: 2,
  },
  price: {
    fontFamily: "Montserrat_900",
    color: COLORS.text,
    fontSize: 14,
  },
  duration: {
    fontFamily: "Montserrat_500",
    color: COLORS.muted,
    fontSize: 11,
  },

  button: {
    marginTop: 6,
    backgroundColor: COLORS.text,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontFamily: "Montserrat_800",
    fontSize: 12,
  },
});
