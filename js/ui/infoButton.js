// infoButton.js — the glossary surface.
//
// infoButton(termId)  -> a small accessible "i" button that toggles a shared popover
//                        showing that term's definition from the glossary.
// term(termId, label) -> an inline fragment: the jargon word followed by its info button,
//                        so any jargon mention in the UI reuses the same definition.
//
// Accessibility: the trigger is a real <button> (keyboard-focusable, Enter/Space activate
// it natively, works on touch via click — NOT hover). The popover closes on Escape,
// outside click, or re-clicking the trigger; Escape/close return focus to the trigger.

import { GLOSSARY } from '../data/glossary.js';

let popover = null;        // singleton popover element
let currentButton = null;  // the trigger that opened it (null when closed)

function ensurePopover() {
  if (popover) return popover;

  popover = document.createElement('div');
  popover.className = 'glossary-popover';
  popover.id = 'glossary-popover';
  popover.setAttribute('role', 'dialog');
  popover.hidden = true;
  popover.innerHTML = `
    <button class="glossary-popover__close" type="button" aria-label="Close definition">&times;</button>
    <h3 class="glossary-popover__head">
      <span class="glossary-popover__name"></span>
      <span class="glossary-popover__symbol" hidden></span>
    </h3>
    <p class="glossary-popover__text"></p>
  `;
  document.body.appendChild(popover);

  popover.querySelector('.glossary-popover__close')
    .addEventListener('click', () => closePopover(true));

  // Outside click: close without stealing focus. Capture phase so it runs before re-renders.
  document.addEventListener('pointerdown', (e) => {
    if (popover.hidden) return;
    if (e.target.closest('.info-btn') || e.target.closest('.glossary-popover')) return;
    closePopover(false);
  }, true);

  // Escape closes and returns focus to the trigger.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !popover.hidden) closePopover(true);
  });

  // A resize invalidates the anchored position; simplest correct behaviour is to close.
  window.addEventListener('resize', () => closePopover(false));

  return popover;
}

function openPopover(button, termId) {
  const data = GLOSSARY[termId];
  if (!data) {
    console.warn(`infoButton: unknown glossary term "${termId}"`);
    return;
  }
  ensurePopover();

  popover.querySelector('.glossary-popover__name').textContent = data.term;
  const symEl = popover.querySelector('.glossary-popover__symbol');
  if (data.symbol) {
    symEl.textContent = data.symbol;
    symEl.hidden = false;
  } else {
    symEl.hidden = true;
  }
  popover.querySelector('.glossary-popover__text').textContent = data.plain;

  if (currentButton && currentButton !== button) {
    currentButton.setAttribute('aria-expanded', 'false');
  }
  popover.hidden = false;
  positionPopover(button);
  button.setAttribute('aria-expanded', 'true');
  currentButton = button;
}

// Anchor the popover under (or above, if no room) the trigger, clamped to the viewport.
// Uses document coordinates so normal page scroll keeps it anchored without extra JS.
function positionPopover(button) {
  const margin = 8;
  const gap = 6;
  popover.style.left = '0px';
  popover.style.top = '0px';

  const rect = button.getBoundingClientRect();
  const pw = popover.offsetWidth;
  const ph = popover.offsetHeight;
  const viewportW = document.documentElement.clientWidth;

  let left = rect.left + window.scrollX;
  const maxLeft = window.scrollX + viewportW - pw - margin;
  left = Math.max(window.scrollX + margin, Math.min(left, maxLeft));

  let top = rect.bottom + window.scrollY + gap;
  const noRoomBelow = rect.bottom + ph + gap > window.innerHeight;
  const roomAbove = rect.top - ph - gap > 0;
  if (noRoomBelow && roomAbove) {
    top = rect.top + window.scrollY - ph - gap;
  }

  popover.style.left = `${left}px`;
  popover.style.top = `${top}px`;
}

function closePopover(returnFocus) {
  if (!popover || popover.hidden) return;
  popover.hidden = true;
  const trigger = currentButton;
  currentButton = null;
  if (trigger) {
    trigger.setAttribute('aria-expanded', 'false');
    if (returnFocus) trigger.focus();
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------
export function infoButton(termId) {
  const data = GLOSSARY[termId];
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'info-btn';
  btn.textContent = 'i';
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-controls', 'glossary-popover');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-label', `What is ${data ? data.term : termId}? Show definition`);

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (currentButton === btn && popover && !popover.hidden) {
      closePopover(true);
    } else {
      openPopover(btn, termId);
    }
  });
  return btn;
}

// Inline: the jargon word + its info button, e.g. term('atomic-packing-factor').
export function term(termId, label) {
  const data = GLOSSARY[termId];
  const span = document.createElement('span');
  span.className = 'term';
  span.append(label ?? (data ? data.term.toLowerCase() : termId));
  span.append(infoButton(termId));
  return span;
}
