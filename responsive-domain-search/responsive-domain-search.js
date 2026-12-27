/*! @preserve
*  Created at 10 July and modified at 02 November 2018 by PlanetCloud.
*  Modified at 16 March 2019 by Dog2puppy.
*  Modified at 06 August 2022 by Anyx.
*  Modified at 09 November 2023 by SpookyKipper.
*  Last modified at 28 December 2026 by Anyx.
*  DO NOT REMOVE CREDITS!
*  Created for: Wybe Network.
*/
(function () {
    function init() {
        /* Ensure we only run on the home page: if we're on any other page, function execution ends  */
        const option = new URLSearchParams(window.location.search).get('option');
        if (option !== null) return;

        /* Set affiliate code: if one has not been set, use PlanetCloud's as default */
        if ("undefined" == typeof affCode) affCode = "25147";

        /* Replace the default domain checker form with a responsive version */
        const forms = document.querySelectorAll('form[action^="https://ifastnet.com/portal/domainchecker.php"]');
        forms.forEach(function (oldForm) {
            const widget = oldForm.parentElement;
            if (!widget) return;

            const oldExtSelect = oldForm.querySelector('select[name="ext"]');
            const oldCsrf = oldForm.querySelector('input[name="_rp_csrf"]');

            const form = document.createElement("form");
            form.setAttribute("class", "form-inline");
            form.setAttribute("target", "_blank");
            form.setAttribute("action", "https://ifastnet.com/portal/domainchecker.php?aff=" + encodeURIComponent(affCode));
            form.setAttribute("method", "post");

            const direct = document.createElement("input");
            direct.setAttribute("type", "hidden");
            direct.setAttribute("name", "direct");
            direct.setAttribute("value", "true");
            form.appendChild(direct);

            const aff = document.createElement("input");
            aff.setAttribute("type", "hidden");
            aff.setAttribute("name", "aff");
            aff.setAttribute("value", affCode);
            form.appendChild(aff);

            if (oldCsrf) {
                form.appendChild(oldCsrf.cloneNode(true));
            }

            const domainGroup = document.createElement("div");
            domainGroup.setAttribute("class", "form-group");
            domainGroup.setAttribute("style", "margin: 20px; 10px;");
            const domain = document.createElement("input");
            domain.setAttribute("type", "text");
            domain.setAttribute("class", "form-control");
            domain.setAttribute("name", "domain");
            domain.setAttribute("size", "54");
            domainGroup.appendChild(domain);
            form.appendChild(domainGroup);

            const extGroup = document.createElement("div");
            extGroup.setAttribute("class", "form-group");
            extGroup.setAttribute("style", "margin: 20px; 10px;");
            let extSelect;
            if (oldExtSelect) {
                extSelect = oldExtSelect.cloneNode(true);
            } else {
                extSelect = document.createElement("select");
                extSelect.setAttribute("name", "ext");
                extSelect.setAttribute("class", "form-control");
            }
            extGroup.appendChild(extSelect);
            form.appendChild(extGroup);

            const submit = document.createElement("button");
            submit.setAttribute("class", "btn btn-info");
            submit.textContent = "Check Now";
            form.appendChild(submit);

            const col = document.createElement("div");
            col.setAttribute("class", "col-sm-12");
            col.appendChild(form);
            const row = document.createElement("div");
            row.setAttribute("class", "row");
            row.appendChild(col);

            widget.innerHTML = "";
            widget.appendChild(row);
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
