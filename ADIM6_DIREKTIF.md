# Adım 6 — e-Uyum Müdürü Onay Ekranı (adim6.html)

## Genel Açıklama

Bu ekranda iki ayrı e-Uyum onayı gerçekleşir:
1. Açılış onayı: Aksiyon formları dağıtılır
2. Kapatılması onayı: CSV Devreye Alma Bilgilerini doldurur, e-Uyum iki turda onaylar

Sadece "euyum_muduru" rolü tam yetkiyle çalışır.
"csv_sorumlusu" da bu ekranda aktif rol üstlenir.

---

## Sayfa Yapısı

Standart shell kullan.
Breadcrumb: Ana Ekran > DK-IT-DH-2026-0001 > e-Uyum Onayı

İçerik:
- Üst: Süreç aşama göstergesi (hangi onay aşamasındayız)
- Sol (65%): Form + değerlendirme alanı
- Sağ (35%): Aksiyon paneli + timeline

---

## Aşama Göstergesi

Sayfanın üstünde yatay stepper:

```
[1] Açılış Onayı  →  [2] Aksiyon Tamamlama  →  [3] Kapatılması Onayı  →  [4] Kapanış Onayı
```

localStorage'daki forma göre aktif aşamayı vurgula.

---

## AŞAMA 1: Açılış Onayı

### Rol Kontrolü
- euyum_muduru: tam yetki
- Diğerleri: salt okunur + bilgi banner

### Form Görünümü (salt okunur özet)
Tüm DK-IT bilgilerini accordion'lar halinde göster:
- Değişiklik Bilgileri (Adım 1-2)
- CSV Değerlendirmesi (Adım 3)
- Aksiyon Önerileri Özeti (Adım 4)

### Butonlar

**İlk görünüm:** Kapat | Güncelle | Durum | Yazdır

**Güncelle sonrası:** Kapat | Kaydet/Kapat | Onay | İptal | İade | Durum

Durum badge: "Kabul Bekliyor" (güncelle basılınca otomatik değişir)

#### İade
- Gerekçe modalı (zorunlu textarea)
- simulateMail("Selin Yıldız (CSV Sorumlusu)", "e-Uyum İade Etti", gerekce)
- Aksiyon önerisi formları dağıtımı iptal
- showToast("Form CSV'ye iade edildi", "warning")
- adim5.html'e yönlendir

#### İptal
- Gerekçe modalı + "Bu işlem geri alınamaz" uyarısı
- Formu localStorage'dan sil
- simulateMail("Selin Yıldız (CSV Sorumlusu)", "DK-IT İptal Edildi", gerekce)
- showToast("Form iptal edildi", "danger")
- Ana ekrana dön

#### Onay (primary, yeşil)
- Aksiyon formu sorumlularına dağıt (localStorage'daki aksiyonları "dağıtıldı" yap)
- Seçilen tüm aksiyon sahiplerine mail simüle et:
  ```javascript
  aksiyonlar.forEach(a => {
    simulateMail(
      a.bolum + " Aksiyon Sorumlusu",
      "Aksiyon Formunuz Hazır — DK-IT-DH-2026-0001",
      `Hedef tarih: ${a.hedef_tarih}`
    );
  });
  ```
- Form durumunu "Aksiyonlar Gerçekleştiriliyor" yap
- showToast("Açılış onayı verildi, aksiyon formları dağıtıldı ✓", "success")
- Sayfa yeniden yüklenir, Aşama 2'ye geçildi göstergesi

---

## AŞAMA 2: Aksiyon Tamamlama (Bekleme)

Bu aşamada e-Uyum Müdürü için bilgi ekranı göster:

```
Aksiyonlar tamamlanmayı bekliyor.

Toplam aksiyon: [N]
Tamamlanan: [N]
Bekleyen: [N]

[Aksiyon Takip Ekranına Git → adim5.html]
```

İlerleme çubuğu (progress bar): tamamlanan / toplam

---

## AŞAMA 3: Kapatılması Onayı

CSV sorumlusu "Değişikliğin Kapatılması Onayına Gönder" bastıktan sonra
bu aşama aktifleşir.

### CSV Devreye Alma Bilgileri (csv_sorumlusu rolü doldurur)

Üstte sarı uyarı:
```
⚠ Bu alanlar doldurulmadan "Kapatılması Onayına Gönder" butonu çalışmaz.
```

**Uygulamaya Geçiş Tarihi *** (Date input — zorunlu)
**Modül Adı *** (Text input — zorunlu)

Buton: **"Kapatılması Onayına Gönder"**

Tıklanınca:
- Zorunlu alan kontrolü — boşsa vurgula, DURUR
- simulateMail("Kemal Arslan (e-Uyum Müdürü)", "Değişiklik Kapatılması Onayı Bekleniyor", ...)
- showToast("e-Uyum Müdürüne gönderildi ✓", "success")
- Sayfa güncellenir

### e-Uyum Müdürü Kapatılması Onayı

**İlk görünüm:** Kapat | Güncelle | Durum

**Güncelle sonrası:** Kapat | Kaydet/Kapat | Onay | İade | Durum

#### İade
- Gerekçe modalı (zorunlu)
- simulateMail(CSV sorumlusu, "Kapatılması Onayı İade Edildi", gerekce)
- Aksiyon sorumlusuna döner
- showToast("İade edildi", "warning")

#### Onay
- "Değişiklik kapatılması onaylandı" bilgisini localStorage'a kaydet
- simulateMail(CSV sorumlusu, "Kapatılması Onayı Verildi", ...)
- showToast("Onay verildi ✓", "success")
- Sayfa güncellenir, Aşama 4'e geçildi

---

## AŞAMA 4: Kapanış Onayı

### CSV Kapanış Bilgileri

**Amaca Ulaşıldı mı? *** (Radio: Evet / Hayır — zorunlu)
**Açıklama** (Textarea, opsiyonel)

Buton: **"Kapanış Onayına Gönder"**

Tıklanınca:
- Zorunlu alan kontrolü
- simulateMail("Kemal Arslan (e-Uyum Müdürü)", "Kapanış Onayı Bekleniyor", ...)
- showToast("Kapanış onayı için e-Uyum'a gönderildi", "success")

### e-Uyum Müdürü Kapanış Onayı

Aynı Güncelle → Onay / İade akışı.

#### Onay (son onay)
- Form durumunu "Devreye Alma Onayında" yap
- simulateMail(CSV sorumlusu, "Kapanış Onayı Verildi — Adım 7'ye Geçin", ...)
- showToast("Kapanış onayı verildi ✓ — Son adıma geçebilirsiniz", "success")
- Sayfada belirgin buton göster: **"Adım 7 — Kapanışa Geç →"**
- Tıklanınca adim7.html'e yönlendir

---

## Sağ Panel

### Aktif Aşama Bilgisi
Hangi aşamada olduğunu ve ne yapılması gerektiğini göster.

### Mail Geçmişi (Mock)
Bu form için simüle edilen son 5 maili listele:
```
✉ CSV Sorumlularına — 10.03.2026 14:23
✉ Aksiyon Sorumlularına — 11.03.2026 09:15
✉ e-Uyum Müdürüne — 12.03.2026 11:40
```

### Timeline
Adım 6 aktif, diğerleri duruma göre.

---

## Kaynak (URS)
4.1.11, 4.1.17, 4.1.18, 4.1.19, 4.1.20
