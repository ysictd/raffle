/** Loads event titles + password from Firebase and updates the page. */
(function () {
    var SETTINGS_CACHE_KEY = 'raffleSiteSettings';

    var defaults = window.RAFFLE_SITE_DEFAULTS || {
        name: 'Raffle',
        tagline: 'Lucky draw',
        guestTagline: 'Check your lucky number',
        eventHeading: 'Lucky Draw',
        staffPassword: 'raffle',
        eventHeadingFontSizePx: 40,
        eventNameFontSizePx: 18,
        taglineFontSizePx: 16
    };

    function clampFontSizePx(value, fallback) {
        var n = parseInt(value, 10);
        if (!n || n < 8) return fallback;
        return Math.min(n, 200);
    }

    function trimEnds(text) {
        return String(text).replace(/^\s+|\s+$/g, '');
    }

    function hasText(text) {
        return text && text.replace(/\s/g, '').length > 0;
    }

    function loadCachedSettings() {
        try {
            var raw = localStorage.getItem(SETTINGS_CACHE_KEY);
            if (raw) return JSON.parse(raw);
        } catch (e) { /* ignore */ }
        return null;
    }

    function persistSettings(settings) {
        try {
            localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(settings));
        } catch (e) { /* ignore */ }
    }

    function mergeSettings(val) {
        val = val || loadCachedSettings() || {};
        var tagline = trimEnds(val.tagline || defaults.tagline) || defaults.tagline;
        return {
            name: trimEnds(val.name || defaults.name) || defaults.name,
            tagline: tagline,
            guestTagline: trimEnds(val.guestTagline || val.tagline || defaults.guestTagline) || defaults.guestTagline,
            eventHeading: trimEnds(val.eventHeading || defaults.eventHeading) || defaults.eventHeading,
            staffPassword: String(val.staffPassword || defaults.staffPassword).trim() || defaults.staffPassword,
            eventHeadingFontSizePx: clampFontSizePx(val.eventHeadingFontSizePx, defaults.eventHeadingFontSizePx),
            eventNameFontSizePx: clampFontSizePx(val.eventNameFontSizePx, defaults.eventNameFontSizePx),
            taglineFontSizePx: clampFontSizePx(val.taglineFontSizePx, defaults.taglineFontSizePx)
        };
    }

    window.getSiteSettings = function () {
        return window._siteSettingsLive || mergeSettings(null);
    };

    window.getStaffPassword = function () {
        return getSiteSettings().staffPassword;
    };

    function setBrandingText(el, text, fontSizePx) {
        el.textContent = text;
        el.style.whiteSpace = 'pre-line';
        if (fontSizePx) {
            el.style.fontSize = fontSizePx + 'px';
        }
    }

    function toSingleLine(text) {
        return String(text).replace(/\s+/g, ' ').trim();
    }

    window.applySiteBranding = function (settings) {
        settings = settings || getSiteSettings();
        if (hasText(settings.name) && hasText(settings.eventHeading)) {
            persistSettings(settings);
        }

        document.querySelectorAll('[data-site-name]').forEach(function (el) {
            setBrandingText(el, settings.name, settings.eventNameFontSizePx);
        });
        document.querySelectorAll('[data-site-tagline]').forEach(function (el) {
            setBrandingText(el, settings.tagline, settings.taglineFontSizePx);
        });
        document.querySelectorAll('[data-site-guest-tagline]').forEach(function (el) {
            setBrandingText(el, settings.guestTagline, settings.taglineFontSizePx);
        });
        document.querySelectorAll('[data-site-event-heading]').forEach(function (el) {
            setBrandingText(el, settings.eventHeading, settings.eventHeadingFontSizePx);
        });

        var suffix = document.documentElement.getAttribute('data-site-title-suffix');
        if (suffix) {
            document.title = toSingleLine(settings.name) + ' — ' + suffix;
        }
    };

    window.initSiteBranding = function (options) {
        options = options || {};
        applySiteBranding(mergeSettings(null));

        if (!window._raffleBrandingStorageListener) {
            window._raffleBrandingStorageListener = true;
            window.addEventListener('storage', function (e) {
                if (e.key !== SETTINGS_CACHE_KEY || !e.newValue) return;
                try {
                    window._siteSettingsLive = mergeSettings(JSON.parse(e.newValue));
                    applySiteBranding(window._siteSettingsLive);
                } catch (err) { /* ignore */ }
            });
        }

        if (typeof firebase === 'undefined' || !window.RAFFLE_FIREBASE_CONFIG) {
            return Promise.resolve(getSiteSettings());
        }

        try {
            firebase.app();
        } catch (e) {
            firebase.initializeApp(window.RAFFLE_FIREBASE_CONFIG);
        }

        var db = firebase.database();
        return new Promise(function (resolve) {
            db.ref('siteSettings').on('value', function (snap) {
                window._siteSettingsLive = mergeSettings(snap.val());
                if (!options.skipApply) {
                    applySiteBranding(window._siteSettingsLive);
                }
                resolve(window._siteSettingsLive);
            }, function (err) {
                console.warn('siteSettings:', err);
                var cached = mergeSettings(loadCachedSettings());
                window._siteSettingsLive = cached;
                if (!options.skipApply) {
                    applySiteBranding(cached);
                }
                resolve(cached);
            });
        });
    };
})();
