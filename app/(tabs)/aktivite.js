
import { useState, useCallback } from "react";

import {
  View,
  Pressable,
  StyleSheet,
  Alert,
  Share,
} from "react-native";

import {
  useRouter,
  useFocusEffect,
} from "expo-router";

import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { useAuth } from "../../context/AuthContext";
import { useWorkout } from "../../hooks/useWorkout";
import { useProfile } from "../../hooks/useFitTrack";

import {
  aktiviteEkle,
  aktiviteleriGetir,
  rozetKaydet,
} from "../../services/firestoreService";

import {
  sureFormatla,
  adimMesafesi,
  hizHesapla,
  kaloriHesapla,
  yerelTarih,
} from "../../utils/calculations";

import {
  kazanilabilirRozetler,
} from "../../constants/badges";

import {
  anlikBildirim,
} from "../../services/notificationService";

import {
  Sayfa,
  Baslik,
  Yazi,
  Kart,
  Alan,
  Buton,
} from "../../components/UI";

import RotaHaritasi from "../../components/RotaHaritasi";

import { COLORS } from "../../constants/theme";


const TYPES = [
  { name: "Yürüyüş", icon: "🚶" },
  { name: "Koşu", icon: "🏃" },
  { name: "Bisiklet", icon: "🚴" },
];


export default function Aktivite() {
  const router = useRouter();

  const { user } = useAuth();

  const {
    data: profile,
    loading: profileLoading,
  } = useProfile();

  const workout = useWorkout();

  const [type, setType] = useState("Yürüyüş");

  const [manualSteps, setManualSteps] = useState("");
  const [manualMinutes, setManualMinutes] = useState("");
  const [manualDistance, setManualDistance] = useState("");

  const [saving, setSaving] = useState(false);


  const manual = workout.status === "manual";
  const finished = workout.status === "finished";
  const canEnter = manual || finished;


  // Sekme değiştirildiğinde aktiviteyi duraklat
  useFocusEffect(
    useCallback(() => {
      return () => workout.pause();
    }, [workout.pause])
  );


  const readNumber = value =>
    Number(value.trim().replace(",", "."));


  // Adım sayısı
  const stepSource =
    type === "Bisiklet"
      ? "none"
      : !manual && workout.hasStepSensor
      ? "sensor"
      : "manual";

  const steps =
    stepSource === "none"
      ? 0
      : stepSource === "sensor"
      ? workout.steps
      : readNumber(manualSteps);


  // Aktivite süresi
  const duration = manual
    ? Math.round(readNumber(manualMinutes) * 60)
    : workout.seconds;


  // Mesafe kaynağını belirle
  const distanceSource =
    !manual &&
    workout.hasGPS &&
    workout.distance > 0
      ? "gps"
      : manualDistance.trim() !== ""
      ? "manual"
      : type !== "Bisiklet"
      ? "step_estimate"
      : "manual";


  const distance =
    distanceSource === "gps"
      ? workout.distance
      : distanceSource === "manual"
      ? readNumber(manualDistance)
      : adimMesafesi(steps);


  const speed = hizHesapla(distance, duration);

  const calories = kaloriHesapla(type, duration);


  const durumlar = {
    ready: "Başlamaya hazır",
    running: "Aktivite devam ediyor",
    paused: "Aktivite duraklatıldı",
    finished: "Aktivite tamamlandı",
    manual: "Manuel aktivite kaydı",
  };


  // Rozetleri kontrol et ve bildirim gönder
  async function basarilariKontrolEt(activityDate) {
    // Kullanıcının bütün aktivitelerini getir
    const activities = await aktiviteleriGetir(user.uid);

    // Kazanılabilecek rozetleri belirle
    const eligibleBadges = kazanilabilirRozetler(activities);

    const newBadges = [];

    // Yeni rozetleri kaydet
    for (const badge of eligibleBadges) {
      const created = await rozetKaydet(
        user.uid,
        badge
      );

      if (created) {
        newBadges.push(badge.name);
      }
    }


    // İlgili güne ait adımları hesapla
    const todaySteps = activities
      .filter(item => item.date === activityDate)
      .reduce(
        (sum, item) => sum + (item.steps || 0),
        0
      );

    const dailyGoal = profile?.dailyGoal || 8000;


    // Günlük hedef bildirimi
    if (
      activityDate === yerelTarih() &&
      todaySteps >= dailyGoal &&
      profile?.reminderEnabled
    ) {
      const key = `fittrack_goal_${user.uid}_${activityDate}`;

      const alreadyNotified = await AsyncStorage.getItem(key);

      if (!alreadyNotified) {
        const sent = await anlikBildirim(
          "Günlük hedef tamamlandı!",
          "Bugünkü adım hedefine ulaştın."
        );

        if (sent) {
          await AsyncStorage.setItem(key, "true");
        }
      }
    }


    // Yeni rozet bildirimi
    if (
      newBadges.length > 0 &&
      profile?.reminderEnabled
    ) {
      await anlikBildirim(
        "Yeni rozet kazandın!",
        `Tebrikler! ${newBadges.join(", ")} rozetini kazandın.`
      );
    }

    return newBadges;
  }


  // Aktivite alanlarını sıfırla
  function sifirla() {
    workout.reset();

    setManualSteps("");
    setManualMinutes("");
    setManualDistance("");
  }


  // Aktiviteyi paylaş
  async function paylasVeCik(message) {
    try {
      await Share.share({
        message: message,
      });
    } catch (error) {
      Alert.alert(
        "Paylaşım hatası",
        "Aktivite paylaşılırken bir hata oluştu."
      );
    } finally {
      sifirla();
      router.navigate("/dashboard");
    }
  }


  // Paylaşmadan çık
  function dahaSonraCik() {
    sifirla();
    router.navigate("/dashboard");
  }


  // Aktiviteyi kaydet
  async function kaydet() {
    if (saving || profileLoading) return;

    if (!canEnter) {
      Alert.alert(
        "Uyarı",
        "Önce aktiviteyi tamamlayınız."
      );
      return;
    }

    if (
      !Number.isFinite(duration) ||
      duration <= 0 ||
      duration > 86400
    ) {
      Alert.alert(
        "Uyarı",
        "Geçerli bir süre giriniz."
      );
      return;
    }

    if (
      !Number.isInteger(steps) ||
      steps < 0 ||
      steps > 200000
    ) {
      Alert.alert(
        "Uyarı",
        "Geçerli bir adım sayısı giriniz."
      );
      return;
    }

    if (
      !Number.isFinite(distance) ||
      distance < 0 ||
      distance > 1000
    ) {
      Alert.alert(
        "Uyarı",
        "Geçerli bir mesafe giriniz."
      );
      return;
    }

    if (
      type === "Bisiklet" &&
      distance <= 0
    ) {
      Alert.alert(
        "Uyarı",
        "Bisiklet mesafesini giriniz."
      );
      return;
    }


    // Paylaşılacak aktivite özeti
    // GPS koordinatları ve rota bilgileri paylaşılmaz.
    const shareMessage = `
FitTrack Aktivite Özeti

Aktivite: ${type}
Tarih: ${workout.date}
Süre: ${sureFormatla(duration)}
Adım: ${formatNumber(steps)}
Mesafe: ${formatNumber(distance, 2)} km
Kalori: ${formatNumber(calories)} kcal
Ortalama hız: ${formatNumber(speed, 2)} km/sa

FitTrack ile hareketlerini takip et!
`;


    setSaving(true);

    try {
      // Aktiviteyi Firestore'a kaydet
      await aktiviteEkle(user.uid, {
        type,
        steps,
        stepSource,
        duration,
        distance: Number(distance.toFixed(3)),
        distanceSource,
        calories,
        speed: Number(speed.toFixed(2)),
        date: workout.date,
        goalAtSave: profile?.dailyGoal || 8000,
        route: manual ? [] : workout.route,
      });


      // Rozet ve bildirim kontrolü
      let yeniRozetler = [];

      try {
        yeniRozetler = await basarilariKontrolEt(
          workout.date
        );
      } catch (error) {
        console.log(
          "Rozet kontrol hatası:",
          error
        );
      }


      // Başarılı kayıt titreşimi
      try {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      } catch {
        // Titreşim desteği zorunlu değildir.
      }


      // Kayıt sonucunu ve paylaşma seçeneğini göster
      Alert.alert(
        "Başarılı",
        yeniRozetler.length > 0
          ? `Aktiviten kaydedildi!\nYeni rozetler: ${yeniRozetler.join(", ")}`
          : "Aktiviten kaydedildi.",
        [
          {
            text: "Daha sonra",
            onPress: dahaSonraCik,
          },
          {
            text: "Paylaş",
            onPress: () => paylasVeCik(shareMessage),
          },
        ],
        { cancelable: false }
      );

    } catch (error) {
      console.log("Aktivite kayıt hatası:", error);

      Alert.alert(
        "Kayıt hatası",
        "Firebase bağlantınızı kontrol ediniz."
      );

    } finally {
      setSaving(false);
    }
  }


  // Sayısal değerleri biçimlendir
  function formatNumber(value, digits = 0) {
    return Number.isFinite(value)
      ? value.toFixed(digits)
      : "0";
  }


  return (
    <Sayfa>

      <Baslik>Hareket zamanı</Baslik>

      <Yazi>Aktivite türünü seçiniz.</Yazi>


      {/* Aktivite türleri */}
      <View style={styles.row}>

        {TYPES.map(item => (
          <Pressable
            key={item.name}
            accessibilityRole="button"
            accessibilityState={{
              selected: type === item.name,
            }}
            disabled={
              workout.status !== "ready" ||
              workout.starting
            }
            onPress={() => setType(item.name)}
            style={[
              styles.typeCard,
              {
                backgroundColor:
                  type === item.name
                    ? COLORS.secondary
                    : COLORS.lavender,
              },
            ]}
          >

            <Yazi style={{ fontSize: 27 }}>
              {item.icon}
            </Yazi>

            <Yazi
              bold
              style={{
                color:
                  type === item.name
                    ? COLORS.white
                    : COLORS.text,
              }}
            >
              {item.name}
            </Yazi>

          </Pressable>
        ))}

      </View>


      {/* Aktivite süresi */}
      <Kart
        style={{
          backgroundColor: COLORS.lavender,
          alignItems: "center",
        }}
      >

        <Yazi>Aktif süre</Yazi>

        <Yazi bold style={{ fontSize: 42 }}>
          {sureFormatla(
            Number.isFinite(duration)
              ? Math.max(0, duration)
              : 0
          )}
        </Yazi>

        <Yazi>
          {durumlar[workout.status]}
        </Yazi>

      </Kart>


      {/* GPS haritası ve sensör bilgileri */}
      {!manual && workout.status !== "ready" && (
        <>

          <RotaHaritasi route={workout.route} />

          <Yazi>
            GPS: {
              workout.gpsReady
                ? "Dinleyici aktif"
                : workout.hasGPS
                ? "Rota kaydedildi"
                : "Henüz konum alınmadı"
            }
          </Yazi>

          {type !== "Bisiklet" && (
            <Yazi>
              Adım sayar: {
                workout.stepSensor
                  ? "Aktif"
                  : workout.hasStepSensor
                  ? "Ölçüm tamamlandı"
                  : "Manuel giriş kullanılabilir"
              }
            </Yazi>
          )}

        </>
      )}


      {/* Adım ve mesafe bilgileri */}
      <View style={styles.row}>

        <Kart
          style={{
            flex: 1,
            backgroundColor: COLORS.blue,
          }}
        >
          <Yazi>Adım</Yazi>

          <Yazi bold style={styles.value}>
            {formatNumber(steps)}
          </Yazi>
        </Kart>


        <Kart
          style={{
            flex: 1,
            backgroundColor: COLORS.rose,
          }}
        >
          <Yazi>Mesafe</Yazi>

          <Yazi bold style={styles.value}>
            {formatNumber(distance, 2)} km
          </Yazi>
        </Kart>

      </View>


      {/* Kalori ve hız bilgileri */}
      <View style={styles.row}>

        <Kart
          style={{
            flex: 1,
            backgroundColor: COLORS.peach,
          }}
        >
          <Yazi>Tahmini kalori</Yazi>

          <Yazi bold style={styles.value}>
            {formatNumber(calories)} kcal
          </Yazi>
        </Kart>


        <Kart
          style={{
            flex: 1,
            backgroundColor: COLORS.lavender,
          }}
        >
          <Yazi>Ortalama hız</Yazi>

          <Yazi bold style={{ fontSize: 21 }}>
            {formatNumber(speed, 2)} km/sa
          </Yazi>
        </Kart>

      </View>


      {/* Manuel aktivite süresi */}
      {manual && (
        <Alan
          etiket="Aktivite süresi (dakika)"
          value={manualMinutes}
          onChangeText={setManualMinutes}
          keyboardType="decimal-pad"
          placeholder="Örn: 30"
          editable={!saving}
        />
      )}


      {/* Manuel adım sayısı */}
      {canEnter && stepSource === "manual" && (
        <Alan
          etiket="Adım sayısı"
          value={manualSteps}
          onChangeText={setManualSteps}
          keyboardType="number-pad"
          placeholder="Örn: 3000"
          editable={!saving}
        />
      )}


      {/* Manuel mesafe */}
      {canEnter && distanceSource !== "gps" && (
        <Alan
          etiket="Mesafe (km)"
          value={manualDistance}
          onChangeText={setManualDistance}
          keyboardType="decimal-pad"
          placeholder="Örn: 2,5"
          editable={!saving}
        />
      )}


      {/* Mesafe kaynağı */}
      {canEnter && (
        <Yazi>
          Mesafe kaynağı: {
            distanceSource === "gps"
              ? "GPS"
              : distanceSource === "manual"
              ? "Manuel"
              : "Adım tahmini"
          }
        </Yazi>
      )}


      {/* Aktivite başlatma */}
      {workout.status === "ready" && (
        <>

          <Buton
            baslik={
              workout.starting
                ? "Hazırlanıyor..."
                : "Aktivite Başlat"
            }
            onPress={() => workout.start(type)}
            disabled={workout.starting}
          />

          <Buton
            baslik="Manuel Aktivite Ekle"
            renk={COLORS.lavender}
            metinRengi={COLORS.text}
            onPress={workout.manual}
            disabled={workout.starting}
          />

        </>
      )}


      {/* Devam eden aktivite */}
      {workout.status === "running" && (
        <>

          <Buton
            baslik="Duraklat"
            renk={COLORS.primary}
            onPress={workout.pause}
          />

          <Buton
            baslik="Aktiviteyi Bitir"
            renk={COLORS.accent}
            onPress={workout.finish}
          />

        </>
      )}


      {/* Duraklatılmış aktivite */}
      {workout.status === "paused" && (
        <>

          <Buton
            baslik="Devam Et"
            onPress={() => workout.start(type)}
            disabled={workout.starting}
          />

          <Buton
            baslik="Aktiviteyi Bitir"
            renk={COLORS.accent}
            onPress={workout.finish}
            disabled={workout.starting}
          />

        </>
      )}


      {/* Aktivite kaydetme ve sıfırlama */}
      {canEnter && (
        <>

          <Buton
            baslik={
              saving
                ? "Kaydediliyor..."
                : "Aktiviteyi Kaydet"
            }
            onPress={kaydet}
            disabled={saving || profileLoading}
          />

          <Buton
            baslik="İptal / Sıfırla"
            renk={COLORS.lavender}
            metinRengi={COLORS.text}
            onPress={sifirla}
            disabled={saving}
          />

        </>
      )}

    </Sayfa>
  );
}


const styles = StyleSheet.create({

  row: {
    flexDirection: "row",
    gap: 10,
  },

  typeCard: {
    flex: 1,
    padding: 10,
    minHeight: 76,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  value: {
    fontSize: 24,
  },

});
