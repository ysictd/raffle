/** Loads event titles + password from Firebase and updates the page. */
(function () {
    var defaults = window.RAFFLE_SITE_DEFAULTS || {
        name: 'Raffle',
        tagline: 'Lucky draw',
        guestTagline: 'Check your lucky number',
        eventHeading: 'Lucky Draw',
        staffPassword: 'raffle'
    };

    function mergeSettings(val) {
        val = val || {};
        var tagline = String(val.tagline || defaults.tagline).trim() || defaults.tagline;
        return {
            name: String(val.name || defaults.name).trim() || defaults.name,
            tagline: tagline,
            guestTagline: String(val.guestTagline || val.tagline || defaults.guestTagline).trim() || defaults.guestTagline,
            eventHeading: String(val.eventHeading || defaults.eventHeading).trim() || defaults.eventHeading,
            staffPassword: String(val.staffPassword || defaults.staffPassword).trim() || defaults.staffPassword
        };
    }

    window.getSiteSettings = function () {
        return window._siteSettingsLive || mergeSettings(null);
    };

    window.getStaffPassword = function () {
        return getSiteSettings().staffPassword;
    };

    function setBrandingText(el, text) {
        el.textContent = text;
        el.style.whiteSpace = 'pre-line';
    }

    function toSingleLine(text) {
        return String(text).replace(/\s+/g, ' ').trim();
    }

    window.applySiteBranding = function (settings) {
        settings = settings || getSiteSettings();

        document.querySelectorAll('[data-site-name]').forEach(function (el) {
            setBrandingText(el, settings.name);
        });
        document.querySelectorAll('[data-site-tagline]').forEach(function (el) {
            setBrandingText(el, settings.tagline);
        });
        document.querySelectorAll('[data-site-guest-tagline]').forEach(function (el) {
            setBrandingText(el, settings.guestTagline);
        });
        document.querySelectorAll('[data-site-event-heading]').forEach(function (el) {
            setBrandingText(el, settings.eventHeading);
        });

        var suffix = document.documentElement.getAttribute('data-site-title-suffix');
        if (suffix) {
            document.title = toSingleLine(settings.name) + ' — ' + suffix;
        }
    };

    window.initSiteBranding = function (options) {
        options = options || {};
        applySiteBranding(mergeSettings(null));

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
                resolve(getSiteSettings());
            });
        });
    };
})();
