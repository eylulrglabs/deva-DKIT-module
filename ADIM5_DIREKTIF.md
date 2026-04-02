# Adım 5 — Aksiyon Tanımlama ve Tamamlama (adim5.html)

## Genel Açıklama

Bu ekran üç farklı alt aşamayı kapsar:
1. CSV sorumlusu aksiyonu tanımlar (Adım 5a)
2. Aksiyon sahibi aksiyonu tamamlar (Adım 5b)
3. Bölüm Yöneticisi ve CSV aksiyon onayı verir (Adım 5c)

Aktif kullanıcı rolüne göre ekranın görünümü değişir.

---

## Sayfa Yapısı

Standart shell kullan.
Breadcrumb: Ana Ekran > DK-IT-DH-2026-0001 > Aksiyon Yönetimi

İçerik:
- Üst: DK-IT özet şeridi + genel aksiyon ilerleme göstergesi
- Ana alan: Tab yapısı
  - "Aksiyon Önerileri" sekmesi
  - "Aksiyonlar" sekmesi

---

## Sekme 1: Aksiyon Önerileri

Adım 4'ten gelen tüm Aksiyon Önerisi formlarını listele.

Her satır:
```
Bölüm | Yanıt | Aksiyon Önerisi özeti | Durum badge | İşlem butonu
```

Durum badge'leri:
- "Bekliyor" → sarı
- "Onaylandı" → yeşil
- "Reddedildi" → kırmızı

**CSV sorumlusu** rolü için her "Onaylandı" satırında:
→ **"Aksiyon Tanımla"** butonu görünsün

---

## Aksiyon Tanımlama (CSV Sorumlusu)

"Aksiyon Tanımla" butonuna tıklanınca:

### Pop-up Modal

```
Başlık: "Yeni Aksiyon Tanımlanacak"
İçerik: "Bu işleme devam etmek istiyor musunuz?"
Butonlar: "Devam Et" (yeşil) | "Vazgeç"
```

"Devam Et" tıklanınca modal kapanır, sayfada "Aksiyon Tanımlama Formu" açılır:

### Aksiyon Tanımlama Formu

**Değişikliğin devreye alınması için zorunlu mu? *** (Radio: Evet / Hayır)

**Aksiyon Sorumlusu Bölüm *** (Select: MOCK_BOLUMLER)

**Hedef Tarih *** (Date input)

**Öngörülen Faaliyet *** (Textarea, 3 satır)

**Gerçekleşen Faaliyet** (disabled — aksiyon sahibi dolduracak)

**Bir Doküman Üretildi mi?** (disabled — aksiyon sahibi dolduracak)

**Notlar** (Textarea, opsiyonel)

**Ek Dosyalar** (mock upload)

Butonlar: **Kaydet/Kapat** | **Aksiyonu Kaydet** (primary)

"Aksiyonu Kaydet" tıklanınca:
- Zorunlu alanları kontrol et
- Aksiyon nesnesini oluştur ve localStorage'a kaydet:
  ```javascript
  {
    id: `AKS-${formId}-${Date.now()}`,
    formId: formId,
    bolum: secilen_bolum,
    hedef_tarih: hedef_tarih,
    ongolunen_faaliyet: faaliyet,
    gerceklesen_faaliyet: null,
    dokuman_uretildi: null,
    durum: 'kabul_bekliyor',
    sorumlu: null,
  }
  ```
- simulateMail("[Sorumlu Bölüm] Aksiyon Sahibi", "Yeni Aksiyon Tanımlandı", hedef tarih + faaliyet)
- showToast("Aksiyon tanımlandı ✓", "success")
- Listeyi güncelle

---

## Sekme 2: Aksiyonlar

Tanımlanmış tüm aksiyonları listele.

Her satır:
```
Aksiyon ID | Bölüm | Sorumlu | Hedef Tarih | Durum | İşlem
```

Hedef tarih geçmişse satırı kırmızı arka planla göster + "Gecikmiş" badge.

---

## Aksiyon Sahibinin Aksiyonu Tamamlaması

Kullanıcı rolü uygunsa (bolum_yoneticisi veya aksiyonun sorumlu bölümü) "İşlem" sütununda:
→ **"Aksiyonu Aç"** butonu

Tıklanınca aksiyon detay paneli açılır:

### İlk görünüm
Aktif: **Kapat** | **Güncelle** | **Yazdır**

### Güncelle sonrası
Aktif: **Kapat** | **Kaydet/Kapat** | **Aksiyonu Kabul Et** | **İade** | **Yazdır**

### "Aksiyonu Kabul Et" tıklanınca:
- Aksiyon durumunu "işlem_bekliyor" yap
- showToast("Aksiyon kabul edildi, tamamlamanız bekleniyor", "info")
- Butonları değiştir: **Kapat** | **Kaydet/Kapat** | **Aksiyonu Tamamla** | **İade** | **Yazdır**

### Aksiyon Tamamlama Formu

**Gerçekleşen Faaliyet *** (Textarea, 3 satır — zorunlu)

**Bir Doküman Üretildi mi? ***
- Radio: Evet / Hayır

**Hayır seçilince:**
→ "Aksiyonu Tamamla" butonu aktifleşir

**Evet seçilince:**
→ Doküman yükleme alanı açılır

#### Doküman Yükleme + Şifre Onayı

Mock yükleme alanı (PDF/JPG/PNG simgesi):
- "Dosya seç" tıklanınca mock dosya oluştur: "belge_v1.pdf"
- Dosya satırı göster: ad + açıklama alanı + "Onay Gerekli" badge

**Yükleme onayı:**
Sistem onay satırı açar:
```
[Dosya adı]  |  Yükleyen: [currentUser.ad]  |  Tarih: [bugün]
[Şifrenizi girerek onaylayın]
Şifre: [input, type=password, placeholder="Şifrenizi girin"]
[Onayla butonu]
```

"Onayla" tıklanınca:
- Şifre alanı boşsa: "Şifre gereklidir" hatası
- Doluysa (demo — herhangi bir şifre kabul edilir):
  - "Onay Gerekli" badge → "Onaylandı ✓" (yeşil) badge'e dönüşür
  - Audit trail satırı ekle (sadece görsel):
    ```
    [currentUser.ad] | [tarih saat] | Doküman yüklendi ve onaylandı
    ```
  - "Aksiyonu Tamamla" butonu aktifleşir

**Hatalı Doküman:**
Her dosya satırında "Sil" butonu:
- Silince satır kalkar, yeni dosya yüklenebilir

---

### "Aksiyonu Tamamla" tıklanınca:

- Zorunlu alanları kontrol et (gerçekleşen faaliyet + doküman onayı)
- Aksiyon durumunu "bolum_yoneticisi_onayinda" yap
- simulateMail("Murat Demir (Bölüm Yöneticisi)", "Aksiyon Tamamlandı — Onayınız Bekleniyor", ...)
- showToast("Aksiyon Bölüm Yöneticisi onayına gönderildi", "success")
- Listeyi güncelle

---

## Bölüm Yöneticisi Onayı (Adım 5c)

Kullanıcı "bolum_yoneticisi" rolündeyse ve aksiyonun durumu "bolum_yoneticisi_onayinda":
→ Aksiyon satırında **"Onayla / İade"** butonu göster

Tıklanınca:
**Onay** → Aksiyon durumu "csv_onayinda" → simulateMail(CSV sorumlusu, ...)
**İade** → Gerekçe modalı → Aksiyon durumu "işlem_bekliyor" → simulateMail(aksiyon sahibi, ...)

---

## CSV Son Aksiyon Onayı

CSV sorumlusu rolündeyse ve aksiyon "csv_onayinda":
→ **"Kontrol Et / Onayla"** butonu

Modal aç:
```
Başlık: "Aksiyon Dokümanlarını Onayla"
İçerik: Yüklenen dokümanlar listesi + şifre alanı
Butonlar: "Onayla" | "İade Et"
```

Onaylanırsa:
- simulateMail(aksiyon sahibine, "Aksiyon Onaylandı", ...)
- Aksiyon durumu "tamamlandi"
- Tüm aksiyonlar tamamlandıysa: "Değişikliğin Kapatılması Onayına Gönder" butonu aktifleşir (sayfanın üstünde)

---

## "Değişikliğin Kapatılması Onayına Gönder" Butonu

Tüm aksiyonlar "tamamlandi" durumundaysa üstte belirgin buton:

Tıklanınca:
- simulateMail("Kemal Arslan (e-Uyum Müdürü)", "DK-IT Kapatılması Onayına Gönderildi", ...)
- showToast("e-Uyum Müdürüne gönderildi ✓", "success")
- 1.5 saniye sonra adim6.html'e yönlendir

---

## Hedef Tarih Uyarı Mekanizması

```javascript
// Sayfa yüklendiğinde kontrol et
function checkDeadlines() {
  const aksiyonlar = getAksiyonlar(formId);
  const bugun = new Date();
  aksiyonlar.forEach(a => {
    const hedef = new Date(a.hedef_tarih);
    if (hedef <= bugun && a.durum !== 'tamamlandi') {
      simulateMail(
        a.bolum + " Sorumlusu + Yöneticisi",
        "Aksiyon Termin Uyarısı",
        `Hedef tarih: ${a.hedef_tarih} — Aksiyon tamamlanmadı`
      );
    }
  });
}
```

---

## Kaynak (URS)
4.1.10, 4.1.12, 4.1.13, 4.1.14, 4.1.15, 4.1.28
