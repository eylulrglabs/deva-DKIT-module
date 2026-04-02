# Adım 1 — DK-IT Başlatma Ekranı (adim1.html)

## Genel Açıklama

Bu ekran, yetkili herhangi bir DEVA kullanıcısının yeni bir DK-IT formu
açtığı ekrandır. Kullanıcı formu doldurur, taslak kaydedebilir ya da
doğrudan Bölüm Yöneticisine gönderebilir.

---

## Sayfa Yapısı

Standart shell (sidebar + header + içerik alanı) kullan.
Breadcrumb: Ana Ekran > DK-IT Başlat

İçerik alanı iki sütuna bölünür:
- Sol (70%): Form alanları
- Sağ (30%): Bilgi paneli (zorunlu alanlar özeti, mevcut taslaklar)

---

## Form Alanları

### Otomatik Dolan Alanlar (disabled, gri arka plan)

| Alan | Değer |
|------|-------|
| Değişikliği Talep Eden | localStorage'daki aktif kullanıcı adı |
| Talep Eden Bölüm | Aktif kullanıcının bölümü |
| Bölüm Yöneticisi | mock.js'den aktif kullanıcının yöneticisi |

Bu 3 alan formun en üstünde, açık gri arka planla gösterilsin.
Üzerinde "Otomatik dolduruldu" etiketi olsun.

### Zorunlu Alanlar (* işareti ile)

**1. Değişiklik Türü ***
- Radio veya select: "Sistem" | "Diğer"
- "Diğer" seçilince altına serbest metin alanı açılsın

**2. Değişiklik Kaynağı ***
- Select: "Değişiklik Kontrolü" | "Proje" | "Diğer"
- "Diğer" seçilince altına serbest metin alanı açılsın
- Altında küçük not: "Bu seçenekler Admin tarafından özelleştirilebilir"

**3. Mevcut Durum ***
- Textarea (3 satır)
- Placeholder: "Sistemin/sürecin şu anki durumunu açıklayın"

**4. Önerilen Durum ***
- Textarea (3 satır)
- Placeholder: "Değişiklik sonrası olmasını istediğiniz durumu açıklayın"

**5. Değişiklik Nedeni ***
- Textarea (3 satır)
- Placeholder: "Bu değişikliği neden yapıyorsunuz?"

**6. Değişikliğin Amacı ve/veya Yararı ***
- Textarea (3 satır)
- Placeholder: "Bu değişiklik ne sağlayacak?"

### Opsiyonel Alanlar

**7. Notlar ve Yorumlar**
- Textarea (5 satır)
- Karakter sayacı göster (sınırsız, sadece bilgi amaçlı)

**8. Ek Dosyalar**
- Dosya yükleme alanı (drag & drop görünümü, mock — gerçek upload yok)
- "Dosya seç veya buraya sürükle" metni
- Tıklayınca showToast("Demo: Dosya yükleme simüle edildi", "info") çağır
- Her "yüklenen" dosya için bir satır göster: dosya adı + açıklama alanı + sil butonu

---

## Buton Aksiyonları

Formun altında 3 buton, sağa hizalı:

### Taslak Kaydet / Kapat
- Tüm alanları kontrol etme (zorunlu değil)
- Form verisini localStorage'a kaydet
- Form ID: "TASLAK-2026-" + 4 haneli sıra no (örn: TASLAK-2026-0001)
- showToast("Taslak kaydedildi: TASLAK-2026-0001", "success")
- simulateMail() ÇAĞIRMA
- ana-ekran.html'e yönlendir

### Taslak İptal / Kapat
- showModal ile onay sor: "Taslak silinecek, emin misiniz?"
- Onaylanırsa localStorage'dan sil
- showToast("Taslak silindi", "warning")
- simulateMail() ÇAĞIRMA
- ana-ekran.html'e yönlendir

### Gönder (primary, vurgulu buton)
- Önce validateForm() çağır
- Zorunlu alan eksikse: eksik alanları kırmızı border ile vurgula, sayfanın tepesine kırmızı uyarı banner'ı göster ("Lütfen zorunlu alanları doldurun"), DURUR
- Tüm alanlar doluysa:
  - Form ID ata: form zaten taslaksa mevcut ID'yi koru, değilse TASLAK-2026-XXXX ata
  - Formu localStorage'a "gönderildi" durumuyla kaydet
  - simulateMail("Murat Demir (Bölüm Yöneticisi)", "DK-IT Başlatıldı", "...")
  - showToast("Form Bölüm Yöneticisine gönderildi", "success")
  - 1.5 saniye sonra adim2.html'e yönlendir

### Durum (ikincil, outline buton)
- Sağ tarafta ayrı bir panel aç (drawer/side panel)
- İçeriği: "Henüz gönderilmedi — Taslak aşamasında" bilgisi
- Kapat butonu

---

## Sağ Panel — Bilgi Paneli

### Zorunlu Alanlar Özeti
Küçük bir checklist göster:
- [ ] Değişiklik türü
- [ ] Değişiklik kaynağı
- [ ] Mevcut durum
- [ ] Önerilen durum
- [ ] Değişiklik nedeni
- [ ] Değişikliğin amacı

Kullanıcı alanı doldurdukça ilgili satır ✓ olarak işaretlensin (JS ile).

### Mevcut Taslaklar
localStorage'daki taslakları listele.
Her satır: Taslak ID + tarih + "Devam Et" butonu.
"Devam Et" tıklanınca o taslağın verisiyle formu doldur.

---

## Validasyon Kuralları

- Tüm * alanları dolu değilse Gönder çalışmaz
- "Diğer" seçili ama açıklama boşsa o alan da zorunlu sayılır
- Validasyon hatası durumunda sayfa yukarı scroll edilir

---

## Form Numaralandırma Mantığı

```javascript
// Taslak numarası
function generateTaslakId() {
  const count = getTaslakCount() + 1;
  return `TASLAK-${new Date().getFullYear()}-${String(count).padStart(4, '0')}`;
}

// Onaylı form numarası (Adım 2'de atanır, burada henüz yok)
// Format: DK-IT-DH-YYYY-NNNN
```

---

## Kaynak (URS)
4.1.1, 4.1.2, 4.1.3, 4.1.4, 4.1.5
