
import { View, StyleSheet } from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { useActivities } from "../../hooks/useFitTrack";

import { enUzunSeri } from "../../constants/badges";

import {
  sureFormatla,
  sayiFormatla,
} from "../../utils/calculations";

import {
  Sayfa,
  Baslik,
  Yazi,
  Kart,
  Yukleniyor,
} from "../../components/UI";

import { COLORS } from "../../constants/theme";


function tarihFormatla(date) {
  if (!date) return "-";

  const [year, month, day] = date.split("-");

  return `${day}.${month}.${year}`;
}


// Rekor kartı
function RekorKarti({
  icon,
  baslik,
  deger,
  aciklama,
  renk,
}) {
  return (
    <Kart style={styles.card}>

      <View style={styles.cardHeader}>

        <View
          style={[
            styles.iconBox,
            { backgroundColor: renk },
          ]}
        >
          <Ionicons
            name={icon}
            size={26}
            color={COLORS.text}
          />
        </View>

        <Yazi bold style={styles.cardTitle}>
          {baslik}
        </Yazi>

      </View>

      <Yazi bold style={styles.value}>
        {deger}
      </Yazi>

      <Yazi style={styles.description}>
        {aciklama}
      </Yazi>

    </Kart>
  );
}


export default function Rekorlar() {
  const {
    data: activities,
    loading,
    error,
  } = useActivities();


  if (loading) {
    return <Yukleniyor />;
  }


  if (error) {
    return (
      <Sayfa>
        <Baslik>Kişisel Rekorlarım</Baslik>

        <Yazi>
          Rekorlar yüklenirken bir hata oluştu.
        </Yazi>
      </Sayfa>
    );
  }


  // En uzun süreli aktivite
  const longestDuration = activities.reduce(
    (best, item) =>
      !best || (item.duration || 0) > (best.duration || 0)
        ? item
        : best,
    null
  );


  // En uzun mesafeli aktivite
  const longestDistance = activities.reduce(
    (best, item) =>
      !best || (item.distance || 0) > (best.distance || 0)
        ? item
        : best,
    null
  );


  // Günlük toplam adımları hesapla
  const dailySteps = {};

  for (const item of activities) {
    if (!item.date) continue;

    dailySteps[item.date] =
      (dailySteps[item.date] || 0) +
      (item.steps || 0);
  }


  // En yüksek günlük adım rekoru
  const bestDay = Object.entries(dailySteps).reduce(
    (best, [date, steps]) =>
      !best || steps > best.steps
        ? { date, steps }
        : best,
    null
  );


  // En uzun aktivite serisi
  const longestStreak = enUzunSeri(activities);


  return (
    <Sayfa>

      <Baslik>Kişisel Rekorlarım 🏆</Baslik>

      <Yazi style={styles.subtitle}>
        FitTrack ile bugüne kadar elde ettiğin en iyi sonuçlar.
      </Yazi>


      {activities.length === 0 ? (

        <Kart style={styles.emptyCard}>

          <Ionicons
            name="trophy-outline"
            size={48}
            color={COLORS.muted}
          />

          <Yazi bold style={styles.emptyTitle}>
            Henüz rekorun yok.
          </Yazi>

          <Yazi style={styles.description}>
            İlk aktiviteni kaydet ve kişisel rekorlarını oluşturmaya başla!
          </Yazi>

        </Kart>

      ) : (

        <>

          <RekorKarti
            icon="time-outline"
            baslik="En Uzun Aktivite"
            deger={sureFormatla(
              longestDuration?.duration || 0
            )}
            aciklama={
              longestDuration
                ? `${longestDuration.type} • ${tarihFormatla(longestDuration.date)}`
                : "Henüz kayıt yok."
            }
            renk={COLORS.blue}
          />


          <RekorKarti
            icon="map-outline"
            baslik="En Uzun Mesafe"
            deger={`${sayiFormatla(
              longestDistance?.distance || 0
            )} km`}
            aciklama={
              longestDistance
                ? `${longestDistance.type} • ${tarihFormatla(longestDistance.date)}`
                : "Henüz kayıt yok."
            }
            renk={COLORS.rose}
          />


          <RekorKarti
            icon="footsteps-outline"
            baslik="En Yüksek Günlük Adım"
            deger={sayiFormatla(bestDay?.steps || 0)}
            aciklama={
              bestDay
                ? tarihFormatla(bestDay.date)
                : "Henüz kayıt yok."
            }
            renk={COLORS.peach}
          />


          <RekorKarti
            icon="flame-outline"
            baslik="En Uzun Aktivite Serisi"
            deger={`${longestStreak} gün`}
            aciklama="Ardışık günlerde aktivite kaydı"
            renk={COLORS.lavender}
          />

        </>

      )}

    </Sayfa>
  );
}


const styles = StyleSheet.create({

  subtitle: {
    marginBottom: 10,
  },

  card: {
    backgroundColor: COLORS.white,
    marginBottom: 12,
    padding: 16,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },

  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  cardTitle: {
    fontSize: 16,
  },

  value: {
    fontSize: 30,
    color: COLORS.secondary,
  },

  description: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 5,
  },

  emptyCard: {
    alignItems: "center",
    padding: 25,
    backgroundColor: COLORS.lavender,
  },

  emptyTitle: {
    fontSize: 19,
    marginTop: 12,
  },

});
