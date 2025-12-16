import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS } from "../constants/colors";

export default function StickerTitle({ title, subtitle }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.sticker}>
        <Text style={styles.title}>{title}</Text>
      </View>
      {!!subtitle && <Text style={styles.sub}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10, marginBottom: 16 },
  sticker: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.accent,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: { fontSize: 30, fontWeight: "900", color: COLORS.text, letterSpacing: 1 },
  sub: { color: COLORS.muted, fontSize: 14, lineHeight: 19 },
});
