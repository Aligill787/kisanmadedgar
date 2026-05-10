import { Stack } from "expo-router";
import { StatusBar } from "react-native";

export default function Layout() {
  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#1B5E20" />
      
      <Stack
        initialRouteName="splash"
        screenOptions={{
          headerStyle: { backgroundColor: "#1B5E20" }, // Fixed: valid hex color
          headerTintColor: "#FBC02D",
          headerTitleStyle: { fontWeight: "900", fontSize: 20 },
          headerTitleAlign: 'center',
          headerShadowVisible: false,
          animation: 'fade_from_bottom',
        }}
      >
        <Stack.Screen name="splash" options={{ headerShown: false }} />
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="camera" options={{ title: "Camera" }} />
        <Stack.Screen name="crop" options={{ title: "Crop Information" }} />
        <Stack.Screen name="disease" options={{ title: "Disease Diagnostics" }} />
        <Stack.Screen name="weather" options={{ title: "Weather Advisory" }} />
        <Stack.Screen name="market" options={{ title: "Mandi Rates" }} />
        <Stack.Screen name="advice" options={{ title: "Expert Advice" }} />
        <Stack.Screen name="soil" options={{ title: "Soil Test" }} />        {/* Added */}
        <Stack.Screen name="settings" options={{ title: "Settings" }} />    {/* Added */}
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: "Project Details" }} />
      </Stack>
    </>
  );
}