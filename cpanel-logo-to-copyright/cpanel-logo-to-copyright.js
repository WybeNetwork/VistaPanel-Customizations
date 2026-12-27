/*  @preserve
*	Created at 10 July 2018 by PlanetCloud
*	Modified at 02 November 2018 by PlanetCloud
*	Last Modified at 28 December 2026 by Anyx
*	DO NOT REMOVE CREDITS!
*  Created for: Wybe Network.
*/
(function () {
    function init() {
        if ("undefined" === typeof b) {
            return;
        }
        var footerRow = document.querySelector(".jp-footer-row");
        if (!footerRow) {
            return;
        }

        var year = (new Date).getFullYear(),
            copyright;
        b.company_started = Number(b.company_started);
        copyright = b.company_started < year ? "\u00a9 " + b.company_started + "-" + year + " " + b.company_name + "." : "\u00a9 " + year + " " + b.company_name + ".";

        var link = footerRow.querySelector("#lnkPoweredByCpanel");
        if (!link) {
            link = document.createElement("a");
            link.id = "lnkPoweredByCpanel";
            link.className = "jp-footer-link";
            link.target = "_blank";
            link.rel = "noopener";
            footerRow.insertBefore(link, footerRow.firstChild);
        }
        link.href = b.prm_site;
        link.title = b.company_name;
        link.innerHTML = '<img id="imgPoweredByCpanel" src="' + b.company_logo + '" alt="' + b.company_name + '" style="max-height:32px;width:auto;vertical-align:middle;">';

        var text = footerRow.querySelector("#txtCpanelVersion") || footerRow.querySelector("span");
        if (!text) {
            text = document.createElement("span");
            footerRow.appendChild(text);
        }
        text.id = "txtCpanelVersion";
        text.innerHTML = copyright;
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
