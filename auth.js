// ========================================
// DK-IT Modulu - Kimlik & Yetki Yonetimi
// ========================================

(function() {
    'use strict';

    // Kullanici bilgisini al
    var userData = localStorage.getItem('dkit_user');
    if (!userData) {
        window.location.href = 'login.html';
        return;
    }

    var user = JSON.parse(userData);

    // Rol tanimlari
    var roleConfig = {
        user: {
            label: 'Form Baslatan',
            color: '#27ae60',
            menuItems: ['anasayfa', 'dk-baslat', 'beklenen-isler', 'aksiyonlarim', 'taslaklarim', 'raporlar-dk', 'raporlar-aksiyon'],
            canCreate: true,
            canApprove: false,
            canCSV: false,
            canEuyum: false,
            canAdmin: false
        },
        manager: {
            label: 'Bolum Yoneticisi',
            color: '#2980b9',
            menuItems: ['anasayfa', 'dk-baslat', 'beklenen-isler', 'aksiyonlarim', 'taslaklarim', 'raporlar-dk', 'raporlar-aksiyon'],
            canCreate: true,
            canApprove: true,
            canCSV: false,
            canEuyum: false,
            canAdmin: false
        },
        csv: {
            label: 'CSV Sorumlusu',
            color: '#f39c12',
            menuItems: ['anasayfa', 'dk-baslat', 'beklenen-isler', 'aksiyonlarim', 'taslaklarim', 'raporlar-dk', 'raporlar-aksiyon'],
            canCreate: true,
            canApprove: false,
            canCSV: true,
            canEuyum: false,
            canAdmin: false
        },
        euyum: {
            label: 'E-Uyum Muduru',
            color: '#e74c3c',
            menuItems: ['anasayfa', 'dk-baslat', 'beklenen-isler', 'aksiyonlarim', 'taslaklarim', 'raporlar-dk', 'raporlar-aksiyon'],
            canCreate: true,
            canApprove: false,
            canCSV: false,
            canEuyum: true,
            canAdmin: false
        },
        admin: {
            label: 'Admin',
            color: '#8e44ad',
            menuItems: ['anasayfa', 'dk-baslat', 'beklenen-isler', 'aksiyonlarim', 'taslaklarim', 'raporlar-dk', 'raporlar-aksiyon', 'admin'],
            canCreate: true,
            canApprove: true,
            canCSV: true,
            canEuyum: true,
            canAdmin: true
        }
    };

    var config = roleConfig[user.role] || roleConfig.user;

    // Sidebar kullanici bilgisini guncelle
    var avatarEl = document.querySelector('.sidebar-footer .user-avatar');
    if (avatarEl) {
        avatarEl.textContent = user.initials;
        avatarEl.style.background = config.color;
    }

    var nameEls = document.querySelectorAll('.sidebar-footer .user-info div');
    if (nameEls.length >= 2) {
        var nameDiv = nameEls[1];
        if (nameDiv) {
            nameDiv.innerHTML = '<div style="font-weight:600; font-size:13px;">' + user.name + '</div>' +
                '<div style="font-size:11px; opacity:0.6;">' + user.title + '</div>';
        }
    }

    // Rol badge ekle (sidebar header altina)
    var sidebarHeader = document.querySelector('.sidebar-header');
    if (sidebarHeader && !document.getElementById('roleBadge')) {
        var badge = document.createElement('div');
        badge.id = 'roleBadge';
        badge.style.cssText = 'margin-top:8px; display:inline-block; padding:3px 10px; border-radius:12px; font-size:11px; font-weight:600; background:' + config.color + '; color:white;';
        badge.textContent = config.label;
        sidebarHeader.appendChild(badge);
    }

    // Cikis butonu ekle
    var sidebarFooter = document.querySelector('.sidebar-footer');
    if (sidebarFooter && !document.getElementById('logoutBtn')) {
        var logoutBtn = document.createElement('a');
        logoutBtn.id = 'logoutBtn';
        logoutBtn.href = '#';
        logoutBtn.style.cssText = 'display:block; margin-top:10px; font-size:12px; color:rgba(255,255,255,0.5); text-decoration:none; cursor:pointer;';
        logoutBtn.textContent = '← Cikis Yap';
        logoutBtn.onclick = function(e) {
            e.preventDefault();
            localStorage.removeItem('dkit_user');
            window.location.href = 'login.html';
        };
        sidebarFooter.appendChild(logoutBtn);
    }

    // Top bar'a kullanici bilgisi ekle
    var topBarActions = document.querySelector('.top-bar-actions');
    if (topBarActions && !document.getElementById('topBarUser')) {
        var userBadge = document.createElement('span');
        userBadge.id = 'topBarUser';
        userBadge.style.cssText = 'display:inline-flex; align-items:center; gap:6px; font-size:12px; color:#6c757d; padding:4px 10px; background:#f8f9fa; border-radius:16px;';
        userBadge.innerHTML = '<span style="width:24px;height:24px;border-radius:50%;background:' + config.color + ';color:white;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;">' + user.initials + '</span> ' + user.name + ' <span style="padding:2px 6px;background:' + config.color + ';color:white;border-radius:8px;font-size:10px;font-weight:600;">' + config.label + '</span>';
        topBarActions.insertBefore(userBadge, topBarActions.firstChild);
    }

    // Rol bazli gorunurluk: data-role attribute
    document.querySelectorAll('[data-role]').forEach(function(el) {
        var roles = el.getAttribute('data-role').split(',').map(function(r) { return r.trim(); });
        if (roles.indexOf(user.role) === -1 && roles.indexOf('all') === -1) {
            el.style.display = 'none';
        }
    });

    // Rol bazli gizleme: data-hide-role attribute
    document.querySelectorAll('[data-hide-role]').forEach(function(el) {
        var roles = el.getAttribute('data-hide-role').split(',').map(function(r) { return r.trim(); });
        if (roles.indexOf(user.role) !== -1) {
            el.style.display = 'none';
        }
    });

    // Admin menu gizleme
    if (!config.canAdmin) {
        document.querySelectorAll('a[href="#admin"]').forEach(function(el) {
            el.style.display = 'none';
        });
        // Admin nav-section'u da gizle
        document.querySelectorAll('.nav-section').forEach(function(el) {
            if (el.textContent.trim() === 'Yonetim') {
                el.style.display = 'none';
            }
        });
    }

    // Beklenen isler sayilarini role gore guncelle
    var badgeCounts = {
        user:    { beklenen: 2, aksiyon: 1 },
        manager: { beklenen: 5, aksiyon: 2 },
        csv:     { beklenen: 7, aksiyon: 3 },
        euyum:   { beklenen: 4, aksiyon: 0 },
        admin:   { beklenen: 12, aksiyon: 5 }
    };

    var counts = badgeCounts[user.role] || badgeCounts.user;
    document.querySelectorAll('.nav-item').forEach(function(item) {
        var badge = item.querySelector('.badge');
        if (badge) {
            if (item.textContent.indexOf('Beklenen') !== -1) {
                badge.textContent = counts.beklenen;
                if (counts.beklenen === 0) badge.style.display = 'none';
            }
            if (item.textContent.indexOf('Aksiyon') !== -1) {
                badge.textContent = counts.aksiyon;
                if (counts.aksiyon === 0) badge.style.display = 'none';
            }
        }
    });

    // window.dkitUser olarak erisilebilir yap
    window.dkitUser = user;
    window.dkitConfig = config;

})();
