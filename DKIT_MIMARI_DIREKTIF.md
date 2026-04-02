# DK-IT Modülü — Demo Ekranları Mimari Direktifi

## Proje Tanımı

DEVA Holding DK-IT (IT Değişiklik Kontrol) Modülü için 7 adımlık iş akışının
interaktif HTML/CSS demo ekranlarını oluştur. Backend, API veya database
bağlantısı yoktur. Tüm state tarayıcıda, JavaScript ile yönetilecek.

---

## Klasör Yapısı

Aşağıdaki yapıyı tam olarak oluştur:

```
dkit-demo/
├── index.html               ← Uygulama giriş noktası (login ekranı)
├── assets/
│   ├── style.css            ← Global stiller, CSS variables, layout
│   ├── app.js               ← Global state yönetimi, navigation, yardımcı fonksiyonlar
│   └── components.js        ← Tekrar eden UI bileşenleri (modal, toast, badge vb.)
├── pages/
│   ├── ana-ekran.html       ← DK-IT liste ekranı (tüm formlar, filtreler)
│   ├── adim1.html           ← DK-IT Başlatma formu
│   ├── adim2.html           ← Bölüm Yöneticisi onay ekranı
│   ├── adim3.html           ← CSV Havuzu değerlendirme ekranı
│   ├── adim4.html           ← Aksiyon Önerisi formu
│   ├── adim5.html           ← Aksiyon tanımlama ve tamamlama ekranı
│   ├── adim6.html           ← e-Uyum Müdürü onay ekranı
│   └── adim7.html           ← Kapanış ekranı
└── data/
    └── mock.js              ← Tüm mock data (formlar, kullanıcılar, durumlar)
```

---

## Tasarım Sistemi

### Renk Paleti (CSS Variables — style.css içinde tanımla)

```css
:root {
  /* Ana renkler */
  --color-primary: #1a1a2e;        /* Koyu lacivert — header, sidebar */
  --color-primary-light: #16213e;  /* Biraz açık ton */
  --color-accent: #0f3460;         /* Vurgu mavi */
  --color-highlight: #e94560;      /* Aksiyon, buton, badge */

  /* Durum renkleri */
  --color-success: #2ecc71;
  --color-warning: #f39c12;
  --color-danger: #e74c3c;
  --color-info: #3498db;

  /* Yüzey renkleri */
  --color-bg: #f4f6f9;             /* Sayfa arka planı */
  --color-surface: #ffffff;        /* Kart, panel arka planı */
  --color-border: #e0e4eb;         /* Kenarlık */
  --color-text-primary: #1a1a2e;
  --color-text-secondary: #6b7280;
  --color-text-muted: #9ca3af;

  /* Boyutlar */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --sidebar-width: 240px;
  --header-height: 60px;
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.08);
  --shadow-md: 0 4px 12px rgba(0,0,0,0.12);
}
```

### Tipografi

Google Fonts'tan `DM Sans` (body) ve `DM Serif Display` (başlıklar) kullan.
HTML `<head>` içine ekle:
```html
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Serif+Display&display=swap" rel="stylesheet">
```

### Layout

Her sayfa aynı shell yapısını kullanır:
- Sol sidebar (240px, sabit): navigasyon + aktif kullanıcı bilgisi
- Üst header (60px, sabit): breadcrumb + bildirim ikonu + kullanıcı avatarı
- İçerik alanı: `calc(100vh - 60px)` yüksekliğinde, scroll edilebilir

---

## Global State (app.js)

```javascript
const APP_STATE = {
  currentUser: null,         // Aktif kullanıcı rolü
  currentForm: null,         // Açık DK-IT form verisi
  forms: [],                 // Tüm DK-IT formlarının listesi
  notifications: [],         // Bildirimler
};

// Kullanıcı rolleri
const ROLES = {
  KULLANICI: 'kullanici',          // Adım 1 — form açan
  BOLUM_YONETICISI: 'bolum_yoneticisi',  // Adım 2, 4 (planlama), 5 (teslim)
  CSV_SORUMLUSU: 'csv_sorumlusu',  // Adım 3, 5 (tanımlama), 6, 7
  EUYUM_MUDURU: 'euyum_muduru',    // Adım 6
};

// Form durumları
const FORM_STATUS = {
  TASLAK: 'Hazırlanıyor',
  ACILIS_ONAYINDA: 'Açılış Onayında',
  AKSIYONLAR: 'Aksiyonlar Gerçekleştiriliyor',
  BOLUM_YON_ONAY: 'Bölüm Yöneticisi Onayında',
  CSV_ONAY: 'CSV Onayında',
  DEVREYE_ALMA: 'Devreye Alma Onayında',
  KAPANDI: 'DK Kapandı',
  IPTAL: 'İptal Edildi',
};
```

---

## Mock Data (data/mock.js)

Aşağıdaki mock veriyi oluştur:

```javascript
const MOCK_USERS = [
  { id: 1, ad: 'Ayşe Kaya', rol: 'kullanici', bolum: 'IT', yonetici_id: 2 },
  { id: 2, ad: 'Murat Demir', rol: 'bolum_yoneticisi', bolum: 'IT' },
  { id: 3, ad: 'Selin Yıldız', rol: 'csv_sorumlusu', bolum: 'BSV' },
  { id: 4, ad: 'Kemal Arslan', rol: 'euyum_muduru', bolum: 'e-Uyum' },
  { id: 5, ad: 'Fatma Çelik', rol: 'bolum_yoneticisi', bolum: 'Kalite' },
];

const MOCK_FORMS = [
  {
    id: 'DK-IT-DH-2026-0001',
    baslik: 'ERP Sistem Güncellemesi v4.2',
    durum: 'Açılış Onayında',
    olusturan: 'Ayşe Kaya',
    tarih: '2026-03-10',
    degisiklik_sinifi: 'Majör',
    modul: 'SAP ERP',
    kaynak: 'Proje',
  },
  {
    id: 'DK-IT-DH-2026-0002',
    baslik: 'Network Güvenlik Duvarı Güncellemesi',
    durum: 'Aksiyonlar Gerçekleştiriliyor',
    olusturan: 'Ayşe Kaya',
    tarih: '2026-03-05',
    degisiklik_sinifi: 'Kritik',
    modul: 'Network',
    kaynak: 'Değişiklik Kontrolü',
  },
  {
    id: 'DK-IT-DH-2026-0003',
    baslik: 'Raporlama Modülü Yeni Özellik',
    durum: 'DK Kapandı',
    olusturan: 'Ayşe Kaya',
    tarih: '2026-02-20',
    degisiklik_sinifi: 'Minör',
    modul: 'Raporlama',
    kaynak: 'Proje',
  },
];

const MOCK_BOLUMLER = [
  'IT', 'Kalite', 'e-Uyum', 'BSV', 'Üretim', 'AR-GE', 'Lojistik', 'Finans'
];

const DEGISIKLIK_TURLERI = ['Sistem', 'Diğer'];
const DEGISIKLIK_KAYNAKLARI = ['Değişiklik Kontrolü', 'Proje', 'Diğer'];
const DEGISIKLIK_SINIFLARI = ['Majör', 'Minör', 'Kritik'];
```

---

## Tekrar Eden UI Bileşenleri (components.js)

Şu bileşenleri JavaScript fonksiyon olarak yaz, her sayfadan çağrılabilsin:

### 1. Toast Bildirimi
```javascript
function showToast(mesaj, tip = 'success') {
  // tip: 'success' | 'error' | 'warning' | 'info'
  // Sağ alt köşede 3 saniye göster, sonra kaybol
}
```

### 2. Onay Modalı
```javascript
function showModal(baslik, mesaj, onConfirm, onCancel) {
  // Ortada overlay modal
  // Onayla / İptal butonları
}
```

### 3. Form Validasyonu
```javascript
function validateForm(formId) {
  // Zorunlu alanları kontrol et
  // Boş alanları kırmızı border ile vurgula
  // false veya true döndür
}
```

### 4. Durum Badge
```javascript
function statusBadge(durum) {
  // Duruma göre renkli badge HTML döndür
}
```

### 5. Mail Simülasyonu
```javascript
function simulateMail(alici, konu, icerik) {
  // Sağ alt köşede "Mail gönderildi: [alici]" toastı göster
  // console.log ile de kaydet
}
```

---

## Navigation ve Routing

Gerçek bir SPA router kullanmak yerine şunu yap:

```javascript
function navigate(sayfa, params = {}) {
  // window.location.href ile pages/ klasörüne yönlendir
  // params'ı localStorage'da sakla (geçici)
  // Örnek: navigate('adim2', { formId: 'DK-IT-DH-2026-0001' })
}
```

Her sayfanın `<head>` bölümünde şunlar olsun:
- `../assets/style.css` linki
- `../data/mock.js` script
- `../assets/components.js` script
- `../assets/app.js` script

---

## Login Ekranı (index.html)

Şu 4 kullanıcıyı kart olarak göster, birine tıklayınca o kullanıcıyla
giriş yapılsın ve ana-ekran.html'e yönlendirilsin:

- Ayşe Kaya — Kullanıcı (IT)
- Murat Demir — Bölüm Yöneticisi (IT)
- Selin Yıldız — CSV Sorumlusu (BSV)
- Kemal Arslan — e-Uyum Müdürü

Her kartta: ad, rol, bölüm, ve "Bu kullanıcıyla giriş yap" butonu.
Seçilen kullanıcı localStorage'a kaydedilsin.

---

## Ana Ekran (ana-ekran.html)

DK Formları tablosu:
- Sütunlar: Rapor No | Başlık | Durum | Hazırlayan | Tarih | Sınıf | Kaynak
- Her satır tıklanınca o formun bulunduğu adım ekranına git
- Üstte: "DK-IT Başlat" butonu → adim1.html
- Filtreler: Durum, Tarih aralığı, Anahtar kelime
- "Aksiyonlarım" sekmesi: kullanıcıya atanmış bekleyen formlar
- "Excel'e Aktar" butonu (mock: sadece toastle bildir)
- Sol sidebar'da aktif kullanıcı rolü ve bölümü görünsün

---

## Mimari Tamamlandıktan Sonra

Bu direktifi çalıştırdıktan sonra bana şunu söyle:
- Klasör yapısı oluşturuldu mu
- index.html çalışıyor mu (login ekranı görünüyor mu)
- ana-ekran.html'de mock data tabloda görünüyor mu

Her şey hazır olduğunda adım adım her sayfanın direktifini ayrı ayrı vereceğim.

---

## Önemli Kurallar

1. Her HTML sayfası standalone çalışmalı (sadece relative path ile diğer dosyalara bağlanır)
2. Hiçbir npm, node_modules veya build adımı yok — doğrudan tarayıcıda açılabilmeli
3. External bağımlılık sadece Google Fonts olabilir
4. Tüm JavaScript inline veya assets/ klasöründe
5. Responsive tasarım zorunlu değil, masaüstü (1280px+) için optimize et
6. Türkçe içerik, Türkçe etiketler
7. Her sayfada aktif kullanıcı bilgisi localStorage'dan okunur
8. Demo olduğu için veriler kaybolabilir — kalıcılık beklenmez
