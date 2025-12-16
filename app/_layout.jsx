import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import { Text } from "react-native";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Montserrat_400: require("../assets/fonts/Montserrat-Regular.ttf"),
    Montserrat_500: require("../assets/fonts/Montserrat-Medium.ttf"),
    Montserrat_600: require("../assets/fonts/Montserrat-SemiBold.ttf"),
    Montserrat_700: require("../assets/fonts/Montserrat-Bold.ttf"),
    Montserrat_800: require("../assets/fonts/Montserrat-ExtraBold.ttf"),
  });

  if (!fontsLoaded) {
    return <Text />; // можно loader, но пока ок
  }

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="service/[id]" options={{ title: "" }} />
      <Stack.Screen
        name="modal"
        options={{ presentation: "modal", title: "Заявка" }}
      />
    </Stack>
  );
}
