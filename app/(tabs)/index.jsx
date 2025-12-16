import React from "react";
import { View, StyleSheet, FlatList, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import StickerTitle from "../../components/StickerTitle";
import Card from "../../components/Card";
import { COLORS } from "../../constants/colors";
import { SERVICES } from "../../data/services";

export default function Index() {
  const router = useRouter();

  const data = SERVICES
    .filter((s) => s.mode === "B2C")
    .map((s) => ({
      ...s,
      // дефолты если не заданы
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
              title="B2C"
              subtitle="Выберите услугу и нажмите «Подробнее», чтобы оставить заявку"
            />
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Card
              title={item.title}
              desc={item.desc}
              tag={item.tag}
              icon={item.icon}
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
});
