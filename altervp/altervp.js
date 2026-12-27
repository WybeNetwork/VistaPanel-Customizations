/*! @preserve
*  Created on 14 September 2018 by woxly
*  Recreated on 30 August and modified on 03 September 2022 by Anyx
*  Modified on 13 September 2022 by Anyx
*  Last modified on 28 December 2026 by Anyx
*  DO NOT REMOVE CREDITS!
*  Created for: Wybe Network.
*/
(function () {
    function init() {
        if (typeof AlterVP === "undefined") {
            return;
        }

        // Title
        if (AlterVP.title !== undefined) {
            document.title = AlterVP.title;
        }
        // Protocol
        if (AlterVP.protocol !== undefined) {
            if (window.location.protocol.replace(/:/g,'') !== AlterVP.protocol) {
                location.protocol = AlterVP.protocol;
            }
        }
        // Logo
        if (AlterVP.logo !== undefined) {
            var logo = document.querySelector(".jp-brand-logo");
            if (logo) {
                logo.src = AlterVP.logo;
            }
        }
        // Themes
        if (AlterVP.theme !== undefined && AlterVP.category !== undefined) {
            var theme = document.createElement('link');
            theme.type = 'text/css';
            theme.rel = 'stylesheet';
            theme.href = ['https://themes.wybenetwork.com', AlterVP.category, AlterVP.theme, 'styles.css'].join('/');
            document.head.appendChild(theme);
        }
        // Credits
        if (AlterVP.credits) {
            if (AlterVP.credits.logo !== undefined) {
                var applyCreditsLogo = function () {
                    var footerRow = document.querySelector('.jp-footer-row');
                    if (!footerRow) {
                        return;
                    }
                    var img = footerRow.querySelector('#imgPoweredByCpanel');
                    if (img) {
                        img.src = AlterVP.credits.logo;
                        return;
                    }
                    var link = document.createElement('a');
                    link.id = 'lnkPoweredByCpanel';
                    link.className = 'jp-footer-link';
                    link.href = 'https://www.cpanel.net';
                    link.target = 'cpanel';
                    link.title = 'cPanel, Inc.';
                    img = document.createElement('img');
                    img.id = 'imgPoweredByCpanel';
                    img.src = AlterVP.credits.logo;
                    img.alt = 'cPanel, Inc.';
                    img.style.cssText = 'max-height:32px;width:auto;vertical-align:middle;';
                    link.appendChild(img);
                    footerRow.insertBefore(link, footerRow.firstChild);
                };
                if (document.readyState === 'complete') {
                    applyCreditsLogo();
                } else {
                    window.addEventListener('load', applyCreditsLogo);
                }
            }
            if (AlterVP.credits.desc !== undefined) {
                var footerRow = document.querySelector('.jp-footer-row');
                if (footerRow) {
                    var desc = footerRow.querySelector('#txtCpanelVersion') || footerRow.querySelector('span');
                    if (!desc) {
                        desc = document.createElement('span');
                        footerRow.appendChild(desc);
                    }
                    desc.id = 'txtCpanelVersion';
                    desc.innerHTML = AlterVP.credits.desc;
                }
            }
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
