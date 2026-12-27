/** @preserve
 *  Created at 15th September 2022 by Anyx and modified by PlanetCloud.
 *  Modified at 19th September 2022 by PlanetCloud.
 *  Modified at 25th September 2022 by PlanetCloud.
 *  Modified at 1st May 2023 by PlanetTheCloud (PlanetCloud).
 *  Last modified at 28th December 2026 by Anyx.
 *  DO NOT REMOVE CREDITS!
 *  Created for: Wybe Network.
 */
function indexAppGroups() {
    let elementsIndex = [],
        groupsIndex = [],
        g = i = 0;
    PAGE.appGroups.forEach(group => {
        group.items.forEach(item => {
            if (typeof elementsIndex[item.file] == 'undefined') {
                elementsIndex[item.file] = [];
            }
            elementsIndex[item.file].push({
                group: g,
                item: i
            });
            i++;
        });
        groupsIndex[group.group] = g;
        g++;
        i = 0;
    });
    return {
        panelElements: elementsIndex,
        groups: groupsIndex
    };
}

(() => {
    if (typeof changeElements == "undefined") {
        return console.log("ElementChanger: changeElements variable is not defined. No elements changed.");
    }
    if (changeElements.length == 0) {
        return console.log('ElementChanger: Nothing to modify.');
    }
    if (typeof PAGE == "undefined" || !PAGE || !Array.isArray(PAGE.appGroups)) {
        return console.log('ElementChanger: PAGE.appGroups is not available. No elements changed.');
    }

    function plain(html) {
        if (html == null) {
            return '';
        }
        const scratch = document.createElement('textarea');
        scratch.innerHTML = String(html).replace(/<[^>]*>/g, ' ');
        return scratch.value.replace(/\s+/g, ' ').trim();
    }

    function computeHaystack(item, group) {
        return (plain(item.itemdesc) + ' ' + plain(item.searchtext) + ' ' + plain(group.desc)).toLowerCase();
    }

    function isImageIcon(icon) {
        return typeof icon === 'string' && (
            /^(https?:)?\/\//i.test(icon) ||
            /^data:/i.test(icon) ||
            /^\//.test(icon) ||
            /\.(png|jpe?g|gif|svg|webp|ico)(\?.*)?$/i.test(icon) ||
            icon.indexOf('/') !== -1
        );
    }

    function normalizeBootstrapIcon(icon) {
        return String(icon || '').trim().replace(/^bi\s+/, '').replace(/^bi-/, '') || 'link-45deg';
    }

    function applyIcon(li, iconUrl, iconName) {
        const iconSpan = li.querySelector('.jp-tool-icon');
        if (!iconSpan) {
            return;
        }
        iconSpan.innerHTML = '';
        if (iconUrl) {
            const img = document.createElement('img');
            img.src = iconUrl;
            img.alt = '';
            img.style.cssText = 'width:46px;height:46px;object-fit:contain;display:block;';
            iconSpan.appendChild(img);
        } else if (iconName) {
            const i = document.createElement('i');
            i.className = 'bi bi-' + iconName;
            i.setAttribute('aria-hidden', 'true');
            iconSpan.appendChild(i);
        }
    }

    function createToolLi(item, group, iconUrl, iconName) {
        const li = document.createElement('li');
        li.className = 'jp-tool';
        li.setAttribute('data-haystack', computeHaystack(item, group));

        const a = document.createElement('a');
        a.className = 'jp-tool-link';
        a.setAttribute('href', item.url);
        if (item.target) {
            a.setAttribute('target', item.target);
            if (item.target === '_blank') {
                a.setAttribute('rel', 'noopener');
            }
        }

        const iconSpan = document.createElement('span');
        iconSpan.className = 'jp-tool-icon';
        a.appendChild(iconSpan);

        const nameSpan = document.createElement('span');
        nameSpan.className = 'jp-tool-name';
        nameSpan.textContent = plain(item.itemdesc);
        a.appendChild(nameSpan);

        li.appendChild(a);
        applyIcon(li, iconUrl, iconName);
        return li;
    }

    function updateToolDom(item, group, li) {
        if (!item.url) {
            li.remove();
            return;
        }
        const a = li.querySelector('a.jp-tool-link') || li.querySelector('a');
        if (!a) {
            return;
        }
        a.setAttribute('href', item.url);
        if (item.target) {
            a.setAttribute('target', item.target);
            if (item.target === '_blank') {
                a.setAttribute('rel', 'noopener');
            } else {
                a.removeAttribute('rel');
            }
        } else {
            a.removeAttribute('target');
            a.removeAttribute('rel');
        }
        const nameEl = a.querySelector('.jp-tool-name');
        if (nameEl) {
            nameEl.textContent = plain(item.itemdesc);
        }
        if (item.jpIcon) {
            const iconEl = a.querySelector('.jp-tool-icon');
            if (iconEl) {
                iconEl.innerHTML = `<i class="bi bi-${normalizeBootstrapIcon(item.jpIcon)}" aria-hidden="true"></i>`;
            }
        }
        li.setAttribute('data-haystack', computeHaystack(item, group));
    }

    function ensureGroupCard(group) {
        let card = document.getElementById(`jp-group-${group.group}`);
        if (card) {
            return card;
        }
        const box = document.getElementById('jpToolGroups');
        if (!box) {
            return null;
        }
        card = document.createElement('section');
        card.className = 'jp-card jp-tool-card';
        card.id = `jp-group-${group.group}`;
        card.setAttribute('data-group', group.group);

        const head = document.createElement('header');
        head.className = 'jp-card-header';
        const icon = document.createElement('span');
        icon.className = 'jp-card-icon';
        icon.innerHTML = '<i class="bi bi-grid" aria-hidden="true"></i>';
        const title = document.createElement('h2');
        title.className = 'jp-card-title';
        title.id = `jp-group-title-${group.group}`;
        title.textContent = plain(group.desc) || group.group;
        head.appendChild(icon);
        head.appendChild(title);

        const body = document.createElement('ul');
        body.className = 'jp-tool-grid';
        body.id = `jp-group-body-${group.group}`;
        body.setAttribute('aria-labelledby', title.id);

        card.appendChild(head);
        card.appendChild(body);
        box.appendChild(card);
        return card;
    }

    // Index changeElements
    var toChange = {
        // Remove first, then modify, then add
        remove: [],
        modify: [],
        add: []
    };
    changeElements.forEach(e => {
        if (typeof e.action == 'undefined') {
            e.action = 'modify';
        }
        if (!['modify', 'remove', 'add'].includes(e.action)) {
            console.log(`ElementChanger: Illegal action ${e.action} specified for the following element:`, e);
            return;
        }
        toChange[e.action].push(e);
    });

    // Snapshot the original items and map them to Jupiter's already-rendered cards (if any).
    const originalByFile = new Map();
    PAGE.appGroups.forEach((group, groupIndex) => {
        (group.items || []).forEach((item, itemIndex) => {
            if (!item) {
                return;
            }
            if (!originalByFile.has(item.file)) {
                originalByFile.set(item.file, []);
            }
            originalByFile.get(item.file).push({ group, groupIndex, itemIndex, item });
        });
    });

    const renderedBefore = !!document.querySelector('#jpToolGroups .jp-tool-card');
    const originalDomItems = new Map();
    if (renderedBefore) {
        PAGE.appGroups.forEach(group => {
            const card = document.getElementById(`jp-group-${group.group}`);
            if (!card) {
                return;
            }
            const lis = card.querySelectorAll('.jp-tool-grid > .jp-tool');
            let liIndex = 0;
            (group.items || []).forEach(item => {
                if (item && item.url) {
                    const li = lis[liIndex++];
                    if (li) {
                        originalDomItems.set(item, { li, group });
                    }
                }
            });
        });
    }

    // Remove elements
    toChange.remove.forEach(r => {
        const matches = originalByFile.get(r.name);
        if (!matches) {
            return console.log(`ElementChanger: Trying to remove element "${r.name}" which does not exist.`);
        }
        matches.forEach(entry => {
            if (originalDomItems.has(entry.item)) {
                const mapped = originalDomItems.get(entry.item);
                if (mapped.li.parentNode) {
                    mapped.li.remove();
                }
            }
            entry.group.items = entry.group.items.filter(i => i.file != r.name);
        });
    });

    // Index the remaining items (removals are done)
    const currentByFile = new Map();
    PAGE.appGroups.forEach((group, groupIndex) => {
        (group.items || []).forEach((item, itemIndex) => {
            if (!item) {
                return;
            }
            if (!currentByFile.has(item.file)) {
                currentByFile.set(item.file, []);
            }
            currentByFile.get(item.file).push({ group, groupIndex, itemIndex, item });
        });
    });

    // Modify elements
    toChange.modify.forEach(c => {
        const matches = currentByFile.get(c.name);
        if (!matches) {
            return console.log(`ElementChanger: Trying to change element "${c.name}" which does not exist.`);
        }
        matches.forEach(entry => {
            entry.item[c.attr] = c.value;
            if (originalDomItems.has(entry.item)) {
                updateToolDom(entry.item, entry.group, originalDomItems.get(entry.item).li);
            }
        });
    });

    // Add elements
    let groupsIndex = indexAppGroups().groups;
    const addedRecords = [];
    toChange.add.forEach(a => {
        if (typeof groupsIndex[a.group] == 'undefined') {
            return console.log(`ElementChanger: Trying to add an element to "${a.group}" group which does not exist.`);
        }
        const group = PAGE.appGroups[groupsIndex[a.group]];
        const file_id = `added_${String(a.name).replace(/\s+/g, '_')}${Math.floor(Math.random() * 100)}`;
        const item = {
            "file": file_id,
            "imgtype": "icon",
            "group": a.group,
            "itemdesc": a.name,
            "url": a.link,
            "type": "image",
            "height": "48",
            "width": "48",
            "searchtext": a.search_text ?? ""
        };
        if (a.target !== undefined) {
            item.target = a.target;
        }
        const iconUrl = isImageIcon(a.icon) ? a.icon : null;
        const iconName = iconUrl ? null : normalizeBootstrapIcon(a.icon);
        if (iconName) {
            item.jpIcon = iconName;
        }
        group.items.push(item);
        addedRecords.push({ item, group, iconUrl, iconName });

        if (renderedBefore) {
            const card = ensureGroupCard(group);
            const grid = card && card.querySelector('.jp-tool-grid');
            if (grid) {
                grid.appendChild(createToolLi(item, group, iconUrl, iconName));
            }
        }
    });

    // When the script runs before Jupiter renders the cards, Jupiter renders the
    // added items but not their custom image icons; patch those once rendered.
    if (renderedBefore) {
        document.querySelectorAll('#jpToolGroups .jp-tool-card[data-group]').forEach(card => {
            if (!card.querySelector('.jp-tool')) {
                card.remove();
            }
        });
    }

    function finalizeAddedIcons() {
        if (addedRecords.length < 1 || renderedBefore) {
            return;
        }
        addedRecords.forEach(rec => {
            if (!rec.iconUrl) {
                return;
            }
            const visible = rec.group.items.filter(it => it && it.url);
            const index = visible.indexOf(rec.item);
            if (index === -1) {
                return;
            }
            const card = document.getElementById(`jp-group-${rec.group.group}`);
            const li = card && card.querySelectorAll('.jp-tool-grid > .jp-tool')[index];
            if (li) {
                applyIcon(li, rec.iconUrl, rec.iconName);
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener("DOMContentLoaded", finalizeAddedIcons);
    } else {
        finalizeAddedIcons();
    }

    // Done!
    if (addedRecords.length < 1 || renderedBefore) {
        console.log('ElementChanger: All modifications have been made.');
    }
})();
