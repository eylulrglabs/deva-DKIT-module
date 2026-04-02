# DK-IT Demo — Rol ve Erişim Mekanizması Direktifi

## Genel Yaklaşım

Tüm yetki kontrolü `assets/auth.js` dosyasında merkezi olarak yönetilir.
Her sayfa yüklendiğinde `checkAccess()` fonksiyonu çağrılır.
Yetkisiz kullanıcı ya yönlendirilir ya da sayfa kilitli modda açılır.

---

## Dosya: assets/auth.js

Bu dosyayı oluştur. Tüm sayfalar bu dosyayı include eder.

```javascript
// ─── Rol tanımları ───────────────────────────────────────────────
const ROLES = {
  KULLANICI:          'kullanici',
  BOLUM_YONETICISI:   'bolum_yoneticisi',
  CSV_SORUMLUSU:      'csv_sorumlusu',
  EUYUM_MUDURU:       'euyum_muduru',
};

// ─── Erişim matrisi ──────────────────────────────────────────────
// Her sayfa için: { rol: 'full' | 'readonly' | 'partial' | 'none' }
// full     → tam yetki, tüm butonlar aktif
// readonly → sayfayı görebilir, hiçbir işlem yapamaz
// partial  → sayfayı görebilir, sadece belirtilen butonlar aktif
// none     → erişim yok, ana-ekrana yönlendir

const ACCESS_MATRIX = {
  'index':        { kullanici: 'full', bolum_yoneticisi: 'full', csv_sorumlusu: 'full', euyum_muduru: 'full' },
  'ana-ekran':    { kullanici: 'readonly', bolum_yoneticisi: 'readonly', csv_sorumlusu: 'readonly', euyum_muduru: 'readonly' },
  'adim1':        { kullanici: 'full', bolum_yoneticisi: 'readonly', csv_sorumlusu: 'readonly', euyum_muduru: 'readonly' },
  'adim2':        { kullanici: 'readonly', bolum_yoneticisi: 'full', csv_sorumlusu: 'readonly', euyum_muduru: 'readonly' },
  'adim3':        { kullanici: 'none', bolum_yoneticisi: 'readonly', csv_sorumlusu: 'full', euyum_muduru: 'readonly' },
  'adim4':        { kullanici: 'none', bolum_yoneticisi: 'full', csv_sorumlusu: 'readonly', euyum_muduru: 'readonly' },
  'adim5':        { kullanici: 'none', bolum_yoneticisi: 'partial', csv_sorumlusu: 'full', euyum_muduru: 'none' },
  'adim6':        { kullanici: 'none', bolum_yoneticisi: 'none', csv_sorumlusu: 'partial', euyum_muduru: 'full' },
  'adim7':        { kullanici: 'none', bolum_yoneticisi: 'none', csv_sorumlusu: 'full', euyum_muduru: 'none' },
  'adim7-arsiv':  { kullanici: 'readonly', bolum_yoneticisi: 'readonly', csv_sorumlusu: 'readonly', euyum_muduru: 'readonly' },
};

// ─── Oturum yönetimi ─────────────────────────────────────────────

function getCurrentUser() {
  const stored = localStorage.getItem('dkit_current_user');
  if (!stored) return null;
  return JSON.parse(stored);
}

function setCurrentUser(user) {
  localStorage.setItem('dkit_current_user', JSON.stringify(user));
}

function logout() {
  localStorage.removeItem('dkit_current_user');
  window.location.href = '../index.html';
}

// ─── Erişim kontrolü ─────────────────────────────────────────────

/**
 * Sayfa yüklenince çağrılır.
 * @param {string} pageKey - ACCESS_MATRIX'teki anahtar (örn: 'adim1')
 * @param {object} options - Opsiyonel ayarlar
 *   redirectOnNone {string} - 'none' durumunda yönlendirilecek sayfa (default: '../pages/ana-ekran.html')
 */
function checkAccess(pageKey, options = {}) {
  const user = getCurrentUser();

  // Kullanıcı giriş yapmamışsa login'e yönlendir
  if (!user) {
    window.location.href = '../index.html';
    return;
  }

  const matrix = ACCESS_MATRIX[pageKey];
  if (!matrix) return; // Tanımsız sayfa — geç

  const level = matrix[user.rol];
  const redirectTarget = options.redirectOnNone || '../pages/ana-ekran.html';

  if (level === 'none') {
    // Erişim yok: yönlendir
    showAccessDeniedToast();
    setTimeout(() => { window.location.href = redirectTarget; }, 1500);
    return;
  }

  if (level === 'readonly') {
    // Salt okunur: tüm form elemanları ve aksiyon butonlarını kilitle
    applyReadonlyMode();
    showReadonlyBanner(user);
    return;
  }

  if (level === 'partial') {
    // Kısmi: sadece bu sayfaya özel izin listesi uygulanır
    applyPartialMode(pageKey, user);
    return;
  }

  // level === 'full': hiçbir şey yapma, sayfa normal çalışır
  injectUserBar(user);
}

// ─── Readonly modu ───────────────────────────────────────────────

function applyReadonlyMode() {
  // Tüm form elemanlarını disable et
  document.querySelectorAll('input, textarea, select').forEach(el => {
    el.disabled = true;
  });

  // data-action="primary" veya data-action="danger" olan butonları gizle
  // Sadece data-action="readonly-ok" olanlar görünür kalır (Kapat, Yazdır, Durum)
  document.querySelectorAll('[data-action]').forEach(btn => {
    const action = btn.getAttribute('data-action');
    if (!['readonly-ok', 'navigate', 'print', 'status'].includes(action)) {
      btn.style.display = 'none';
    }
  });

  injectUserBar(getCurrentUser());
}

function showReadonlyBanner(user) {
  const banner = document.createElement('div');
  banner.className = 'access-banner access-banner--info';
  banner.innerHTML = `
    <span class="access-banner__icon">ℹ</span>
    <span>Bu formu <strong>görüntüleme</strong> yetkiniz var (${getRolLabel(user.rol)}). İşlem yapamazsınız.</span>
  `;
  // Sayfanın en üstüne, header'dan hemen sonra ekle
  const content = document.querySelector('.page-content') || document.body;
  content.insertBefore(banner, content.firstChild);
}

// ─── Partial modu ────────────────────────────────────────────────

/**
 * Sayfaya ve role göre hangi butonların aktif kalacağını belirler.
 * Önce readonly uygular, sonra belirtilen butonları açar.
 */
function applyPartialMode(pageKey, user) {
  applyReadonlyMode();

  // Sayfa + rol kombinasyonuna göre açılacak butonlar
  const partialPermissions = {
    'adim5:bolum_yoneticisi': [
      'btn-aksiyon-kabul',      // Aksiyonu Kabul Et
      'btn-aksiyon-tamamla',    // Aksiyonu Tamamla
      'btn-bolum-yon-onayla',   // Bölüm Yöneticisi onayı
      'btn-bolum-yon-iade',     // Bölüm Yöneticisi iadesi
    ],
    'adim5:csv_sorumlusu': [
      // adim5'te CSV zaten 'full' — bu partial olmaz, ama örnek
    ],
    'adim6:csv_sorumlusu': [
      'btn-devreye-alma-gonder', // Devreye Alma Bilgileri gönder
      'btn-kapanis-gonder',      // Kapanış Onayına Gönder
    ],
  };

  const key = `${pageKey}:${user.rol}`;
  const allowedButtons = partialPermissions[key] || [];

  allowedButtons.forEach(btnId => {
    const btn = document.getElementById(btnId);
    if (btn) {
      btn.style.display = '';
      btn.disabled = false;
    }
  });

  // Partial için farklı banner göster
  showPartialBanner(user);
  injectUserBar(user);
}

function showPartialBanner(user) {
  const banner = document.createElement('div');
  banner.className = 'access-banner access-banner--warning';
  banner.innerHTML = `
    <span class="access-banner__icon">⚡</span>
    <span>Kısıtlı erişim (${getRolLabel(user.rol)}). Yalnızca size atanan işlemleri yapabilirsiniz.</span>
  `;
  const content = document.querySelector('.page-content') || document.body;
  content.insertBefore(banner, content.firstChild);
}

// ─── Kullanıcı bilgi çubuğu ──────────────────────────────────────

function injectUserBar(user) {
  // Header'daki #user-info alanını doldur
  const userInfo = document.getElementById('user-info');
  if (!userInfo || !user) return;
  userInfo.innerHTML = `
    <span class="user-avatar">${user.ad.charAt(0)}</span>
    <span class="user-name">${user.ad}</span>
    <span class="user-role-badge role--${user.rol}">${getRolLabel(user.rol)}</span>
    <button class="btn-logout" onclick="logout()">Cikis</button>
  `;
}

// ─── Yardımcı fonksiyonlar ───────────────────────────────────────

function getRolLabel(rol) {
  const labels = {
    kullanici: 'Kullanici',
    bolum_yoneticisi: 'Bolum Yoneticisi',
    csv_sorumlusu: 'CSV Sorumlusu',
    euyum_muduru: 'e-Uyum Muduru',
  };
  return labels[rol] || rol;
}

function showAccessDeniedToast() {
  // components.js'teki showToast fonksiyonunu kullan
  if (typeof showToast === 'function') {
    showToast('Bu sayfaya erisim yetkiniz bulunmuyor.', 'error');
  }
}

// ─── Sidebar navigasyon filtreleme ───────────────────────────────

/**
 * Sidebar'daki menü öğelerini role göre filtreler.
 * Her menü öğesine data-roles="kullanici,csv_sorumlusu" gibi attribute ekle.
 * Bu fonksiyon sayfa yüklenince otomatik çalışır.
 */
function filterSidebarByRole() {
  const user = getCurrentUser();
  if (!user) return;

  document.querySelectorAll('[data-roles]').forEach(item => {
    const allowedRoles = item.getAttribute('data-roles').split(',').map(r => r.trim());
    if (!allowedRoles.includes(user.rol)) {
      item.style.display = 'none';
    }
  });
}

// Sayfa yüklenince sidebar filtrele
document.addEventListener('DOMContentLoaded', filterSidebarByRole);
```

---

## Kullanım: Her HTML Sayfasında

### 1. Head bölümünde include sırası

```html
<script src="../data/mock.js"></script>
<script src="../assets/components.js"></script>
<script src="../assets/auth.js"></script>      <!-- auth.js en son -->
<script src="../assets/app.js"></script>
```

### 2. Body'nin en başında checkAccess çağrısı

```html
<script>
  // Sayfa adına göre erişim kontrolü
  checkAccess('adim1');
  // veya
  checkAccess('adim3');
  // vs.
</script>
```

### 3. Butonlara data-action attribute'u ekle

```html
<!-- Readonly modda GİZLENECEK butonlar -->
<button id="btn-gonder" data-action="primary" onclick="handleGonder()">Gönder</button>
<button id="btn-iade" data-action="danger" onclick="handleIade()">İade</button>
<button id="btn-iptal" data-action="danger" onclick="handleIptal()">İptal</button>
<button id="btn-guncelle" data-action="primary" onclick="handleGuncelle()">Güncelle</button>

<!-- Readonly modda GÖRÜNÜR KALAN butonlar -->
<button data-action="readonly-ok" onclick="navigate('ana-ekran')">Kapat</button>
<button data-action="print" onclick="window.print()">Yazdır</button>
<button data-action="status" onclick="openStatusPanel()">Durum</button>

<!-- Partial modda ID ile kontrol edilen butonlar -->
<button id="btn-aksiyon-kabul" data-action="primary" onclick="handleKabul()">Aksiyonu Kabul Et</button>
<button id="btn-bolum-yon-onayla" data-action="primary" onclick="handleBolumOnayla()">Onayla</button>
```

### 4. Sidebar menü öğelerinde data-roles

```html
<nav class="sidebar-nav">
  <!-- Herkes görebilir -->
  <a href="ana-ekran.html" data-roles="kullanici,bolum_yoneticisi,csv_sorumlusu,euyum_muduru">
    Ana Ekran
  </a>

  <!-- Sadece kullanıcı -->
  <a href="adim1.html" data-roles="kullanici">
    DK-IT Başlat
  </a>

  <!-- CSV ve e-Uyum -->
  <a href="adim3.html" data-roles="csv_sorumlusu,euyum_muduru">
    CSV Havuzu
  </a>

  <!-- Sadece CSV -->
  <a href="adim7.html" data-roles="csv_sorumlusu">
    Kapanış
  </a>
</nav>
```

---

## CSS: assets/style.css'e Eklenecekler

```css
/* Erişim banner'ları */
.access-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  border-radius: var(--radius-md);
  font-size: 13px;
  margin-bottom: 16px;
}
.access-banner--info {
  background: #E6F1FB;
  color: #0C447C;
  border: 1px solid #85B7EB;
}
.access-banner--warning {
  background: #FAEEDA;
  color: #633806;
  border: 1px solid #EF9F27;
}
.access-banner__icon { font-size: 16px; }

/* Kullanıcı bilgi çubuğu (header'da #user-info içi) */
.user-avatar {
  width: 28px; height: 28px;
  border-radius: 50%;
  background: var(--color-accent);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
}
.user-name { font-size: 13px; font-weight: 500; }
.user-role-badge {
  font-size: 10px;
  padding: 2px 8px;
  border-radius: 10px;
  font-weight: 500;
}
.role--kullanici          { background: #EEEDFE; color: #3C3489; }
.role--bolum_yoneticisi   { background: #E1F5EE; color: #085041; }
.role--csv_sorumlusu      { background: #E6F1FB; color: #0C447C; }
.role--euyum_muduru       { background: #FAEEDA; color: #633806; }

.btn-logout {
  font-size: 11px;
  padding: 3px 10px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: transparent;
  cursor: pointer;
  color: var(--color-text-secondary);
}
.btn-logout:hover { background: var(--color-bg); }
```

---

## Ana Ekran: Role Göre Sidebar ve "DK-IT Başlat" Butonu

```javascript
// ana-ekran.html'de sayfa yüklenince:
function initAnaEkran() {
  checkAccess('ana-ekran');
  const user = getCurrentUser();

  // "DK-IT Başlat" butonu sadece kullaniciya görünsün
  const startBtn = document.getElementById('btn-dk-basla');
  if (startBtn && user.rol !== 'kullanici') {
    startBtn.style.display = 'none';
  }

  // Tablo satırlarında forma tıklayınca:
  // o formun bulunduğu adım ekranına git (form durumuna bakarak)
  renderFormTable();
}

function navigateToFormStep(form) {
  const durum = form.durum;
  const stepMap = {
    'Hazırlanıyor':                    'adim1',
    'Açılış Onayında':                 'adim2',
    'Aksiyonlar Gerçekleştiriliyor':   'adim5',
    'Bölüm Yöneticisi Onayında':       'adim5',
    'CSV Onayında':                    'adim5',
    'Devreye Alma Onayında':           'adim6',
    'DK Kapandı':                      'adim7',
  };
  const page = stepMap[durum] || 'adim1';
  localStorage.setItem('dkit_active_form', JSON.stringify(form));
  window.location.href = `${page}.html`;
}
```

---

## Adım 4'e Özel: Bölüm Kısıtı

Bölüm Yöneticisi sadece kendi bölümünün Aksiyon Önerisi formunu düzenleyebilir.
Diğer bölümlerin formları salt okunur görünür.

```javascript
// adim4.html'de checkAccess'ten sonra:
function checkBolumAccess() {
  const user = getCurrentUser();
  const form = JSON.parse(localStorage.getItem('dkit_active_form') || '{}');
  const aktifOneri = getAksiyonOnerisi(form.id, user.bolum);

  if (!aktifOneri) {
    // Bu bölümün formu yok — salt okunur
    applyReadonlyMode();
    showReadonlyBanner(user);
  }
}
```

---

## Erişim Matrisi Özeti (Referans)

| Sayfa              | kullanici | bolum_yon. | csv_sor. | euyum_mud. |
|--------------------|-----------|------------|----------|------------|
| index              | FULL      | FULL       | FULL     | FULL       |
| ana-ekran          | READONLY  | READONLY   | READONLY | READONLY   |
| adim1              | FULL      | READONLY   | READONLY | READONLY   |
| adim2              | READONLY  | FULL       | READONLY | READONLY   |
| adim3              | NONE      | READONLY   | FULL     | READONLY   |
| adim4 (kendi bol.) | NONE      | FULL       | READONLY | READONLY   |
| adim4 (baska bol.) | NONE      | NONE       | READONLY | READONLY   |
| adim5 (tanimlama)  | NONE      | NONE       | FULL     | NONE       |
| adim5 (aksiyon)    | NONE      | PARTIAL    | FULL     | NONE       |
| adim6 (acilis)     | NONE      | NONE       | PARTIAL  | FULL       |
| adim6 (devreye)    | NONE      | NONE       | FULL     | NONE       |
| adim6 (kapatilma)  | NONE      | NONE       | PARTIAL  | FULL       |
| adim7              | NONE      | NONE       | FULL     | NONE       |
| adim7 (arsiv)      | READONLY  | READONLY   | READONLY | READONLY   |
