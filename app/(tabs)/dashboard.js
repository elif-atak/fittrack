
import { View, StyleSheet } from "react-native";

import { useRouter } from "expo-router";

import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "../../context/AuthContext";

import {
  useActivities,
  useProfile,
  useBadges,
} from "../../hooks/useFitTrack";

import {
  yerelTarih,
  toplamHesapla,
  sayiFormatla,
} from "../../utils/calculations";

import { BADGES } from "../../constants/badges";

import { COLORS } from "../../constants/theme";

import HedefGostergesi from "../../components/HedefGostergesi";

import {
  Sayfa,
  Baslik,
  Yazi,
  Kart,
  Buton,
  Yukleniyor,
} from "../../components/UI";


// Özet kartı bileşeni
function OzetKart({ icon, label, value, color }) {
  return (
    <Kart
      style={{
        flex: 1,
        backgroundColor: color,
      }}
    >

      <Ionicons
        name={icon}
        size={25}
        color={COLORS.primary}
      />

      <Yazi bold style={{ fontSize: 24 }}>
        {value}
      </Yazi>

      <Yazi>{label}</Yazi>

    </Kart>
  );
}


// Dashboard ekranı
export default function Dashboard() {
  const router = useRouter();

  const { user } = useAuth();


  // Aktiviteleri getir
  const {
    data: activities,
    loading: activityLoading,
    error: activityError,
  } = useActivities();


  // Kullanıcı profilini getir
  const {
    data: profile,
    loading: profileLoading,
    error: profileError,
  } = useProfile();


  // Kazanılan rozetleri getir
  const {
    data: badges,
    loading: badgesLoading,
    error: badgesError,
  } = useBadges();


  // Bugünün tarihini al
  const today = yerelTarih();


  // Bugünkü aktiviteleri filtrele
  const todayActivities = activities.filter(
    item => item.date === today
  );


  // Günlük toplamları hesapla
  const totals = toplamHesapla(todayActivities);


  // Günlük adım hedefi
  const goal = profile?.dailyGoal || 8000;


  // Hedefe kalan adım sayısı
  const remaining = Math.max(
    0,
    goal - totals.steps
  );


  // Kazanılan rozetleri belirle
  const earnedBadges = BADGES.filter(
    badge => badges.some(
      item => item.id === badge.id
    )
  );


  // Veriler yüklenirken bekleme ekranı
  if (
    activityLoading ||
    profileLoading ||
    badgesLoading
  ) {
    return <Yukleniyor />;
  }


  return (
    <Sayfa>

      {/* Karşılama */}
      <Baslik>
        Merhaba, {
          profile?.name ||
          user?.displayName ||
          "Sporcu"
        }!
      </Baslik>

      <Yazi>
        Her gün biraz daha hareket.
      </Yazi>


      {/* Veri yükleme hatası */}
      {(activityError || profileError || badgesError) && (
        <Yazi style={{ color: COLORS.danger }}>
          Bazı veriler yüklenemedi.
        </Yazi>
      )}


      {/* Günlük hedef göstergesi */}
      <Kart
        style={{
          backgroundColor: COLORS.lavender,
        }}
      >

        <HedefGostergesi
          steps={totals.steps}
          goal={goal}
        />

        <Yazi
          bold
          style={{ textAlign: "center" }}
        >
          {remaining === 0
            ? "Günlük hedef tamamlandı!"
            : `Hedefine ${sayiFormatla(remaining)} adım kaldı.`
          }
        </Yazi>

      </Kart>


      {/* Mesafe ve kalori */}
      <View style={styles.row}>

        <OzetKart
          icon="navigate-outline"
          label="Mesafe"
          value={`${totals.distance.toFixed(2)} km`}
          color={COLORS.blue}
        />

        <OzetKart
          icon="flame-outline"
          label="Tahmini kalori"
          value={`${totals.calories} kcal`}
          color={COLORS.peach}
        />

      </View>


      {/* Süre ve rozet sayısı */}
      <View style={styles.row}>

        <OzetKart
          icon="time-outline"
          label="Aktif süre"
          value={`${Math.floor(totals.duration / 60)} dk`}
          color={COLORS.rose}
        />

        <OzetKart
          icon="trophy-outline"
          label="Kazanılan rozet"
          value={`${earnedBadges.length} / ${BADGES.length}`}
          color={COLORS.lavender}
        />

      </View>


      {/* Günlük aktivite sayısı */}
      <Yazi>
        Bugün {todayActivities.length} aktivite kaydedildi.
      </Yazi>


      {/* Yeni aktivite */}
      <Buton
        baslik="+ Yeni Aktivite"
        onPress={() => router.navigate("/aktivite")}
      />


      {/* Başarılarım */}
      <Kart>

        <Baslik style={{ fontSize: 28 }}>
          Başarılarım
        </Baslik>


        {earnedBadges.length === 0 && (
          <Yazi>
            İlk aktiviteni kaydederek
            ilk rozetini kazanabilirsin.
          </Yazi>
        )}


        <View style={styles.badges}>

          {earnedBadges.slice(0, 3).map(badge => (
            <View
              key={badge.id}
              style={styles.badge}
            >

              <Ionicons
                name={badge.icon}
                size={30}
                color={COLORS.accent}
              />

              <Yazi
                style={{
                  textAlign: "center",
                  fontSize: 13,
                }}
              >
                {badge.name}
              </Yazi>

            </View>
          ))}

        </View>


        <Buton
          baslik="Tüm Rozetler"
          renk={COLORS.rose}
          metinRengi={COLORS.text}
          onPress={() => router.navigate("/rozetler")}
        />

      </Kart>


      {/* Diğer ekranlara geçiş */}
      <Buton
        baslik="Aktivite Geçmişim"
        renk={COLORS.lavender}
        metinRengi={COLORS.text}
        onPress={() => router.navigate("/gecmis")}
      />

      <Buton
        baslik="Ayrıntılı İstatistikler"
        renk={COLORS.blue}
        metinRengi={COLORS.text}
        onPress={() => router.navigate("/istatistik")}
      />

      <Buton
        baslik="Cihaz Sensörleri"
        renk={COLORS.rose}
        metinRengi={COLORS.text}
        onPress={() => router.navigate("/sensorler")}
      />

    </Sayfa>
  );
}


// Stiller
const styles = StyleSheet.create({

  row: {
    flexDirection: "row",
    gap: 10,
  },

  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  badge: {
    flex: 1,
    minWidth: 75,
    alignItems: "center",
    backgroundColor: COLORS.lavender,
    padding: 12,
    borderRadius: 14,
  },

});
