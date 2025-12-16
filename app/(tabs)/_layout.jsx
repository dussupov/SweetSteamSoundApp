import React from "react";
import { Tabs } from "expo-router";
import { Text, View, StyleSheet, Platform } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { COLORS } from "../../constants/colors";

/* ---------- HEADER ---------- */
function Header() {
  return (
    <LinearGradient
      colors={["#4F46E5", "#7C3AED"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={styles.header}
    >
      <Text style={styles.headerTitle}>SweetSteamSound</Text>
      <Text style={styles.headerSub}>Studio & Audio Production</Text>
    </LinearGradient>
  );
}

/* ---------- TAB LABEL ---------- */
function TabLabel({ focused, label, icon }) {
  return (
    <View style={styles.tabLabel}>
      <Text style={[styles.tabText, focused && styles.tabTextActive]}>
        {label}
      </Text>

      {focused && <View style={styles.activeDot} />}
    </View>
  );
}

/* ---------- LAYOUT ---------- */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        header: () => <Header />,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: styles.tabItem,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabLabel
              focused={focused}
              label="Для клиента"
            />
          ),
        }}
      />

      <Tabs.Screen
        name="b2b"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabLabel
              focused={focused}
              label="Для бизнеса"
            />
          ),
        }}
      />

      <Tabs.Screen
        name="admin"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabLabel focused={focused} label="Админ"/>
          ),
        }}
      />
    </Tabs>
  );
}

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  /* HEADER */
  header: {
    paddingTop: Platform.OS === "ios" ? 54 : 20,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  headerTitle: {
    color: "#fff",
    fontFamily: "Montserrat_800",
    fontSize: 18,
  },
  headerSub: {
    marginTop: 2,
    color: "rgba(255,255,255,0.8)",
    fontFamily: "Montserrat_500",
    fontSize: 12,
  },

  /* TAB BAR */
  tabBar: {
    height: 84,                 // ⬅️ ключевой фикс
    paddingTop: 8,
    paddingBottom: 14,          // место под текст + точку
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: "#fff",
  },

  tabItem: {
    paddingVertical: 0,         // убираем дефолтные отступы Tabs
  },

  tabLabel: {
    flexDirection: 'row',
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
    gap: 10,
  },

  tabIcon: {
    fontSize: 18,
    lineHeight: 20,             // фикс обрезания иконок
    opacity: 0.5,
  },
  tabIconActive: {
    opacity: 1,
  },

  tabText: {
    fontFamily: "Montserrat_600",
    fontSize: 11,
    lineHeight: 14,             // фикс обрезания текста
    color: COLORS.muted,
  },
  tabTextActive: {
    color: COLORS.text,
  },

  activeDot: {
    marginTop: 3,
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: "#7C3AED",
  },
});
