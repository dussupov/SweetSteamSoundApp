import React from "react";
import { Pressable, Text, StyleSheet, ActivityIndicator } from "react-native";
import { COLORS } from "../constants/colors";

export default function PrimaryButton({ title, onPress, disabled = false, loading = false }) {
  return (
    <Pressable
      onPress={disabled || loading ? null : onPress}
      style={({ pressed }) => [
        styles.btn,
        disabled && styles.disabled,
        pressed && !disabled && !loading && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator />
      ) : (
        <Text style={styles.text}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: COLORS.text,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  pressed: { opacity: 0.9 },
  disabled: { opacity: 0.35 },
  text: { color: "#fff", fontWeight: "700", fontFamily: "Montserrat_700" },
});
