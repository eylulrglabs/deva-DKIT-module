# Adım 2 — Bölüm Yöneticisi Onay Ekranı (adim2.html)

## Genel Açıklama

DK-IT formunu açan kişinin yöneticisi bu ekranda formu inceler.
Alanları düzenleyebilir, CSV havuzuna gönderebilir, iade edebilir veya iptal edebilir.
Bu ekran sadece "bolum_yoneticisi" rolündeki kullanıcılara tam yetkiyle açılır.
Diğer roller formu salt okunur görebilir.

---

## Sayfa Yapısı

Standart shell kullan.
Breadcrumb: Ana Ekran > DK-IT-DH-2026-0001 > Bölüm Yöneticisi Onayı

İçerik alanı:
- Üstte: Form başlığı + durum badge'i ("Açılış Onayında")
- Altında 2 sütun:
  - Sol (65%): Form alanları
  - Sağ (35%): Aksiyon paneli + süreç timeline'ı

---

## Durum Kontrolü

Sayfa yüklendiğinde localStorage'dan aktif kullanıcı rolünü oku:

```javascript
// Rol kontrolü
if (currentUser.rol !== 'bolum_yoneticisi') {
  // Tüm alanları disabled göster
  // Butonları gizle, sadece "Kapat" ve "Durum" butonları görünsün
  // Üstte mavi bilgi banner'ı: "Bu formu görüntüleme yetkiniz var ancak işlem yapamazsınız."
}
```

---

## Form Görünümü

### Üst Bilgi Alanı (her zaman görünür, salt okunur)

Form ID, oluşturulma tarihi ve oluşturan kişi bilgisini göster.

```
Form No    : DK-IT-DH-2026-0001 (taslak numarasından dönüştürüldü)
Tarih      : [localStorage'dan oku]
Oluşturan  : [localStorage'dan oku]
Durum      : Açılış Onayında  [renkli badge]
```

### Otomatik Dolan Alanlar (salt okunur, gri)

Adım 1'deki gibi: Talep Eden, Bölüm, Yönetici — değiştirilemez.

### Düzenlenebilir Alanlar

Başlangıçta tüm alanlar **salt okunur** görünür.
"Güncelle" butonuna basılınca düzenlenebilir hale gelir.

Düzenlenebilir alanlar (Adım 1'deki tüm kullanıcı girişleri):
- Değişiklik Türü
- Değişiklik Kaynağı
- Mevcut Durum
- Önerilen Durum
- Değişiklik Nedeni
- Değişikliğin Amacı
- Notlar
- Ek Dosyalar (yeni dosya eklenebilir)

---

## Buton Aksiyonları

### İlk görünüm (Güncelle basılmadan)
Sadece şu butonlar aktif: **Kapat** | **Güncelle** | **Durum** | **Yazdır**

### Güncelle basıldıktan sonra
Tüm butonlar aktif: **Taslak Kaydet/Kapat** | **Taslak İade** | **Taslak İptal** | **CSV'ye Gönder** | **Durum**

---

### Taslak Kaydet / Kapat
- Formu localStorage'a güncelle
- showToast("Değişiklikler kaydedildi", "success")
- simulateMail() ÇAĞIRMA
- Ana ekrana dön

### Taslak İade
- showModal ile gerekçe text alanı içeren modal aç:
  ```
  Başlık: "Formu İade Et"
  İçerik: Textarea — "İade gerekçenizi yazın" (zorunlu)
  Butonlar: "İade Et" | "Vazgeç"
  ```
- Gerekçe boşsa "İade Et" butonu disabled olsun
- Gerekçe girilince:
  - Form durumunu "Hazırlanıyor" olarak güncelle
  - simulateMail("Ayşe Kaya (Form Sahibi)", "DK-IT İade Edildi", "Gerekçe: " + gerekce)
  - showToast("Form iade edildi", "warning")
  - Ana ekrana dön

### Taslak İptal
- showModal ile gerekçe text alanı içeren modal aç:
  ```
  Başlık: "Formu İptal Et"
  İçerik: "Bu işlem geri alınamaz." + Textarea (zorunlu)
  Butonlar: "İptal Et" (kırmızı) | "Vazgeç"
  ```
- Gerekçe girilince:
  - Formu localStorage'dan sil
  - simulateMail("Ayşe Kaya (Form Sahibi)", "DK-IT İptal Edildi", "Gerekçe: " + gerekce)
  - showToast("Form iptal edildi", "danger")
  - Ana ekrana dön

### CSV'ye Gönder (primary buton)
- Form numarasını kesinleştir: DK-IT-DH-YYYY-NNNN formatına dönüştür
- Form durumunu "Açılış Onayında" olarak güncelle
- simulateMail("CSV Sorumluları", "DK-IT CSV Havuzuna Düştü", "Form: DK-IT-DH-2026-0001")
- showToast("Form CSV havuzuna gönderildi ✓", "success")
- 1.5 saniye sonra adim3.html'e yönlendir

### Durum
- Sağ panel drawer aç, timeline göster (aşağıda açıklandı)

### Kapat
- Ana ekrana dön (değişiklik kaydedilmez)

### Yazdır
- window.print() çağır

---

## Sağ Panel — Aksiyon Paneli

### Üst kısım: Rol Bilgisi
```
Siz: Murat Demir
Rol: Bölüm Yöneticisi
Bölüm: IT
```

### Orta kısım: Yapılacak İşlem
Sarı arka planlı kutu:
```
Bu form sizin onayınızı bekliyor.
Formu inceleyip CSV havuzuna gönderin
veya gerekirse iade/iptal edin.
```

### Alt kısım: Süreç Timeline'ı

Dikey timeline:
```
● Adım 1 — Form oluşturuldu     [tamamlandı — yeşil]
● Adım 2 — Yönetici onayı       [aktif — mavi, yanıp sönsün]
○ Adım 3 — CSV değerlendirmesi  [bekliyor — gri]
○ Adım 4 — Aksiyon önerisi      [bekliyor — gri]
○ Adım 5 — Aksiyon tamamlama    [bekliyor — gri]
○ Adım 6 — e-Uyum onayı         [bekliyor — gri]
○ Adım 7 — Kapanış              [bekliyor — gri]
```

---

## Form No Dönüşümü

```javascript
function convertToFormalId(taslakId) {
  // "TASLAK-2026-0001" → "DK-IT-DH-2026-0001"
  const parts = taslakId.split('-');
  const yil = parts[1];
  const no = parts[2];
  return `DK-IT-DH-${yil}-${no}`;
}
```

---

## Kaynak (URS)
4.1.6, 4.1.7, 4.1.27
