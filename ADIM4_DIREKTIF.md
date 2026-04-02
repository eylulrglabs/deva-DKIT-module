# Adım 4 — Aksiyon Önerisi Formu (adim4.html)

## Genel Açıklama

Etkilenen bölüm yöneticisinin "Bölümünüzün aksiyon alması gerekiyor mu?"
sorusunu yanıtladığı ekrandır. Her bölüm yöneticisi sadece kendi bölümünün
Aksiyon Önerisi formunu görür ve yanıtlar.

---

## Sayfa Yapısı

Standart shell kullan.
Breadcrumb: Ana Ekran > DK-IT-DH-2026-0001 > Aksiyon Önerisi

İçerik:
- Üst: Form başlığı + DK-IT özet bilgisi (salt okunur şerit)
- Sol (65%): Aksiyon Önerisi formu
- Sağ (35%): Bölüm bilgisi + diğer bölümlerin durumu (isim vermeden)

---

## Rol Kontrolü

```javascript
// Sadece bolum_yoneticisi rolü form görebilir ve yanıtlayabilir
if (currentUser.rol !== 'bolum_yoneticisi') {
  showBanner('info', 'Bu formu görüntüleme yetkiniz var ancak yanıt veremezsiniz.');
  // Tüm butonları gizle
}

// Her yönetici sadece kendi bölümünün formunu görebilir
const mevcutOneri = getAksiyonOnerisi(formId, currentUser.bolum);
if (!mevcutOneri) {
  showBanner('warning', 'Bu form için bölümünüze atanmış bir aksiyon önerisi bulunmuyor.');
}
```

---

## Üst Özet Şeridi (salt okunur)

```
DK-IT-DH-2026-0001  |  ERP Sistem Güncellemesi  |  Değişiklik Sınıfı: Majör  |  CSV Sorumlusu: Selin Yıldız
```

---

## Ana Form

### Bölüm Bilgisi Kutusu (salt okunur, mavi arka plan)

```
Bu form: [currentUser.bolum] bölümüne gönderildi
Değerlendiren: [currentUser.ad]
Gönderilme tarihi: [tarih]
```

### Ana Karar Sorusu

Büyük, belirgin şekilde göster:

```
Bölümünüzün bu değişiklik için aksiyon alması gerekiyor mu?
```

İki büyük radio/card buton:
- **EVET** — "Aksiyon alacağız" (yeşil kenarlık)
- **HAYIR** — "Aksiyon gerekmez" (kırmızı kenarlık)

Seçim yapılmadan diğer alanlar görünmesin.

---

### Evet Seçilince Göster

**Aksiyon Önerisi *** (zorunlu)
- Textarea (5 satır)
- Placeholder: "Bölümünüzün bu değişiklik için yapacağı faaliyeti açıklayın"

**Notlar** (opsiyonel)
- Textarea (3 satır)

Butonlar: **Kaydet/Kapat** | **Onay** (yeşil, primary)

"Onay" tıklanınca:
- Aksiyon önerisi alanı boşsa: vurgula, DURUR
- Doluysa:
  - Aksiyon önerisini localStorage'a kaydet (durum: 'onaylandi')
  - simulateMail("Selin Yıldız (CSV Sorumlusu)", "Aksiyon Önerisi Onaylandı", öneri içeriği)
  - showToast("Aksiyon önerisi onaylandı ✓", "success")
  - 1.5 saniye sonra adim5.html'e yönlendir

---

### Hayır Seçilince Göster

**Açıklama *** (zorunlu)
- Textarea (3 satır)
- Placeholder: "Neden aksiyon gerekmediğini açıklayın"

Butonlar: **Kaydet/Kapat** | **Red** (kırmızı)

"Red" tıklanınca:
- Açıklama boşsa: vurgula, DURUR
- Doluysa:
  - showModal başlık: "Reddinizi Onaylayın"
  - İçerik: "Bu işlemi onaylıyor musunuz? Bölümünüzden aksiyon beklenmeyecek."
  - Onaylanırsa:
    - Aksiyon önerisini localStorage'a kaydet (durum: 'reddedildi')
    - simulateMail("Selin Yıldız (CSV Sorumlusu)", "Aksiyon Önerisi Reddedildi", red_gerekce)
    - showToast("Red bildirimi gönderildi", "warning")
    - Ana ekrana dön

---

## Buton Aksiyonları — Özet

### İlk görünüm (Güncelle basılmadan)
Aktif: **Kapat** | **Güncelle** | **Kaydet** | **Yazdır**

### Güncelle sonrası
Aktif: **Kapat** | **Kaydet/Kapat** | **Onay** (Evet seçiliyse) | **Red** (Hayır seçiliyse)

### Kapat
- Ana ekrana dön

---

## Sağ Panel

### Bölüm Durumu
```
Sizin bölümünüz: [currentUser.bolum]
Durum: Yanıt Bekleniyor
```

### Diğer Bölümlerin Durumu (isim vermeden)
```
Toplam bölüm: 3
Yanıtlanan: 1
Bekleyen: 2
```
Yuvarlak progress indicator göster.

### Önemli Hatırlatma Kutusu
Sarı arka plan:
```
Yanıt vermeden bu sayfayı kapattığınızda form "askıda" kalır
ve CSV sorumlusu ilerleyemez.
```

---

## Askıda Kalma Durumu (Senaryo C)

Eğer kullanıcı sayfayı yanıt vermeden kapatırsa:
- Aksiyon önerisi durumu "bekliyor" olarak kalır
- Adım 3'teki "Bölümlere Gönder" butonu bu öneriden dolayı çalışmaz
- Ana ekranda bu form için sarı uyarı ikonu göster

---

## Kaynak (URS)
4.1.9, 4.1.30
