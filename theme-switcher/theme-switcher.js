/*! @preserve
* Project: Theme Switcher
* Version: 2.0.4
* Description: Allows you to add an option in your MyOwnFreeHost vPanel to allow users to switch to any theme that they want
* Author: Wybe Network (https://wybenetwork.com/)
* Created: AA22Dev (October 14th, 2022)
* Updated: AA22Dev (October 16th, 2022)
* Last Modified: Anyx (December 28th, 2026)
* Thanks to PlanetCloud for Code Optimization tips
* Docs: https://docs.wybenetwork.com/
*
* DO NOT REMOVE CREDITS
* */

class ThemeSwitcher {
    #position;
    #baseURL;
    #themeList;
    #defaultThemeName;
    curTheme = '';

    constructor(themeList, args={}) {
        this.#themeList = themeList;
        this.#defaultThemeName = (args.default) ? this.#themeKey(args.default) : null;
        this.#position = args.position ?? 'bottom';
        this.#baseURL = args.baseURL ?? 'https://themes.wybenetwork.com/';
        if (!this.#baseURL.endsWith('/')) {
            this.#baseURL += '/';
        }

        const cookie = localStorage.getItem("wnCurTheme");
        const validCookie = cookie && this.#isKnownTheme(cookie) ? cookie : null;
        if (cookie && !validCookie) {
            localStorage.removeItem("wnCurTheme");
        }

        this.curTheme = validCookie ?? 'Default';
        if (validCookie || args.default) this.setActiveStyle((args.default && !validCookie) ? this.#defaultThemeName : this.curTheme);

        const init = () => this.insertElement();
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', init, { once: true });
        } else {
            init();
        }
    }

    #themeKey(theme) {
        return `${theme.category}___${theme.dir}`;
    }

    #isKnownTheme(value) {
        if (this.#defaultThemeName === value) {
            return true;
        }
        return this.#themeList.some((theme) => this.#themeKey(theme) === value);
    }

    #insertBottom() {
        const target = document.getElementById("content") ||
            document.querySelector(".jp-page-inner") ||
            document.getElementById("jp-page");
        if (!target) return;

        const form = document.createElement('form');
        form.className = 'wn-theme-switcher-form';

        const select = document.createElement('select');
        select.id = 'wn-theme-switcher';
        select.name = 'ext';
        select.className = 'form-control';
        select.setAttribute('aria-label', 'Theme');
        select.style.maxWidth = '260px';
        select.style.marginTop = '16px';

        const defaultValue = this.#defaultThemeName ?? 'default___normal';
        const defaultOption = document.createElement('option');
        defaultOption.value = defaultValue;
        defaultOption.textContent = 'Default';
        if ((this.#defaultThemeName === this.curTheme) || (this.curTheme === 'Default')) {
            defaultOption.selected = true;
        }
        select.appendChild(defaultOption);

        this.#themeList.forEach((val) => {
            const option = document.createElement('option');
            option.value = this.#themeKey(val);
            option.textContent = val.title;
            if (option.value === this.curTheme) {
                option.selected = true;
            }
            select.appendChild(option);
        });

        select.addEventListener('change', () => this.setActiveStyle(select.value));
        form.appendChild(select);
        target.appendChild(form);
    }

    #findMenu() {
        const box = document.getElementById('jpUserMenu');
        return box ? box.querySelector('.jp-dropdown-menu') : null;
    }

    #closeUserMenu() {
        const box = document.getElementById('jpUserMenu');
        if (!box) return;
        box.classList.remove('is-open');
        const btn = box.querySelector('.jp-user-btn');
        if (btn) {
            btn.setAttribute('aria-expanded', 'false');
        }
    }

    #insertUserNav() {
        const menu = this.#findMenu();
        if (!menu) return;

        const langAnchor = menu.querySelector('a[href*="option=changelanguage"]');
        const langItem = langAnchor && langAnchor.closest('li');
        const items = Array.prototype.filter.call(menu.children, el => {
            return el.tagName === 'LI' &&
                !el.classList.contains('jp-divider') &&
                !el.classList.contains('jp-dropdown-user');
        });
        const refItem = langItem || items[0] || null;

        const newEl = document.createElement('li');
        newEl.id = 'wnThemeSwitcher';
        const newSub = document.createElement('a');
        newSub.setAttribute('href', '#');
        newSub.setAttribute('role', 'menuitem');
        const icon = document.createElement('i');
        icon.className = 'bi bi-palette';
        icon.setAttribute('aria-hidden', 'true');
        newSub.appendChild(icon);
        newSub.appendChild(document.createTextNode('Change Theme'));
        newSub.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.themeOptions();
        });
        newEl.appendChild(newSub);

        if (refItem && refItem.parentNode) {
            refItem.parentNode.insertBefore(newEl, refItem.nextSibling);
        } else {
            menu.appendChild(newEl);
        }
    }

    themeOptions() {
        const menu = this.#findMenu();
        if (!menu) return;

        const existing = document.getElementById('wnThemeSwitcherOptions');
        if (existing) {
            existing.remove();
            return;
        }
        const trigger = document.getElementById('wnThemeSwitcher');
        if (!trigger) return;

        const holder = document.createElement('li');
        holder.id = 'wnThemeSwitcherOptions';
        holder.setAttribute('role', 'presentation');
        const list = document.createElement('ul');
        list.style.cssText = 'list-style:none;margin:0;padding:0;';

        const addOption = (value, title) => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.setAttribute('href', '#');
            a.setAttribute('role', 'menuitem');
            a.style.paddingLeft = '42px';
            a.textContent = title;
            a.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.setActiveStyle(value);
                this.#closeUserMenu();
            });
            li.appendChild(a);
            list.appendChild(li);
        };

        addOption(this.#defaultThemeName ?? 'default___normal', 'Default');
        this.#themeList.forEach((val) => {
            addOption(this.#themeKey(val), val.title);
        });

        holder.appendChild(list);
        trigger.parentNode.insertBefore(holder, trigger.nextSibling);
    }

    insertElement() {
        (this.#position === 'bottom') ? this.#insertBottom()
            : (this.#position === 'usernav') ? this.#insertUserNav() : '';
    }

    setActiveStyle(value) {
        const prev = localStorage.getItem("wnCurTheme");

        if (prev) {
            const oldLink = document.getElementById(prev);
            if (oldLink) oldLink.remove();
        }

        const options = document.getElementById('wnThemeSwitcherOptions');
        if (options) {
            options.remove();
        }

        if (value === 'default___normal') {
            localStorage.removeItem("wnCurTheme");
            return;
        }

        const val = value.split('___');
        const category = val[0];
        const dir = val[1];

        const link = document.createElement('link');
        link.id = value;
        link.rel = 'stylesheet';
        link.type = 'text/css';
        link.href = `${this.#baseURL}${category}/${dir}/styles.css`;
        document.head.appendChild(link);

        localStorage.setItem("wnCurTheme", value);
    }
}
