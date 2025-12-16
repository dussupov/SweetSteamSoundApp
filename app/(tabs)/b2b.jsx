import React from "react";
import { View, StyleSheet, FlatList, Dimensions, Text } from "react-native";
import { useRouter } from "expo-router";
import StickerTitle from "../../components/StickerTitle";
import Card from "../../components/Card";
import { COLORS } from "../../constants/colors";
import { SERVICES } from "../../data/services";

// если у тебя MANAGER лежит отдельно — импортни оттуда
const MANAGER = {
  title: "Менеджер для связи",
  phone: "+7 (777) 000-00-00",
};

export default function B2B() {
  const router = useRouter();

  const data = SERVICES
    .filter((s) => s.mode === "B2B")
    .map((s) => ({
      ...s,
      priceUnit: s.priceUnit || "₸",
      buttonText: "Подробнее",
    }));

  const width = Dimensions.get("window").width;
  const numColumns = width >= 700 ? 2 : 1;

  return (
    <View style={styles.page}>
      <FlatList
        data={data}
        key={numColumns}
        numColumns={numColumns}
        contentContainerStyle={styles.container}
        columnWrapperStyle={numColumns > 1 ? styles.row : null}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={{ marginBottom: 12 }}>
            <StickerTitle
              title="B2B"
              subtitle="Услуги для компаний: реклама, озвучка, подкасты, обработка аудио"
            />
          </View>
        }
        ListFooterComponent={
          <View style={styles.footer}>
            <Text style={styles.footerSmall}>В конце страницы</Text>
            <Text style={styles.footerTitle}>{MANAGER.title}</Text>
            <Text style={styles.footerPhone}>{MANAGER.phone}</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Card
              title={item.title}
              desc={item.desc}
              tag={item.tag || "B2B"}
              icon={item.icon || "brief"}
              price={item.price}
              priceUnit={item.priceUnit}
              duration={item.duration}
              buttonText="Подробнее"
              onPress={() => router.push(`/service/${item.id}`)}
            />
          </View>
        )}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: 16, paddingBottom: 24 },
  row: { gap: 12 },
  item: { flex: 1 },

  footer: {
    marginTop: 16,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.soft || "#F6F6F7",
  },
  footerSmall: { fontFamily: "Montserrat_500", color: COLORS.muted, fontSize: 12, marginBottom: 8 },
  footerTitle: { fontFamily: "Montserrat_800", color: COLORS.text, fontSize: 14 },
  footerPhone: { marginTop: 4, fontFamily: "Montserrat_700", color: COLORS.text, fontSize: 14 },
});
