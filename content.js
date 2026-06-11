(() => {
  'use strict';

  const ROOT_ID = 'nudge-root';
  const STYLE_ID = 'nudge-style';
  const MAX_HISTORY = 50;

  const composerSelectors = [
    '#prompt-textarea',
    'textarea[data-testid="prompt-textarea"]',
    'textarea[placeholder*="Message"]',
    'textarea[placeholder*="Ask"]',
    'div[contenteditable="true"][id="prompt-textarea"]',
    'div[contenteditable="true"][data-testid="prompt-textarea"]',
    'div[contenteditable="true"][role="textbox"]'
  ];

  function findComposer() {
    for (const selector of composerSelectors) {
      const el = document.querySelector(selector);
      if (el) return el;
    }
    return null;
  }

  function getConversationId() {
    const match = location.pathname.match(/\/c\/([^/?#]+)/);
    return match ? match[1] : '';
  }

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${ROOT_ID} {
        position: relative;
        z-index: 2147483647;
        width: min(768px, calc(100vw - 48px));
        margin: 6px auto 0;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 10px;
        font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        pointer-events: none;
      }
      #${ROOT_ID} .nudge-status,
      #${ROOT_ID} .nudge-button,
      #${ROOT_ID} .nudge-panel {
        pointer-events: auto;
      }
      #${ROOT_ID} .nudge-control {
        position: relative;
        display: flex;
        justify-content: flex-end;
        align-items: center;
        gap: 8px;
      }
      #${ROOT_ID} .nudge-status {
        min-height: 24px;
        max-width: min(220px, calc(100vw - 160px));
        border: 1px solid rgba(255,255,255,0.12);
        background: rgba(32,33,35,0.82);
        color: #cfcfcf;
        border-radius: 999px;
        padding: 5px 10px;
        font-size: 12px;
        line-height: 1.15;
        box-shadow: 0 4px 16px rgba(0,0,0,0.18);
        opacity: 0;
        transform: translateY(2px);
        transition: opacity 120ms ease, transform 120ms ease;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      #${ROOT_ID} .nudge-status[data-visible="1"] {
        opacity: 1;
        transform: translateY(0);
      }
      #${ROOT_ID} .nudge-status[data-state="sending"] {
        color: #b8d9ff;
        border-color: rgba(120,180,255,0.35);
      }
      #${ROOT_ID} .nudge-status[data-state="ok"] {
        color: #b7f7c2;
        border-color: rgba(90,220,120,0.42);
        background: rgba(20,68,32,0.72);
      }
      #${ROOT_ID} .nudge-status[data-state="error"] {
        color: #ffb4b4;
        border-color: rgba(255,120,120,0.45);
        background: rgba(80,26,26,0.72);
      }
      #${ROOT_ID} .nudge-button {
        border: 1px solid rgba(255,255,255,0.18);
        background: rgba(32,33,35,0.94);
        color: #f3f3f3;
        border-radius: 999px;
        padding: 7px 11px;
        font-size: 13px;
        line-height: 1;
        cursor: pointer;
        box-shadow: 0 4px 16px rgba(0,0,0,0.22);
      }
      #${ROOT_ID} .nudge-button:hover,
      #${ROOT_ID} .nudge-button:focus {
        outline: none;
        background: rgba(52,53,56,0.98);
        border-color: rgba(255,255,255,0.34);
      }
      #${ROOT_ID} .nudge-panel {
        position: absolute;
        right: 0;
        bottom: 38px;
        width: min(360px, calc(100vw - 32px));
        display: none;
        background: rgba(32,33,35,0.98);
        border: 1px solid rgba(255,255,255,0.16);
        border-radius: 14px;
        padding: 10px;
        box-shadow: 0 12px 42px rgba(0,0,0,0.35);
      }
      #${ROOT_ID}[data-open="1"] .nudge-panel { display: block; }
      #${ROOT_ID} .nudge-title {
        font-size: 12px;
        color: #cfcfcf;
        margin: 0 0 7px;
      }
      #${ROOT_ID} textarea {
        width: 100%;
        min-height: 82px;
        resize: vertical;
        box-sizing: border-box;
        border-radius: 10px;
        border: 1px solid rgba(255,255,255,0.16);
        background: rgba(12,12,13,0.78);
        color: #f2f2f2;
        padding: 9px;
        font-size: 13px;
      }
      #${ROOT_ID} .nudge-actions {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 8px;
        margin-top: 8px;
      }
      #${ROOT_ID} .nudge-actions button {
        border-radius: 9px;
        border: 1px solid rgba(255,255,255,0.14);
        padding: 6px 10px;
        cursor: pointer;
        background: rgba(255,255,255,0.07);
        color: #f2f2f2;
      }
      #${ROOT_ID} .nudge-send {
        background: rgba(53, 132, 228, 0.95);
        border-color: rgba(120, 180, 255, 0.55);
      }
    `;
    document.documentElement.appendChild(style);
  }

  function mountRoot(root) {
    const composer = findComposer();
    const form = composer && composer.closest ? composer.closest('form') : null;
    const anchor = form || (composer ? composer.parentElement : null);
    if (anchor && anchor.parentElement) {
      anchor.insertAdjacentElement('afterend', root);
      return;
    }
    document.body.appendChild(root);
  }

  function ensureNudge() {
    const existing = document.getElementById(ROOT_ID);
    if (existing) {
      const composer = findComposer();
      const form = composer && composer.closest ? composer.closest('form') : null;
      if (form && existing.previousElementSibling !== form) {
        form.insertAdjacentElement('afterend', existing);
      }
      return;
    }

    ensureStyles();
    const root = document.createElement('div');
    root.id = ROOT_ID;
    root.innerHTML = `
      <div class="nudge-control">
        <div class="nudge-status" aria-live="polite"></div>
        <div class="nudge-panel" role="dialog" aria-label="Nudge">
          <p class="nudge-title">Send a quick course correction.</p>
          <textarea class="nudge-text" maxlength="1200" placeholder="Example: make the window red instead of blue"></textarea>
          <div class="nudge-actions">
            <button type="button" class="nudge-cancel">Cancel</button>
            <button type="button" class="nudge-send">Send Nudge</button>
          </div>
        </div>
        <button type="button" class="nudge-button" title="Send a quick course correction">↩ Nudge</button>
      </div>
    `;
    mountRoot(root);

    const button = root.querySelector('.nudge-button');
    const cancel = root.querySelector('.nudge-cancel');
    const send = root.querySelector('.nudge-send');
    const text = root.querySelector('.nudge-text');

    button.addEventListener('click', () => {
      const open = root.getAttribute('data-open') === '1';
      root.setAttribute('data-open', open ? '0' : '1');
      if (!open) text.focus();
    });

    cancel.addEventListener('click', () => root.setAttribute('data-open', '0'));
    send.addEventListener('click', () => sendNudge(root, text));
    text.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        sendNudge(root, text);
      }
      if (event.key === 'Escape') root.setAttribute('data-open', '0');
    });
  }

  async function sendNudge(root, textEl) {
    const text = textEl.value.trim();
    if (!text) {
      setStatus(root, 'write first', 'error');
      return;
    }

    setStatus(root, 'sending ...', 'sending');
    const item = {
      id: `nudge-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      text,
      url: location.href,
      conversation_id: getConversationId(),
      created_at: new Date().toISOString()
    };

    try {
      const current = await chrome.storage.local.get({ nudges: [] });
      const nudges = Array.isArray(current.nudges) ? current.nudges : [];
      nudges.unshift(item);
      await chrome.storage.local.set({ nudges: nudges.slice(0, MAX_HISTORY) });
      textEl.value = '';
      root.setAttribute('data-open', '0');
      setStatus(root, '👍', 'ok');
    } catch (error) {
      setStatus(root, 'failed', 'error');
      console.warn('Nudge failed:', error);
    }
  }

  function setStatus(root, message, state) {
    const status = root.querySelector('.nudge-status');
    if (!status) return;
    status.textContent = message || '';
    status.setAttribute('data-state', state || '');
    status.setAttribute('data-visible', message ? '1' : '0');
  }

  ensureNudge();
  const observer = new MutationObserver(() => ensureNudge());
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
