# Adım 3 — CSV Havuzu Değerlendirme Ekranı (adim3.html)

## Genel Açıklama

CSV sorumlusunun değişikliği değerlendirdiği, sınıflandırdığı ve
ilgili bölümlere Aksiyon Önerisi formu gönderdiği ekrandır.
Sadece "csv_sorumlusu" rolü tam yetkiyle çalışır.

---

## Sayfa Yapısı

Standart shell kullan.
Breadcrumb: Ana Ekran > DK-IT-DH-2026-0001 > CSV Değerlendirmesi

İçerik iki sütuna bölünür:
- Sol (60%): Form görünümü + CSV Değerlendirmesi alanı
- Sağ (40%): Aksiyon paneli + Onaylanmamış öneriler uyarısı + Timeline

---

## Üst Bilgi Şeridi

Sayfanın en üstünde, renkli arka planlı bilgi şeridi:
```
DK-IT-DH-2026-0001  |  ERP Sistem Güncellemesi  |  Açılış Onayında  |  Oluşturan: Ayşe Kaya  |  Tarih: 10.03.2026
```

---

## Bölüm 1: Adım 1-2'den Gelen Form Özeti (salt okunur)

Kartlar halinde göster, accordion/collapsible yapısında:

**▼ Değişiklik Bilgileri** (başlangıçta kapalı, tıklayınca açılır)
- Talep Eden, Bölüm, Yönetici
- Değişiklik Türü, Kaynağı
- Mevcut Durum, Önerilen Durum
- Değişiklik Nedeni, Amacı

---

## Bölüm 2: CSV Değerlendirmesi Alanı

Başlangıçta tüm alan disabled.
"Güncelle" butonu tıklanınca aktif hale gelir.

### Zorunlu Alanlar (*)

**1. Değişiklik Sınıfı ***
- Radio butonlar: "Majör" | "Minör" | "Kritik"
- Her seçeneğin yanında kısa açıklama:
  - Majör: Sistem davranışını etkiler
  - Minör: Küçük iyileştirme
  - Kritik: GxP süreçlerini etkiler

**2. Açılış Onayı İstenen Bölümler ***
- Checkbox listesi: MOCK_BOLUMLER'den
- Birden fazla seçilebilir
- En az 1 seçim zorunlu
- Seçilen bölümler seçim sonrası liste halinde gösterilsin

**3. Notlar ve Yorumlar ***
- Textarea (4 satır), zorunlu

### Opsiyonel Alanlar

**4. Değişiklik Lokasyonu** (bilgi amaçlı — form numarasını değiştirmez)
- Select: "DH" | "ÇH" | "ÇK" | "KT"
- Altında not: "Bu alan bilgi amaçlıdır, form numarasını değiştirmez"

**5. Bilgilendirilecek Bölümler** (zorunlu değil)
- Checkbox listesi: MOCK_BOLUMLER'den
- "Açılış Onayı İstenen Bölümler"den farklı seçimler yapılabilir

**6. Doküman Ekle** (opsiyonel)
- Mock dosya yükleme alanı
- showToast("Demo: Dosya yükleme simüle edildi", "info")

---

## Buton Aksiyonları

### İlk görünüm
Aktif: **Formu Kaydet** | **Formu Kapat** | **Güncelle** | **Formu Gönder** | **Durum** | **Yazdır**

### Güncelle sonrası
Aktif: **Kapat** | **Kaydet/Kapat** | **Açılış Onayı için Bölümlere Gönder** | **İptal** | **İade** | **Durum**

---

### Kaydet / Kapat
- CSV Değerlendirmesi verilerini localStorage'a kaydet
- showToast("Kaydedildi", "success")
- Ana ekrana dön

### İade
- Gerekçe modalı aç (zorunlu textarea)
- Gerekçe girilince:
  - Form durumunu "Açılış Onayında" olarak geri al
  - simulateMail("Murat Demir (Bölüm Yöneticisi)", "DK-IT CSV'den İade Edildi", gerekce)
  - showToast("Form iade edildi", "warning")
  - Ana ekrana dön

### İptal
- Gerekçe modalı aç + "Bu işlem geri alınamaz" uyarısı
- Onaylanırsa:
  - Formu localStorage'dan sil
  - simulateMail("Murat Demir (Bölüm Yöneticisi)", "DK-IT İptal Edildi", gerekce)
  - showToast("Form iptal edildi", "danger")
  - Ana ekrana dön

### Açılış Onayı için Bölümlere Gönder (primary)
**Çift kontrol mekanizması:**

**Kontrol 1:** Zorunlu alanlar dolu mu?
- Değilse: eksik alanları vurgula, sayfanın tepesine uyarı banner göster, DURUR

**Kontrol 2:** Onaylanmamış Aksiyon Önerisi var mı?
```javascript
// localStorage'da bu form'a ait yanıtsız aksiyon önerisi formu var mı?
const bekleyenOneriler = getAksiyonOnerileri(formId).filter(o => o.durum === 'bekliyor');
if (bekleyenOneriler.length > 0) {
  // Kırmızı banner göster:
  showBanner(
    'danger',
    `${bekleyenOneriler.length} adet onaylanmamış aksiyon önerisi mevcut. ` +
    'Tüm aksiyon önerileri yanıtlanmadan bölümlere gönderilemez.'
  );
  // DURUR
  return;
}
```

Her iki kontrol geçilince:
- Seçilen her bölüm için localStorage'a Aksiyon Önerisi formu oluştur (durum: 'bekliyor')
- Form durumunu "Açılış Onayında" → değiştirme (hâlâ aynı)
- Seçilen bölüm yöneticilerine mail simüle et:
  ```javascript
  secilenBolumler.forEach(bolum => {
    simulateMail(
      `${bolum} Bölüm Yöneticisi`,
      "Aksiyon Önerisi — DK-IT-DH-2026-0001",
      "Değerlendirmeniz bekleniyor"
    );
  });
  // Bilgilendirilecek bölümlere de:
  bilgilendirilecekler.forEach(bolum => {
    simulateMail(bolum + " Bölümü", "Bilgi: DK-IT-DH-2026-0001", "...");
  });
  ```
- showToast("Aksiyon önerisi formları gönderildi ✓", "success")
- 1.5 saniye sonra adim4.html'e yönlendir

---

## Sağ Panel

### Onaylanmamış Öneriler Uyarısı (varsa)
Sarı arka planlı kutu:
```
⚠ Yanıt Bekleyen Aksiyon Önerisi
[N] adet form henüz yanıtlanmadı.
[Adım 4'e Git] butonu
```

### Seçilen Bölümler Özeti
Checkbox'lardan seçilenleri anlık güncelle:
```
Açılış onayı istenen (3):
  ✓ Kalite
  ✓ IT
  ✓ e-Uyum

Bilgilendirilecek (1):
  ✓ Finans
```

### Timeline
Adım 3 aktif olarak göster (Adım 2 tamamlandı).

---

## Onaylanmamış Aksiyon Önerisi Mekanizması — Mock

```javascript
// Aksiyon önerisi oluştur
function createAksiyonOnerisi(formId, bolum) {
  const oneri = {
    id: `AO-${formId}-${bolum}`,
    formId: formId,
    bolum: bolum,
    durum: 'bekliyor', // 'onaylandi' | 'reddedildi' | 'bekliyor'
    yanitlayan: null,
    aksiyon_onerisi: null,
    red_gerekce: null,
    tarih: new Date().toISOString(),
  };
  // localStorage'a kaydet
  saveAksiyonOnerisi(oneri);
  return oneri;
}
```

---

## Kaynak (URS)
4.1.8, 4.1.10, 4.1.24, 4.1.26
