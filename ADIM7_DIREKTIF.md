# Adım 7 — Kapanış Ekranı (adim7.html)

## Genel Açıklama

DK-IT sürecinin son adımıdır. CSV sorumlusu izleme kararını verir ve
formu kapatır. Kapandıktan sonra form salt okunur arşiv haline gelir.
Sadece "csv_sorumlusu" rolü işlem yapabilir.

---

## Sayfa Yapısı

Standart shell kullan.
Breadcrumb: Ana Ekran > DK-IT-DH-2026-0001 > Kapanış

İçerik:
- Üst: Süreç tamamlanma özeti (tüm adımlar tamamlandı göstergesi)
- Sol (60%): Kapanış formu
- Sağ (40%): DK-IT tam özeti + audit trail

---

## Üst Banner — Tebrik

Yeşil arka planlı belirgin banner:
```
✓ Tüm aksiyonlar tamamlandı ve e-Uyum onayı alındı.
  Son adım: İzleme kararını verin ve değişikliği kapatın.
```

---

## Bölüm 1: DK-IT Özet Kartları (salt okunur)

4 özet kart yan yana:
```
[Toplam Aksiyon: 3]  [Tamamlanan: 3]  [Bölüm Sayısı: 2]  [Süre: 22 gün]
```

---

## Bölüm 2: İzleme Bilgileri Formu

Üstte sarı uyarı:
```
⚠ "İzleme Gerekli mi?" sorusu yanıtlanmadan "Değişikliği Kapat" butonu çalışmaz.
```

### İzleme Gerekli mi? *** (zorunlu)

İki büyük seçenek kartı:

**EVET** — İzleme yapılacak
**HAYIR** — İzleme gerekmiyor

---

### EVET seçilince:

**İzleme Tarihi *** (Date input — zorunlu)
- Bugünden sonraki bir tarih seçilmeli
- Geçmiş tarih seçilirse: "İzleme tarihi bugünden sonra olmalıdır" hatası

İzleme tarihi girilince:
```
ℹ Bu tarihten önce "Değişikliği Kapat" butonu aktif olmaz.
  İzleme tarihi: [seçilen tarih]
  Bugün: [bugün]
  Kalan: [X gün]
```

Tarih geldiyse (demo amaçlı: "Tarihi Geç" butonu ekle — test için):
→ "Değişikliği Kapat" butonu aktifleşir

---

### HAYIR seçilince:

Herhangi bir ek alan yok.
"Değişikliği Kapat" butonu hemen aktifleşir.

---

## Buton Aksiyonları

### Üst buton grubu (her zaman görünür):
**Kapat** | **Güncelle** | **Durum** | **Yazdır**

### Güncelle sonrası alt buton grubu:
**Kapat** | **Kaydet/Kapat** | **Değişikliği Kapat** (koşullu aktif) | **Durum**

---

### Kaydet / Kapat
- İzleme bilgilerini kaydet
- showToast("Kaydedildi", "success")
- Ana ekrana dön

### Değişikliği Kapat (primary, yeşil — koşullu aktif)

Aktifleşme koşulları:
- İzleme sorusu yanıtlandı VE
- Hayır seçildiyse: direkt aktif
- Evet seçildiyse: izleme tarihi geldi veya "Tarihi Geç" butonuna basıldı

Tıklanınca:

**Son onay modalı:**
```
Başlık: "Değişikliği Kapatmak Üzeresiniz"
İçerik:
  Form: DK-IT-DH-2026-0001
  Kapatma tarihi: [bugün]
  İzleme: [Evet - [tarih] / Hayır]

  Bu işlem geri alınamaz. Form arşivlenecek.

Butonlar: "Evet, Kapat" (yeşil) | "Vazgeç"
```

Onaylanınca:
- Form durumunu "DK Kapandı" yap
- Form için "kapanma_tarihi" ve "kapanan_kullanici" kaydet
- Tüm ilgili kişilere mail simüle et:
  ```javascript
  const ilgiliKisiler = [
    "Ayşe Kaya (Form Sahibi)",
    "Murat Demir (Bölüm Yöneticisi)",
    "Selin Yıldız (CSV Sorumlusu)",
    "Kemal Arslan (e-Uyum Müdürü)",
  ];
  ilgiliKisiler.forEach(kisi => {
    simulateMail(kisi, "DK-IT Kapatıldı — DK-IT-DH-2026-0001", "Değişiklik başarıyla tamamlandı.");
  });
  ```
- showToast("DK-IT başarıyla kapatıldı ✓", "success")
- 2 saniye sonra "Kapanış Özeti" görünümüne geç (aynı sayfa, farklı görünüm)

---

## Kapanış Sonrası Görünüm

Sayfa tamamen değişir:

### Üst Kutlama Banner'ı
```
🎉  DK-IT-DH-2026-0001 başarıyla kapatıldı
    Kapanma tarihi: [tarih]
    Kapatan: Selin Yıldız (CSV Sorumlusu)
```

### Tüm form bilgileri salt okunur gösterilir

Düzenleme butonu yok.
Sadece: **Ana Ekrana Dön** | **Yazdır** | **Excel'e Aktar** (mock toast)

### Kırmızı uyarı kutusu
```
🔒 Bu form arşivlenmiştir.
   Silinemez, değiştirilemez ve üzerine yazılamaz.
   21 CFR Part 11 ve EU GMP Annex 11 uyumlu kayıt.
```

---

## Sağ Panel

### Audit Trail (Mock)

Tüm süreci kronolojik göster:
```
10.03.2026 09:00  Ayşe Kaya          Form oluşturuldu
10.03.2026 10:15  Murat Demir        Bölüm Yöneticisi onayladı
10.03.2026 11:30  Selin Yıldız       CSV değerlendirmesi tamamlandı
11.03.2026 09:00  Fatma Çelik        Aksiyon önerisi gönderildi (Kalite)
11.03.2026 14:20  Murat Demir        Aksiyon önerisi onaylandı (IT)
12.03.2026 10:00  Selin Yıldız       Aksiyonlar tanımlandı
13.03.2026 15:00  [Aksiyon Sahibi]   Aksiyon tamamlandı
14.03.2026 09:30  Kemal Arslan       e-Uyum açılış onayı verildi
20.03.2026 11:00  Kemal Arslan       Kapanış onayı verildi
20.03.2026 11:15  Selin Yıldız       DK-IT kapatıldı ✓
```

Her satır: tarih-saat | kullanıcı | işlem
Satırlar alternating arka plan (çift satırlar hafif gri).

### Süreç Özeti

```
Açılma tarihi: 10.03.2026
Kapanma tarihi: [tarih]
Toplam süre: [X gün]
Toplam aksiyon: 3
Etkilenen bölüm: 2
Son form no: DK-IT-DH-2026-0001
```

---

## Demo Kolaylığı — Test Butonu

Sayfanın en altında, küçük ve soluk görünümde (demo amaçlı):
```
[Geliştirici: İzleme Tarihini Bugüne Al]
```
Tıklanınca izleme tarihini bugün olarak ayarlar, "Değişikliği Kapat" aktifleşir.

---

## Kaynak (URS)
4.1.21, 4.3.3, 4.3.6, 4.3.8, 4.3.9, 4.3.17
