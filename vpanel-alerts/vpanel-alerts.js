/*! @preserve
* Project: vPanel Alerts (Previously vPanel Notifications)
* Version: 1.0.3
* Description: Allows you to show alerts to logged in users on vPanel
* Author: Wybe Network (https://wybenetwork.com/)
* Created: AA22Dev (October 16th, 2022)
* Updated: AA22Dev (October 28th, 2022)
* Modified: AA22Dev (October 30th, 2022)
* Last Modified: Anyx (December 28th, 2026)
* Thanks to PlanetCloud for Suggestions & code for storing multiple ids in one localstorage item
* Docs: https://docs.wybenetwork.com/
* DO NOT REMOVE CREDITS
* */

class vPanelAlerts {
    #alert;

    constructor(args=[]) {
        this.#alert = args;
        this.#addStyle();
        this.#showAlert();
    }

    #addStyle() {
        const style = document.createElement('style');
        style.innerHTML = `
                #wnAlerts {
                    z-index: 99999;
                    position: fixed;
                    top: calc(var(--jp-topbar-h) + 4px);
                    right: 16px;
                }
                .wnAlert .panel {
                    position: relative;
                    width: 250px;
                    padding: 15px;
                    box-shadow: var(--jp-shadow-lg);
                    border-radius: var(--jp-radius);
                    background-color: var(--jp-surface);
                    color: var(--jp-text);
                    border: 1px solid var(--jp-border);
                    transform: translateX(200%);
                    transition: .5s ease-in-out;
                }
                .wnAlert .wnContainer {
                    display: flex;
                }
                .wnAlert h3 {
                    margin-top: 0;
                    color: var(--jp-heading);
                }
                .wnAlert p {
                    margin-bottom: 0;
                }
                .wnAlert .wnContent {
                    margin-left: 10px;
                    padding-right: 16px;
                }
                .wnAlert .wnIcon {
                    align-self: center;
                    margin-right: 3px;
                }
                .wnAlert .wnIcon img {
                    height: 35px;
                    width: 35px;
                    object-fit: contain;
                }
                .wnAlert .wnClose {
                    position: absolute;
                    top: 12px;
                    right: 12px;
                    cursor: pointer;
                    color: var(--jp-text-muted);
                    line-height: 1;
                }
        `;
        document.head.appendChild(style);
    }

    #autoRemoveAlert(alerts) {
        alerts.forEach((v) => {
            if (v.interval) {
                setTimeout(() => {
                    this.removeAlert(`wnalert_${v.id}`);
                }, v.interval);
            }
        });
    }

    #showAlert() {
        if (!document.body) {
            document.addEventListener('DOMContentLoaded', () => this.#showAlert(), { once: true });
            return;
        }
        const el = document.createElement('div');
        el.id = 'wnAlerts';
        document.body.insertAdjacentElement('beforeend', el);
        const al = document.getElementById('wnAlerts');
        let alID = localStorage.getItem('wnAlerts') ?? '';
        const al_id = (alID) ? alID.split('|') : '';
        const shown = [];
        this.#alert.forEach((v) => {
            if (((al_id) ? !al_id.includes(v.id) : 1)) {
                const html = `
                <div id="wnalert_${v.id}" class="wnAlert">
                    <div class="panel" style="transform: translateX(0); ${v.url ? 'cursor: pointer;' : ''}">
                        <div class="wnContainer">
                            <div class="wnIcon">
                                <img src="${v.icon}" alt="${v.title}"/>
                            </div>
                            <div class="wnContent">
                                <h3>${v.title}</h3>
                                <p>${v.desc}</p>
                            </div>
                            <div class="wnClose" role="button" tabindex="0" aria-label="Close alert">
                                <i class="bi bi-x-lg" aria-hidden="true"></i>
                            </div>
                        </div>
                    </div>
                </div>
                `;
                alID += `${v.id}|`;
                shown.push(v);
                setTimeout(() => {
                    al.insertAdjacentHTML('afterbegin', html);
                    const alertEl = document.getElementById(`wnalert_${v.id}`);
                    if (!alertEl) {
                        return;
                    }
                    const panel = alertEl.querySelector('.panel');
                    const close = alertEl.querySelector('.wnClose');
                    if (panel && v.url) {
                        panel.addEventListener('click', () => {
                            window.open(v.url, '_blank');
                        });
                    }
                    if (close) {
                        const closeAlert = (e) => {
                            if (e) {
                                e.preventDefault();
                                e.stopPropagation();
                            }
                            this.removeAlert(`wnalert_${v.id}`);
                        };
                        close.addEventListener('click', closeAlert);
                        close.addEventListener('keydown', (e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                closeAlert(e);
                            }
                        });
                    }
                }, (v.delay) ?? 0);
                localStorage.setItem('wnAlerts', alID);
            }
        });
        this.#autoRemoveAlert(shown);
    }
    removeAlert(id) {
        const wrapper = document.getElementById(id);
        if (!wrapper) {
            return;
        }
        const panel = wrapper.querySelector('.panel') || wrapper;
        panel.removeAttribute('style');
        setTimeout(() => {
          wrapper.remove();
        }, 500);
    }
}
