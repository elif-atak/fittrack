# FitTrack – Fiziksel Aktivite Takip Uygulaması

## 📱 Proje Hakkında

FitTrack, kullanıcıların fiziksel aktivitelerini takip etmelerini, günlük adım hedeflerini izlemelerini ve kişisel gelişimlerini değerlendirmelerini sağlayan React Native tabanlı bir mobil uygulamadır.

Uygulama; yürüyüş, koşu ve bisiklet aktivitelerini kaydetmeye, aktivite geçmişini incelemeye, istatistikleri görüntülemeye ve kazanılan rozetleri takip etmeye olanak tanır.

## ✨ Özellikler

- **Kullanıcı işlemleri:** Firebase Authentication ile kayıt olma, giriş yapma ve şifre sıfırlama.
- **Aktivite takibi:** Yürüyüş, koşu ve bisiklet aktivitelerini kaydetme.
- **GPS takibi:** Aktivite sırasında konum ve rota bilgilerini izleme.
- **Adım sayar:** Cihaz sensörleriyle adım takibi ve manuel adım girişi.
- **Manuel aktivite kaydı:** Süre, adım ve mesafe bilgilerini elle girme.
- **Aktivite geçmişi:** Geçmiş aktiviteleri görüntüleme, düzenleme ve silme.
- **İstatistikler:** Günlük, haftalık ve aylık aktivite verilerini inceleme.
- **Rozet sistemi:** Belirlenen hedeflere ulaşıldığında rozet kazanma.
- **Kişisel hedefler:** Günlük adım hedefi belirleme.
- **Bildirimler:** Aktivite hatırlatmaları, hedef bildirimleri ve rozet bildirimleri.
- **Sensör ekranı:** İvmeölçer ve jiroskop verilerini görüntüleme.
- **Aktivite paylaşımı:** Kaydedilen aktivite özetini telefonun paylaşım menüsü üzerinden paylaşma.
- **Kişisel rekorlar:** En uzun aktivite, en uzun mesafe, en yüksek günlük adım ve en uzun aktivite serisini görüntüleme.

## 🛠️ Kullanılan Teknolojiler

| Teknoloji / Kütüphane | Kullanım amacı |
|---|---|
| React Native | Mobil uygulama geliştirme |
| JavaScript | Uygulama programlama dili |
| Expo | Geliştirme ve çalıştırma ortamı |
| Expo Router | Sayfa ve sekme yönetimi |
| Firebase Authentication | Kullanıcı kimlik doğrulama |
| Cloud Firestore | Verilerin saklanması |
| AsyncStorage | Yerel veri saklama |
| Expo Location | GPS ve konum takibi |
| Expo Sensors | Cihaz sensörleri |
| Expo Notifications | Bildirim sistemi |
| Expo Haptics | Dokunsal geri bildirim |
| React Native Maps | Harita ve rota gösterimi |
| React Native SVG | Grafik ve görselleştirmeler |
| Ionicons | İkonlar |

## ⚙️ Kurulum

### 1. Projeyi bilgisayarınıza indirin

```bash
git clone REPOSITORY_URL
```

`REPOSITORY_URL` yerine GitHub depo adresinizi yazın.

### 2. Proje klasörüne girin

```bash
cd fittrack
```

### 3. Paketleri yükleyin

```bash
npm install
```

### 4. Firebase yapılandırmasını yapın

Firebase Console üzerinden yeni bir Firebase projesi oluşturun.

Aşağıdaki servisleri etkinleştirin:

- Authentication
  - E-posta/şifre ile giriş yöntemini etkinleştirin.
- Cloud Firestore
  - Firestore veritabanını oluşturun.
  - Güvenlik kurallarını yapılandırın.

Firebase Console üzerinden alınan proje yapılandırma bilgilerini projenizdeki `services/firebase.js` dosyasında bulunan `firebaseConfig` alanına girin.

**Önemli:** Kendi Firebase yapılandırma bilgilerinizi ve gizli anahtarlarınızı herkese açık GitHub depolarında paylaşmayın. Özellikle servis hesabı özel anahtarlarını veya yönetici kimlik bilgilerini kesinlikle yüklemeyin.

### 5. Uygulamayı başlatın

```bash
npx expo start
```

Uygulamayı Expo Go üzerinden çalıştırmak için terminalde oluşan QR kodunu telefonunuzla tarayın.

## 🔐 Firestore Güvenlik Kuralları

Firestore verilerine erişim kullanıcı kimliği üzerinden sınırlandırılmalıdır.

Kullanıcıların yalnızca kendi verilerine erişmesine izin verilmelidir. Örneğin, verileriniz `users/{userId}` altında tutuluyorsa aşağıdaki gibi sahiplik kontrolü uygulanabilir:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    match /users/{userId}/{document=**} {
      allow read, write:
        if request.auth != null
        && request.auth.uid == userId;
    }
  }
}
```

**Not:** Bu örnek, kullanıcı verilerinin `users/{userId}` altında tutulduğu veri yapısı içindir. Uygulamanızdaki `services/firestoreService.js` dosyasında kullanılan koleksiyon yollarıyla karşılaştırılmalı ve gerçek veri yapısına göre düzenlenmelidir. Güvenlik kuralları Firebase Console üzerinden yayımlanmalıdır.

## 📂 Proje Yapısı

```text
fittrack/
│
├── app/
│   ├── (auth)/
│   │   ├── login.js
│   │   └── register.js
│   │
│   ├── (tabs)/
│   │   ├── dashboard.js
│   │   ├── aktivite.js
│   │   ├── gecmis.js
│   │   ├── istatistik.js
│   │   ├── rozetler.js
│   │   ├── sensorler.js
│   │   ├── rekorlar.js
│   │   └── profil.js
│   │
│   ├── _layout.js
│   └── index.js
│
├── components/
├── constants/
├── context/
├── hooks/
├── services/
├── utils/
│
├── app.json
├── package.json
└── README.md
```

## 🆕 Projeye Eklenen Özellikler

### 1. Aktivite Paylaşımı

React Native Share API kullanılarak kaydedilen aktivitelerin özet bilgileri diğer uygulamalar üzerinden paylaşılabilir.

Paylaşılan bilgiler:
- Aktivite türü
- Tarih
- Süre
- Adım sayısı
- Mesafe
- Tahmini kalori
- Ortalama hız

Kullanıcının konum gizliliğini korumak amacıyla GPS koordinatları ve rota bilgileri paylaşım metnine eklenmez.

### 2. Kişisel Rekorlar Ekranı

Kullanıcının geçmiş aktivitelerinden dört farklı kişisel rekor hesaplanır:

- En uzun süreli aktivite
- En uzun mesafeli aktivite
- En yüksek günlük adım sayısı
- En uzun kesintisiz aktivite serisi

Rekorlar, Firestore üzerinden alınan aktivite kayıtları kullanılarak hesaplanır.

## 🧪 Test ve Kontrol

Uygulama geliştirme sürecinde aşağıdaki alanlar kontrol edilmelidir:

- [ ] Kullanıcı kaydı ve giriş işlemleri
- [ ] Firebase veri kaydı ve veri güncelleme
- [ ] Aktivite başlatma, duraklatma ve bitirme
- [ ] GPS rota takibi
- [ ] Sensör verilerinin görüntülenmesi
- [ ] Aktivite geçmişi işlemleri
- [ ] Rozet kazanma sistemi
- [ ] Bildirim sistemi
- [ ] Aktivite paylaşımı
- [ ] Kişisel rekorlar ekranı

Test kutucukları, ilgili işlemler cihaz üzerinde doğrulandıktan sonra işaretlenmelidir.

## 👩‍💻 Geliştirici

**Proje:** FitTrack – Fiziksel Aktivite Takip Uygulaması

Bu proje, Mobil Programlama dersi kapsamında geliştirilmiştir.

