# DK-IT Demo Ekran Güncellemeleri — Claude Code Direktifi

Bu prompt, mevcut DK-IT demo ekranlarına aşağıdaki 5 değişikliği uygulamak için hazırlanmıştır.
Her değişiklik bağımsız bir görev olarak tanımlanmıştır; sırayla uygula.

---

## BAĞLAM

- Demo: HTML/CSS/JS tabanlı, rol bazlı (kullanici, bolum_yoneticisi, csv_sorumlusu, euyum_muduru)
- Tüm değişiklikler Türkçe arayüzde görünür olmalıdır
- Mevcut stil ve bileşen yapısına uygun kal; yeni bileşen ekleme gerekiyorsa aynı CSS değişkenlerini kullan
- Her görevin sonunda ilgili ekranı tarayıcıda render edebilir hale getir

---

## GÖREV 1 — Değişiklik Kategorisi Alanı (URS 4.1.4)

**Etkilenen dosya:** `[form_baslat ekranının bulunduğu dosya — ör. 01_form_baslat.html veya kullanici.html]`

### Yapılacaklar

1. **"Değişiklik Türü"** alanını bul (Sistem / Diğer seçenekli dropdown).

2. "Değişiklik Türü" değeri `Sistem` seçildiğinde, hemen altında **"Değişiklik Kategorisi"** dropdown alanı görünür hale gelsin:
   - Varsayılan olarak gizli (`display: none`)
   - Sistem seçilince görünür (`display: block`) ve `required` olsun
   - Sistem dışı seçimde tekrar gizlensin ve `required` kaldırılsın

3. Dropdown seçenekleri:
   ```
   -- Seçiniz --
   SAP
   QMex
   QDMS
   eBA
   2D
   Eğitim Modülü
   Diğer
   ```

4. Form gönderilirken (Gönder / Taslak Kaydet butonu) Değişiklik Türü = Sistem iken Değişiklik Kategorisi boşsa:
   - Hata mesajı göster: `"Değişiklik Kategorisi zorunludur."`
   - Forma odaklan, gönderimi engelle

5. Seçilen kategori değerini form state'ine / hidden input'a kaydet; sonraki adımlarda okunabilir olsun.

### Örnek JS mantığı
```javascript
turSelect.addEventListener('change', () => {
  const kategoriWrapper = document.getElementById('kategoriWrapper');
  const kategoriSelect = document.getElementById('degisiklikKategorisi');
  if (turSelect.value === 'Sistem') {
    kategoriWrapper.style.display = 'block';
    kategoriSelect.required = true;
  } else {
    kategoriWrapper.style.display = 'none';
    kategoriSelect.required = false;
    kategoriSelect.value = '';
  }
});
```

---

## GÖREV 2 — SAP Request Onay Akışı Tetikleme (URS 4.1.4)

**Etkilenen dosya:** `[CSV sorumlusunun aksiyon dağıtım ekranı — ör. 05_csv_aksiyon_tanimlama.html veya csv_sorumlusu.html]`

### Yapılacaklar

1. CSV sorumlusu aksiyon formunu dağıtırken ("Formu Gönder" / "Aksiyon Dağıt" butonu tetiklendiğinde), form state'inden **Değişiklik Kategorisi** değerini oku.

2. Değişiklik Kategorisi = `SAP` ise:
   - Standart dağıtım bildirimi gösterildikten hemen sonra ek bir **bildirim kutusu / modal** göster:
     ```
     ⚠️ SAP Değişikliği — Request Onay Akışı Başlatıldı
     Bu değişiklik SAP kategorisinde olduğu için standart akışa ek olarak
     Request Onay Akışı otomatik olarak başlatılmıştır.
     İlgili kişilere bildirim gönderildi.
     ```
   - Modal'da "Tamam" butonu bulunsun; tıklanınca kapansın.

3. SAP dışı kategorilerde bu modal **gösterilmemelidir**.

4. Bildirim kutusu mevcut uyarı/modal bileşeninin stilini kullan; yoksa sarı kenarlıklı (`#F59E0B`) bir `div.alert-warning` olarak ekle.

---

## GÖREV 3 — SAP Ek Doküman Yükleme Süreci (URS 4.1.34 / 4.1.35)

**Etkilenen dosya:** `[Aksiyon sahibinin tamamlama ekranı — ör. 07_aksiyon_tamamla.html veya kullanici_aksiyon.html]`

### Yapılacaklar

Değişiklik Kategorisi = `SAP` olan aksiyonlarda, normal doküman yükleme alanının altına **aşamalı SAP doküman paneli** ekle.

#### Panel başlığı
```
📋 SAP Değişiklik Dokümanları
```

#### 3 aşamalı yapı — her aşama bir kart/sekme olarak göster

**Aşama 1 — QA Öncesi (Uyarlama)**
- Durum etiketi: `Bekliyor` / `Tamamlandı` / `İade Edildi`
- Yükleme alanı: `Ek-1: Uyarlama Ekran Görüntüsü (.docx / .doc)`
- Yükleme zorunlu; dosya seçilmeden "QA Onayına Gönder" butonu disabled olsun
- "QA Onayına Gönder" butonuna tıklanınca durum `CSV Kontrolünde` olarak güncellenir ve başarı mesajı gösterilir

**Aşama 2 — QA Taşıma Sonrası**
- Aşama 1 tamamlanmadan bu panel kilitli görünsün (opacity: 0.4, pointer-events: none)
- Yükleme alanları:
  - `Ek-2: QA Taşıma Ekran Görüntüsü`
  - `Request Tanımı (PDF / Word)`
- "PRD Onayına Gönder" butonu; her iki dosya seçilmeden disabled

**Aşama 3 — PRD Sonrası**
- Aşama 2 tamamlanmadan kilitli
- Yükleme alanları:
  - `Ek-3: PRD Taşıma Ekran Görüntüsü`
  - `Ek-4: Canlı Sistem Uyarlama Ekran Görüntüsü (.docx / .doc)`
- "Tamamla" butonu; her iki dosya seçilmeden disabled

#### İade durumu
- CSV sorumlusundan iade geldiğinde ilgili aşamanın durumu `İade Edildi` (kırmızı etiket) olsun
- İade nedeni metni aşama kartının altında görünsün
- Dosyayı yeniden yükleme ve tekrar gönderme mümkün olsun

#### SAP dışı aksiyonlarda bu panel tamamen gizli olsun.

---

## GÖREV 4 — CSV Sorumlusu: SAP Doküman Kontrol Ekranı (URS 4.1.34)

**Etkilenen dosya:** `[CSV sorumlusunun belge onay ekranı — ör. 09_csv_belge_onay.html veya csv_sorumlusu_onay.html]`

### Yapılacaklar

Aksiyon SAP kategorisindeyse, mevcut belge onay listesinin altına **SAP Aşama Kontrol Paneli** ekle.

Her aşama için ayrı bir satır/kart:

| Aşama | Yüklenen Dosya | Kontrol Butonu | İade Butonu |
|-------|---------------|----------------|-------------|
| Ek-1 Uyarlama (QA Öncesi) | dosya adı + indirme linki | ✅ Onayla | ↩ İade Et |
| Ek-2 QA Taşıma | dosya adı + indirme linki | ✅ Onayla | ↩ İade Et |
| Request Tanımı | dosya adı + indirme linki | ✅ Onayla | ↩ İade Et |
| Ek-3 PRD Taşıma | dosya adı + indirme linki | ✅ Onayla | ↩ İade Et |
| Ek-4 Canlı Uyarlama | dosya adı + indirme linki | ✅ Onayla | ↩ İade Et |

- **İade Et** tıklanınca: iade nedeni zorunlu metin alanı açılsın; "Gönder" ile iade kaydedilsin ve aksiyon sahibine bildirim simüle edilsin
- Onaylanan satır yeşil arka plan + `✓ Onaylandı` etiketi alsın
- İade edilen satır kırmızı arka plan + `✗ İade Edildi` etiketi alsın

---

## GÖREV 5 — Adım E-posta Bildirimleri (URS 4.1.36)

**Etkilenen dosyalar:** Tüm rol ekranları (her adım geçişi olan butonların bulunduğu her dosya)

### Yapılacaklar

Demo'da her iş akışı adımı geçişi (Gönder, Onayla, İade Et, İptal Et, vb.) tetiklendiğinde:

1. Ekranın sağ alt köşesinde **toast bildirimi** göster (3 saniye, sonra kaybolur):
   ```
   ✉️ E-posta gönderildi
   Alıcı: [ilgili rolün adı]
   Konu: DK-IT [form no] — [adım adı]
   ```

2. Toast bileşeni mevcut değilse şu yapıyla ekle:
   ```html
   <div id="emailToast" class="toast-notification" style="display:none;">
     <span class="toast-icon">✉️</span>
     <div class="toast-content">
       <strong id="toastTitle"></strong>
       <span id="toastBody"></span>
     </div>
   </div>
   ```
   ```css
   .toast-notification {
     position: fixed;
     bottom: 24px;
     right: 24px;
     background: #1F4E79;
     color: #fff;
     padding: 12px 18px;
     border-radius: 8px;
     box-shadow: 0 4px 12px rgba(0,0,0,0.2);
     z-index: 9999;
     min-width: 280px;
     animation: fadeInUp 0.3s ease;
   }
   @keyframes fadeInUp {
     from { opacity: 0; transform: translateY(12px); }
     to   { opacity: 1; transform: translateY(0); }
   }
   ```

3. Her buton için alıcı ve konu eşlemesi:

   | Buton / Eylem | Alıcı | Konu |
   |---------------|-------|------|
   | Form Gönder (kullanıcı) | Bölüm Yöneticisi | Yeni DK-IT Formu — Onay Bekleniyor |
   | CSV'ye Gönder (yönetici) | CSV Sorumlusu | DK-IT Formu — CSV Havuzuna Düştü |
   | Aksiyon Dağıt (CSV) | İlgili Bölüm Yöneticileri | Aksiyon Önerisi — Değerlendirmeniz Bekleniyor |
   | Onay (yönetici — aksiyon önerisi) | CSV Sorumlusu | Aksiyon Önerisi Onaylandı |
   | Red (yönetici — aksiyon önerisi) | CSV Sorumlusu | Aksiyon Önerisi Reddedildi |
   | e-Uyum'a Gönder (CSV) | e-Uyum Müdürü | DK-IT Formu — Açılış Onayı Bekleniyor |
   | Açılış Onayı (e-Uyum) | Aksiyon Sahibi | Aksiyonunuz Açıldı — Kabul Bekleniyor |
   | Aksiyonu Tamamla (kullanıcı) | Bölüm Yöneticisi | Aksiyon Tamamlandı — Onayınız Bekleniyor |
   | Aksiyon Onayla (yönetici) | CSV Sorumlusu | Aksiyon Onaylandı — Belge Kontrolü Bekleniyor |
   | Belge Onayla (CSV) | Aksiyon Sahibi | Belgeniz Onaylandı |
   | İade Et (herhangi bir adım) | Bir önceki adımın sorumlusu | DK-IT İade Edildi — Güncelleme Gerekiyor |
   | Kapatma Onayına Gönder (CSV) | e-Uyum Müdürü | Değişiklik Kapatma Onayı Bekleniyor |
   | Kapanış Onayı (e-Uyum) | CSV Sorumlusu | Kapanış Onaylandı |
   | Değişikliği Kapat (CSV) | Tüm İlgililer | DK-IT Formu Kapatıldı |

4. Toast'ı tetikleyen yardımcı fonksiyon tüm ekranlarda ortak bir `utils.js` veya inline `<script>` bloğu olarak tanımla:
   ```javascript
   function showEmailToast(alici, konu) {
     const toast = document.getElementById('emailToast');
     document.getElementById('toastTitle').textContent = 'E-posta gönderildi → ' + alici;
     document.getElementById('toastBody').textContent = konu;
     toast.style.display = 'flex';
     setTimeout(() => { toast.style.display = 'none'; }, 3000);
   }
   ```

---

## GÖREV 6 — Filtreleme ve Sıralama (URS 4.1.37)

**Etkilenen dosya:** `[DK Formları listesi ekranı — ör. 03_dk_listesi.html veya tüm rollerin liste görünümü]`

### Yapılacaklar

Mevcut liste/tablo bileşenine aşağıdaki kontrolleri ekle:

#### Üst filtre çubuğu (tablo başlığının üstüne)
```
[ Tarih ▲▼ ]  [ Lokasyon ▼ ]  [ Tarih Aralığı: Başlangıç — Bitiş ]  [ 🔍 Anahtar Kelime ]  [ Durum ▼ ]  [ Temizle ]
```

#### 1. Tarih Sıralama
- "Tarih" sütun başlığına tıklanınca artan ↑ / azalan ↓ sıralama toggle etsin
- Aktif sıralama yönü sütun başlığında ok ikonu ile gösterilsin

#### 2. Lokasyon Filtresi
- Dropdown: `Tümü | DH | ÇH | ÇK | KT`
- Seçim değişince liste anında filtrele

#### 3. Tarih Aralığı Filtresi
- İki `<input type="date">` alanı: Başlangıç ve Bitiş
- Her iki alan doluyken listeyi filtrele; yalnızca biri doluysa filtre uygulanmasın

#### 4. Anahtar Kelime Arama
- `<input type="text" placeholder="Rapor No, açıklama...">` 
- Her tuş vuruşunda (`input` event) tablo satırlarını filtrele
- Rapor Numarası, Formun Durumu, Hazırlayan Bölüm alanlarında arar

#### 5. Durum Filtresi
- Dropdown seçenekleri:
  ```
  Tümü
  Açılış Onayında
  Aksiyonlar Gerçekleştiriliyor
  Bölüm Yöneticisi Onayında
  CSV Onayında
  Devreye Alma Onayında
  DK Kapandı
  Hazırlanıyor
  İade Edildi
  ```

#### 6. Temizle Butonu
- Tüm filtreleri sıfırla, listeyi tam haliyle göster

#### JS Mantığı (örnek yapı)
```javascript
function applyFilters() {
  const lokasyon = document.getElementById('filterLokasyon').value;
  const durum    = document.getElementById('filterDurum').value;
  const keyword  = document.getElementById('filterKeyword').value.toLowerCase();
  const baslangic = document.getElementById('filterBaslangic').value;
  const bitis    = document.getElementById('filterBitis').value;

  document.querySelectorAll('#dkTable tbody tr').forEach(row => {
    const rowLokasyon = row.dataset.lokasyon || '';
    const rowDurum    = row.dataset.durum || '';
    const rowText     = row.textContent.toLowerCase();
    const rowTarih    = row.dataset.tarih || '';

    const lokMatch  = !lokasyon || rowLokasyon === lokasyon;
    const durMatch  = !durum    || rowDurum === durum;
    const kwMatch   = !keyword  || rowText.includes(keyword);
    const tarihMatch = (!baslangic || !bitis) ? true :
                       (rowTarih >= baslangic && rowTarih <= bitis);

    row.style.display = (lokMatch && durMatch && kwMatch && tarihMatch) ? '' : 'none';
  });
}

// Her kontrole event listener ekle
['filterLokasyon','filterDurum','filterKeyword','filterBaslangic','filterBitis']
  .forEach(id => document.getElementById(id)
    .addEventListener('change', applyFilters));
document.getElementById('filterKeyword')
  .addEventListener('input', applyFilters);
```

#### Sıralama JS (örnek)
```javascript
let sortAsc = true;
document.getElementById('thTarih').addEventListener('click', () => {
  const tbody = document.querySelector('#dkTable tbody');
  const rows  = Array.from(tbody.querySelectorAll('tr'));
  rows.sort((a, b) => {
    const da = a.dataset.tarih, db = b.dataset.tarih;
    return sortAsc ? da.localeCompare(db) : db.localeCompare(da);
  });
  sortAsc = !sortAsc;
  rows.forEach(r => tbody.appendChild(r));
  document.getElementById('thTarih').textContent = 'Tarih ' + (sortAsc ? '↑' : '↓');
});
```

---

## UYGULAMA SIRASI

```
Görev 1 → Görev 2 → Görev 3 → Görev 4 → Görev 5 → Görev 6
```

Her görev tamamlandıktan sonra:
- İlgili ekranı tarayıcıda aç ve manuel test et
- Console'da hata yoksa bir sonraki göreve geç
- Değişiklik yaptığın her dosyayı kaydet

---

## PLACEHOLDER EŞLEŞTİRME NOTU

Aşağıdaki placeholder'ları kendi dosya yapına göre değiştir:

| Placeholder | Senin Dosyan |
|-------------|-------------|
| `01_form_baslat.html` | Form başlatma ekranı |
| `05_csv_aksiyon_tanimlama.html` | CSV aksiyon tanımlama ekranı |
| `07_aksiyon_tamamla.html` | Aksiyon sahibi tamamlama ekranı |
| `09_csv_belge_onay.html` | CSV belge onay ekranı |
| `03_dk_listesi.html` | DK formları liste ekranı |
| `utils.js` | Ortak JS yardımcı dosya (varsa) |
