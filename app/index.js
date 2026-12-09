
import { Redirect } from "expo-router";

import { useAuth } from "../context/AuthContext";
import { Yukleniyor } from "../components/UI";

export default function Index() {
  const { user, loading, registering } = useAuth();

  if (loading || registering) {
    return <Yukleniyor />;
  }

  return user
    ? <Redirect href="/(tabs)" />
    : <Redirect href="/(auth)/login" />;
}
