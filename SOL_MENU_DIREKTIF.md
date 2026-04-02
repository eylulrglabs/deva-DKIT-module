# Sol Menü — Rol Bazlı Güncelleme Direktifi

## Genel Açıklama

Her kullanıcı sidebar'da yalnızca kendi rolüne uygun menü öğelerini görür.
Menü içeriği, aktif sayfa vurgusu ve "Aksiyonlarım" rozeti dinamik olarak
localStorage'daki aktif kullanıcıya göre render edilir.

Tüm değişiklikler `assets/sidebar.js` adlı yeni bir dosyada toplanır.
Her HTML sayfasının sidebar HTML'i aynı kalır — JavaScript render eder.

---

## 1. Dosya: assets/sidebar.js (YENİ OLUŞTUR)

```javascript
// ─── Menü tanımları ──────────────────────────────────────────────
// Her öğe: { id, label, href, roles[], icon }
// roles: hangi roller bu öğeyi görebilir

const MENU_ITEMS = [
  {
    group: null,
    items: [
      {
        id: 'ana-ekran',
        label: 'Ana Ekran',
        href: '../pages/ana-ekran.html',
        icon: 'grid',
        roles: ['kullanici', 'bolum_yoneticisi', 'csv_sorumlusu', 'euyum_muduru'],
      },
      {
        id: 'aksiyonlarim',
        label: 'Aksiyonlarım',
        href: '../pages/ana-ekran.html#aksiyonlarim',
        icon: 'bell',
        roles: ['kullanici', 'bolum_yoneticisi', 'csv_sorumlusu', 'euyum_muduru'],
        badge: true, // bekleyen iş sayısını göster
      },
    ],
  },
  {
    group: 'Süreç Adımları',
    items: [
      {
        id: 'adim1',
        label: 'DK-IT Başlat',
        href: '../pages/adim1.html',
        icon: 'plus',
        roles: ['kullanici'],
        description: 'Yeni form oluştur',
      },
      {
        id: 'adim2',
        label: 'Yönetici Onayı',
        href: '../pages/adim2.html',
        icon: 'check',
        roles: ['bolum_yoneticisi'],
        description: 'Bekleyen formları onayla',
      },
      {
        id: 'adim3',
        label: 'CSV Havuzu',
        href: '../pages/adim3.html',
        icon: 'layers',
        roles: ['csv_sorumlusu'],
        description: 'Değerlendirme ve sınıflandırma',
      },
      {
        id: 'adim4',
        label: 'Aksiyon Önerisi',
        href: '../pages/adim4.html',
        icon: 'message',
        roles: ['bolum_yoneticisi'],
        description: 'Önerileri yanıtla',
      },
      {
        id: 'adim5',
        label: 'Aksiyon Yönetimi',
        href: '../pages/adim5.html',
        icon: 'tool',
        roles: ['bolum_yoneticisi', 'csv_sorumlusu'],
        description: 'Tanımla ve tamamla',
      },
      {
        id: 'adim6',
        label: 'e-Uyum Onayı',
        href: '../pages/adim6.html',
        icon: 'shield',
        roles: ['csv_sorumlusu', 'euyum_muduru'],
        description: 'Açılış ve kapanış onayı',
      },
      {
        id: 'adim7',
        label: 'Kapanış',
        href: '../pages/adim7.html',
        icon: 'lock',
        roles: ['csv_sorumlusu'],
        description: 'İzleme ve DK kapatma',
      },
    ],
  },
  {
    group: 'Raporlar',
    items: [
      {
        id: 'dk-formlar',
        label: 'DK Formları',
        href: '../pages/ana-ekran.html#dk-formlar',
        icon: 'list',
        roles: ['kullanici', 'bolum_yoneticisi', 'csv_sorumlusu', 'euyum_muduru'],
      },
      {
        id: 'aksiyon-formlar',
        label: 'Aksiyon Formları',
        href: '../pages/ana-ekran.html#aksiyon-formlar',
        icon: 'clipboard',
        roles: ['bolum_yoneticisi', 'csv_sorumlusu', 'euyum_muduru'],
      },
    ],
  },
];

// ─── İkon SVG'leri ───────────────────────────────────────────────

const ICONS = {
  grid:      '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="1" width="6" height="6" rx="1"/><rect x="9" y="1" width="6" height="6" rx="1"/><rect x="1" y="9" width="6" height="6" rx="1"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg>',
  bell:      '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 1a5 5 0 0 1 5 5v3l1.5 2H1.5L3 9V6a5 5 0 0 1 5-5z"/><path d="M6.5 13a1.5 1.5 0 0 0 3 0"/></svg>',
  plus:      '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="8" y1="2" x2="8" y2="14"/><line x1="2" y1="8" x2="14" y2="8"/></svg>',
  check:     '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="2,8 6,12 14,4"/></svg>',
  layers:    '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><polygon points="8,1 15,5 8,9 1,5"/><polyline points="1,9 8,13 15,9"/></svg>',
  message:   '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 2h12v9H9l-3 3v-3H2z"/></svg>',
  tool:      '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2a3 3 0 0 0-3 3c0 .4.08.78.22 1.13L3 12.35 4.65 14l6.22-6.22A3 3 0 1 0 12 2z"/></svg>',
  shield:    '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 1L2 4v5c0 3.5 2.5 5.74 6 7 3.5-1.26 6-3.5 6-7V4L8 1z"/></svg>',
  lock:      '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="7" width="10" height="8" rx="1"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/></svg>',
  list:      '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="5" y1="4" x2="14" y2="4"/><line x1="5" y1="8" x2="14" y2="8"/><line x1="5" y1="12" x2="14" y2="12"/><circle cx="2" cy="4" r="1" fill="currentColor"/><circle cx="2" cy="8" r="1" fill="currentColor"/><circle cx="2" cy="12" r="1" fill="currentColor"/></svg>',
  clipboard: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="2" width="10" height="13" rx="1"/><path d="M6 2V1h4v1"/><line x1="6" y1="7" x2="10" y2="7"/><line x1="6" y1="10" x2="10" y2="10"/></svg>',
};

// ─── Aktif sayfa tespiti ──────────────────────────────────────────

function getActivePage() {
  const path = window.location.pathname;
  return path.split('/').pop().replace('.html', '');
}

// ─── Bekleyen iş sayısı ───────────────────────────────────────────

function getPendingCount(user) {
  if (!user) return 0;
  let count = 0;
  try {
    const forms = JSON.parse(localStorage.getItem('dkit_forms') || '[]');
    forms.forEach(form => {
      if (user.rol === 'kullanici') {
        if (form.durum === 'Hazırlanıyor' && form.olusturan_id === user.id) count++;
      }
      if (user.rol === 'bolum_yoneticisi') {
        if (form.durum === 'Açılış Onayında' && form.yonetici_id === user.id) count++;
        const oneriler = JSON.parse(localStorage.getItem('dkit_oneriler_' + form.id) || '[]');
        oneriler.forEach(o => { if (o.bolum === user.bolum && o.durum === 'bekliyor') count++; });
        const aksiyonlar = JSON.parse(localStorage.getItem('dkit_aksiyonlar_' + form.id) || '[]');
        aksiyonlar.forEach(a => { if (a.bolum === user.bolum && a.durum === 'bolum_yoneticisi_onayinda') count++; });
      }
      if (user.rol === 'csv_sorumlusu') {
        if (form.durum === 'Açılış Onayında') count++;
        const aksiyonlar = JSON.parse(localStorage.getItem('dkit_aksiyonlar_' + form.id) || '[]');
        aksiyonlar.forEach(a => { if (a.durum === 'csv_onayinda') count++; });
      }
      if (user.rol === 'euyum_muduru') {
        if (form.durum === 'Devreye Alma Onayında') count++;
      }
    });
  } catch (e) { return 0; }
  return count;
}

// ─── Sidebar render ───────────────────────────────────────────────

function renderSidebar() {
  const user = getCurrentUser();
  const activePage = getActivePage();
  const pendingCount = user ? getPendingCount(user) : 0;

  const sidebar = document.getElementById('sidebar');
  if (!sidebar) return;

  // Profil alanı
  const profileHTML = user ? `
    <div class="sidebar-profile">
      <div class="sidebar-avatar">${user.ad.charAt(0)}</div>
      <div class="sidebar-profile-info">
        <div class="sidebar-profile-name">${user.ad}</div>
        <div class="sidebar-profile-role role-pill--${user.rol}">${getRolLabel(user.rol)}</div>
      </div>
    </div>
    <div class="sidebar-divider"></div>
  ` : '';

  // Menü öğeleri
  let menuHTML = '';
  MENU_ITEMS.forEach(section => {
    const visibleItems = section.items.filter(item =>
      !user || item.roles.includes(user.rol)
    );
    if (visibleItems.length === 0) return;

    if (section.group) {
      menuHTML += '<div class="sidebar-group-label">' + section.group + '</div>';
    }

    visibleItems.forEach(item => {
      const isActive = activePage === item.id;
      const badgeHTML = (item.badge && pendingCount > 0)
        ? '<span class="sidebar-badge">' + (pendingCount > 9 ? '9+' : pendingCount) + '</span>'
        : '';
      const icon = ICONS[item.icon] || '';
      menuHTML += '<a href="' + item.href + '" class="sidebar-item' + (isActive ? ' sidebar-item--active' : '') + '" title="' + (item.description || item.label) + '">'
        + '<span class="sidebar-item-icon">' + icon + '</span>'
        + '<span class="sidebar-item-label">' + item.label + '</span>'
        + badgeHTML
        + '</a>';
    });

    menuHTML += '<div class="sidebar-divider"></div>';
  });

  // Footer
  const footerHTML = '<div class="sidebar-footer">'
    + '<button class="sidebar-logout" onclick="logout()">'
    + ICONS['lock']
    + '<span>Cikis Yap</span>'
    + '</button></div>';

  sidebar.innerHTML = profileHTML + menuHTML + footerHTML;
}

// Sayfa yüklenince otomatik çalıştır
document.addEventListener('DOMContentLoaded', renderSidebar);
```

---

## 2. HTML Sidebar Şablonu (tüm sayfalarda aynı)

Her HTML sayfasındaki sidebar bölümünü bu boş shell ile değiştir.
İçeriği sidebar.js dolduracak:

```html
<aside class="sidebar">
  <div class="sidebar-logo">
    <span class="sidebar-logo-text">DK-IT</span>
    <span class="sidebar-logo-sub">DEVA Holding</span>
  </div>
  <nav id="sidebar">
    <!-- sidebar.js tarafından doldurulur -->
  </nav>
</aside>
```

---

## 3. CSS: style.css'e Eklenecekler

Mevcut sidebar stillerini tamamen şunlarla değiştir:

```css
.sidebar {
  width: var(--sidebar-width);
  height: 100vh;
  background: var(--color-primary);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  position: fixed;
  top: 0; left: 0;
  overflow-y: auto;
  z-index: 100;
}
.sidebar-logo {
  padding: 20px 16px 16px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
}
.sidebar-logo-text {
  display: block;
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  letter-spacing: .04em;
}
.sidebar-logo-sub {
  display: block;
  font-size: 11px;
  color: rgba(255,255,255,0.45);
  margin-top: 2px;
}
.sidebar-profile {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
}
.sidebar-avatar {
  width: 32px; height: 32px;
  border-radius: 50%;
  background: rgba(255,255,255,0.15);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  flex-shrink: 0;
}
.sidebar-profile-name {
  font-size: 13px;
  font-weight: 500;
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sidebar-profile-role {
  font-size: 10px;
  border-radius: 10px;
  padding: 1px 7px;
  display: inline-block;
  margin-top: 3px;
  font-weight: 500;
}
.role-pill--kullanici        { background: rgba(175,169,236,0.25); color: #CECBF6; }
.role-pill--bolum_yoneticisi { background: rgba(93,202,165,0.25);  color: #9FE1CB; }
.role-pill--csv_sorumlusu    { background: rgba(133,183,235,0.25); color: #B5D4F4; }
.role-pill--euyum_muduru     { background: rgba(239,159,39,0.25);  color: #FAC775; }
.sidebar-group-label {
  padding: 10px 16px 4px;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.3);
}
.sidebar-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 16px;
  color: rgba(255,255,255,0.65);
  text-decoration: none;
  font-size: 13px;
  transition: background .15s, color .15s;
  position: relative;
}
.sidebar-item:hover {
  background: rgba(255,255,255,0.07);
  color: #fff;
}
.sidebar-item--active {
  background: rgba(255,255,255,0.12);
  color: #fff;
  font-weight: 500;
}
.sidebar-item--active::before {
  content: '';
  position: absolute;
  left: 0; top: 0; bottom: 0;
  width: 3px;
  background: var(--color-highlight);
  border-radius: 0 2px 2px 0;
}
.sidebar-item-icon {
  flex-shrink: 0;
  width: 16px; height: 16px;
  display: flex;
  align-items: center;
  opacity: .8;
}
.sidebar-item--active .sidebar-item-icon { opacity: 1; }
.sidebar-item-label { flex: 1; white-space: nowrap; }
.sidebar-badge {
  background: var(--color-highlight);
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  border-radius: 10px;
  padding: 1px 6px;
  min-width: 18px;
  text-align: center;
  line-height: 16px;
}
.sidebar-divider {
  height: 1px;
  background: rgba(255,255,255,0.06);
  margin: 6px 0;
}
.sidebar-footer {
  margin-top: auto;
  padding: 12px 16px;
  border-top: 1px solid rgba(255,255,255,0.08);
}
.sidebar-logout {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 10px;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 6px;
  color: rgba(255,255,255,0.55);
  font-size: 12px;
  cursor: pointer;
  transition: all .15s;
}
.sidebar-logout:hover {
  background: rgba(233,69,96,0.15);
  border-color: rgba(233,69,96,0.3);
  color: #e94560;
}
```

---

## 4. Script Include Sırası (tüm HTML sayfalar)

```html
<script src="../data/mock.js"></script>
<script src="../assets/components.js"></script>
<script src="../assets/auth.js"></script>
<script src="../assets/sidebar.js"></script>
<script src="../assets/app.js"></script>
```

---

## 5. Badge Güncelleme

Sayfa içinde herhangi bir işlem sonrasında badge sayısını güncellemek için:

```javascript
renderSidebar();
```

---

## 6. Her Rol İçin Sidebar Görünümü

### kullanici
Ana Ekran · Aksiyonlarım [N] | DK-IT Başlat | DK Formları

### bolum_yoneticisi
Ana Ekran · Aksiyonlarım [N] | Yönetici Onayı · Aksiyon Önerisi · Aksiyon Yönetimi | DK Formları · Aksiyon Formları

### csv_sorumlusu
Ana Ekran · Aksiyonlarım [N] | CSV Havuzu · Aksiyon Yönetimi · e-Uyum Onayı · Kapanış | DK Formları · Aksiyon Formları

### euyum_muduru
Ana Ekran · Aksiyonlarım [N] | e-Uyum Onayı | DK Formları · Aksiyon Formları
