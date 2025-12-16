import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { COLORS } from "../../constants/colors";
import { SERVICES } from "../../data/services";
import PrimaryButton from "../../components/PrimaryButton";

export default function ServiceDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const service = SERVICES.find((s) => s.id === id);

  if (!service) {
    return (
      <View style={styles.center}>
        <Text>Услуга не найдена</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{service.title}</Text>

      {!!service.tag && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{service.tag}</Text>
        </View>
      )}

      <Text style={styles.desc}>{service.desc}</Text>

      <View style={styles.infoBlock}>
        {!!service.price && (
          <Text style={styles.price}>
            {service.price.toLocaleString()} {service.priceUnit || "₸"}
          </Text>
        )}
        {!!service.duration && (
          <Text style={styles.duration}>{service.duration}</Text>
        )}
      </View>

      <View style={{ height: 20 }} />

      <PrimaryButton
        title="Оставить заявку"
        onPress={() =>
          router.push({
            pathname: "/modal",
            params: { serviceId: service.id },
          })
        }
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: COLORS.bg,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: "Montserrat_800",
    fontSize: 22,
    color: COLORS.text,
  },
  badge: {
    alignSelf: "flex-start",
    marginTop: 10,
    backgroundColor: COLORS.soft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: "Montserrat_700",
    fontSize: 12,
    color: COLORS.text,
  },
  desc: {
    marginTop: 14,
    fontFamily: "Montserrat_500",
    fontSize: 14,
    color: COLORS.muted,
    lineHeight: 20,
  },
  infoBlock: {
    marginTop: 16,
    gap: 6,
  },
  price: {
    fontFamily: "Montserrat_900",
    fontSize: 18,
    color: COLORS.text,
  },
  duration: {
    fontFamily: "Montserrat_500",
    color: COLORS.muted,
  },
});
