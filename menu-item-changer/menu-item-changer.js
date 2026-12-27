/*! @preserve
* Project: Menu Item Changer
* Version: 1.0.1
* Description: Enable you to add, modify or remove menu items
* Author: Wybe Network (https://wybenetwork.com/)
* Created: AA22Dev (October 19th, 2022)
* Last Modified: Anyx (December 28th, 2026)
* Docs: https://docs.wybenetwork.com/
*
* DO NOT REMOVE CREDITS
* */

class MenuitemChanger {
    #items;
    #defaultItems = ['Change Password', 'Change Language', 'Update Contact Email', 'Reset Page Settings', 'Dark Mode', 'Log Out'];

    constructor(args) {
        this.#items = args;

        const init = () => {
            if (this.#items.length === 0) throw "Nothing to add, remove or modify!";

            const menu = this.#getMenu();
            if (!menu) throw "Error: User menu not found";

            const defaultMap = this.#buildDefaultMap(menu);

            Object.entries(this.#items).forEach(([k, val]) => {
                if (!val.name) throw "Error: Name value must be specified";

                if (val.action === 'remove') {
                    this.#removeItem(val, menu, defaultMap);
                } else if (val.action === 'add') {
                    this.#addItem(val, menu);
                } else if (val.action === 'modify') {
                    this.#modifyItem(val, menu, defaultMap);
                }
            });
        };

        if (document.readyState === 'complete') {
            init();
        } else {
            document.addEventListener('readystatechange', event => {
                if (event.target.readyState === 'complete') {
                    init();
                }
            });
        }
    }

    #getMenu() {
        const jpMenu = document.getElementById('jpUserMenu');
        return jpMenu ? jpMenu.querySelector('.jp-dropdown-menu') : null;
    }

    #getDirectItems(menu) {
        return Array.prototype.filter.call(menu.children, el => {
            return el.tagName === 'LI' &&
                !el.classList.contains('jp-divider') &&
                !el.classList.contains('jp-dropdown-user');
        });
    }

    #matchDefaultName(li) {
        const a = li.querySelector('a');
        if (!a) return null;
        const href = a.getAttribute('href') || '';
        const id = a.id || '';
        const text = (a.textContent || '').replace(/\s+/g, ' ').trim();

        if (id === 'jpDarkToggle' || /^(dark mode|light mode)$/i.test(text)) {
            return 'Dark Mode';
        }
        if (/passwordchange/i.test(href) || /^change password$/i.test(text)) {
            return 'Change Password';
        }
        if (/changelanguage/i.test(href) || /^change language$/i.test(text)) {
            return 'Change Language';
        }
        if (/changeemail/i.test(href) || /^update contact email$/i.test(text)) {
            return 'Update Contact Email';
        }
        if (a.hasAttribute('data-jp-reset') || /^reset page settings$/i.test(text)) {
            return 'Reset Page Settings';
        }
        if (/signout/i.test(href) || /^log out$/i.test(text)) {
            return 'Log Out';
        }
        return null;
    }

    #canonicalName(name) {
        const n = String(name || '').trim();
        const lower = n.toLowerCase();
        const aliases = {
            'dark mode': 'Dark Mode',
            'darkmode': 'Dark Mode',
            'light mode': 'Dark Mode',
            'logout': 'Log Out',
            'log out': 'Log Out'
        };
        if (aliases[lower]) return aliases[lower];
        return this.#defaultItems.find(item => item.toLowerCase() === lower) || n;
    }

    #buildDefaultMap(menu) {
        const map = new Map();
        this.#getDirectItems(menu).forEach(li => {
            const name = this.#matchDefaultName(li);
            if (name && !map.has(name)) {
                map.set(name, li);
            }
        });
        return map;
    }

    #getDefaultItem(val, map, errorMessage) {
        const name = this.#canonicalName(val.name);
        const li = map.get(name);
        if (!li) throw errorMessage;
        return li;
    }

    #iconElement(icon) {
        const i = document.createElement('i');
        i.setAttribute('aria-hidden', 'true');
        const name = String(icon).trim().replace(/^bi\s+/, '').replace(/^bi-/, '');
        i.className = 'bi bi-' + name;
        return i;
    }

    #setLabel(anchor, newName) {
        const modeSpans = anchor.querySelectorAll('span.jp-when-light, span.jp-when-dark');
        if (modeSpans.length) {
            Array.prototype.forEach.call(modeSpans, span => {
                span.textContent = newName;
            });
            return;
        }
        const icon = anchor.querySelector('i, svg, img');
        if (icon) {
            Array.prototype.slice.call(anchor.childNodes).forEach(node => {
                if (node.nodeType === 3) anchor.removeChild(node);
            });
            anchor.appendChild(document.createTextNode(newName));
        } else {
            anchor.textContent = newName;
        }
    }

    #modifyItem(val, menu, defaultMap) {
        // text, link, icon
        if (!val.url && !val.newName && !val.icon) throw "Options to modify doesn't specified";
        const li = this.#getDefaultItem(val, defaultMap, "Invalid element name to modify");
        const anchor = li.querySelector('a');
        if (!anchor) throw "Invalid element name to modify";

        if (val.url) anchor.setAttribute('href', val.url);
        if (val.newName) this.#setLabel(anchor, val.newName);
        if (val.icon) {
            const oldIcon = anchor.querySelector('i, svg, img');
            const newIcon = this.#iconElement(val.icon);
            if (oldIcon) {
                anchor.replaceChild(newIcon, oldIcon);
            } else {
                anchor.insertBefore(newIcon, anchor.firstChild);
            }
        }
    }

    #addItem(val, menu) {
        if (!val.icon || !val.url) throw "Arguments for adding element are not sufficient";

        const id = `wn_${String(val.name).toLowerCase().replace(/ /g, "_")}`;
        const li = document.createElement('li');
        li.id = id;

        const anchor = document.createElement('a');
        anchor.setAttribute('href', val.url);
        anchor.appendChild(this.#iconElement(val.icon));
        anchor.appendChild(document.createTextNode(val.name));
        li.appendChild(anchor);

        const items = this.#getDirectItems(menu);
        const order = val.order;
        let before = null;
        if (order !== undefined && order !== null && order !== '' && Number.isInteger(Number(order)) && Number(order) >= 0) {
            before = items[Number(order)] || null;
        }
        if (before) {
            before.parentNode.insertBefore(li, before);
        } else {
            menu.appendChild(li);
        }
    }

    #removeItem(val, menu, defaultMap) {
        const name = this.#canonicalName(val.name);
        const li = this.#getDefaultItem(val, defaultMap, "Invalid name specified");
        defaultMap.delete(name);
        li.remove();
    }
}
