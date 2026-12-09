
import { Tabs, Redirect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "../../context/AuthContext";
import { Yukleniyor } from "../../components/UI";
import { COLORS, FONTS } from "../../constants/theme";

const icons = {
  dashboard: "home-outline",
  aktivite: "walk-outline",
  gecmis: "time-outline",
  rozetler: "trophy-outline",
  sensorler: "pulse-outline",
  istatistik: "stats-chart-outline",
  rekorlar: "medal-outline",
  profil: "person-outline",
  rekorlar:"medal-outline",
};

export default function TabsLayout() {
  const { user, loading, registering } = useAuth();

  if (loading || registering) {
    return <Yukleniyor />;
  }

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: COLORS.lavender,
        },

        headerTintColor: COLORS.text,

        headerTitleStyle: {
          fontFamily: FONTS.title,
          fontSize: 28,
        },

        tabBarActiveTintColor: COLORS.secondary,
        tabBarInactiveTintColor: COLORS.muted,

        tabBarLabelStyle: {
          fontFamily: FONTS.regular,
          fontSize: 10,
        },

        tabBarIcon: ({ color, size }) => (
          <Ionicons
            name={icons[route.name] || "pulse-outline"}
            size={size}
            color={color}
          />
        ),
      })}
    >
      <Tabs.Screen
        name="dashboard"
        options={{ title: "Ana Sayfa" }}
      />

      <Tabs.Screen
        name="aktivite"
        options={{ title: "Aktivite" }}
      />

      <Tabs.Screen
        name="gecmis"
        options={{ title: "Geçmiş" }}
      />

      <Tabs.Screen
        name="rozetler"
        options={{ title: "Rozetler" }}
      />

      <Tabs.Screen
        name="istatistik"
        options={{ title: "İstatistikler" }}
      />

      <Tabs.Screen
        name="sensorler"
        options={{ title: "Sensörler" }}
      />
      <Tabs.Screen
        name="rekorlar"
        options={{title:"Rekorlar"}}
      />
      <Tabs.Screen
        name="profil"
        options={{ title: "Profil" }}
      />
    </Tabs>
  );
}
