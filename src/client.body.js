/* eslint-disable */
/**
 * Browser half of the Haibara glass theme.
 *
 * The two empty data-URI tokens near the top are filled with base64 WebP payloads
 * by tools/build-client.mjs; edit this template, then rebuild client.js.
 */
window.__ModuleLoader__.load({
  id: '__BUNDLE_ID__',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const WALLPAPER = 'data:image/webp;base64,__WALLPAPER__';
    const PET = 'data:image/webp;base64,__PET__';
    const AVATAR = 'data:image/webp;base64,__AVATAR__';

    const NS = 'haibara-glass';
    /* Stamped by tools/build-client.mjs. Printed once on apply and written onto
       the injected <style> so the running page can prove which build it loaded —
       the installed app does not hot-reload a rebuilt client.js. */
    const BUILD = '__BUILD__';
    const POS_KEY = 'dsh-haibara-glass:pet-position';
    const HIDDEN_KEY = 'dsh-haibara-glass:pet-hidden';
    const GREET_KEY = 'dsh-haibara-glass:greeted';
    const LINE_COUNT = 8;

    /* ---------------------------------------------------------------- colours */

    const THEME_SOURCE = '__BUNDLE_ID__';

    const TOKENS = {
      '--dsw-alias-bg-base': { light: 'rgba(243, 239, 255, 0.1)', dark: 'rgba(19, 14, 33, 0.14)' },
      '--dsw-alias-bg-layer-1': { light: 'rgba(255, 255, 255, 0.44)', dark: 'rgba(48, 40, 74, 0.55)' },
      '--dsw-alias-bg-layer-2': { light: 'rgba(252, 250, 255, 0.58)', dark: 'rgba(58, 48, 88, 0.6)' },
      '--dsw-alias-bg-overlay': { light: 'rgba(248, 245, 255, 0.82)', dark: 'rgba(38, 30, 58, 0.86)' },
      '--dsw-alias-border-l1': { light: 'rgba(146, 126, 226, 0.2)', dark: 'rgba(176, 162, 246, 0.18)' },
      '--dsw-alias-border-l2': { light: 'rgba(130, 106, 220, 0.32)', dark: 'rgba(190, 176, 252, 0.3)' },
      '--dsw-alias-brand-primary': { light: 'rgb(92, 64, 184)', dark: 'rgb(180, 165, 255)' },
      '--dsw-alias-label-primary': { light: 'rgb(36, 28, 56)', dark: 'rgb(240, 236, 255)' },
      '--dsw-alias-label-secondary': { light: 'rgb(83, 72, 112)', dark: 'rgb(185, 176, 212)' },
      '--dsw-alias-state-error-primary': { light: 'rgb(198, 76, 122)', dark: 'rgb(248, 148, 180)' },
      '--dsw-alias-state-idle-primary': { light: 'rgb(150, 140, 178)', dark: 'rgb(150, 140, 178)' },
      '--dsw-alias-state-success-primary': { light: 'rgb(58, 148, 130)', dark: 'rgb(126, 222, 200)' },
      '--dsw-alias-state-warn-primary': { light: 'rgb(176, 124, 44)', dark: 'rgb(240, 196, 122)' },
      '--dsw-specific-sidebar-fill': { light: 'rgba(242, 238, 255, 0.62)', dark: 'rgba(26, 20, 42, 0.5)' },
    };

    /* The same palette again, as CSS. The theme service is not always reachable
       when this half is applied on a cold start, so the service call below can
       silently miss and the app then paints its stock opaque surfaces over the
       key art — which is how the window turns white again after a restart. These
       declarations carry `!important` so they hold whatever order the theme's own
       rules land in; the two together are belt and braces. */
    const tokenRules = (selector, scheme) =>
      selector +
      ' {\n' +
      Object.keys(TOKENS)
        .map((name) => '  ' + name + ': ' + TOKENS[name][scheme] + ' !important;')
        .join('\n') +
      '\n}';

    const TOKEN_CSS = tokenRules(':root, body', 'light') + '\n' + tokenRules('body[data-ds-dark-theme]', 'dark');

    /* ------------------------------------------------------------------ text */

    const DICT = {
      en: {
        'ui.label': 'Haibara pet',
        'ui.hint': 'Click to talk, drag to move, × hides me',
        'ui.hide': 'Hide pet',
        'ui.show': 'Show pet',
        'say.hint': "I'm Haibara. Click me to talk, drag me anywhere, and the × puts me away.",
        'say.greet': "Still here. Sitting with you keeps me awake, that's all.",
        'say.0': "Don't stare like that. It's distracting.",
        'say.1': "The data won't organise itself, you know.",
        'say.2': "The moon's oddly round tonight.",
        'say.3': 'Want me to write up the experiment log?',
        'say.4': 'A police case? Let the detective handle it.',
        'say.5': "Coffee again. You do like it bitter.",
        'say.6': "The organisation… I'm not ready to talk about that.",
        'say.7': 'Hm. Your code is cleaner than I expected.',
      },
      zh: {
        'ui.label': '灰原哀挂件',
        'ui.hint': '点一下说话，按住拖动换个位置，× 收起来',
        'ui.hide': '收起挂件',
        'ui.show': '叫回挂件',
        'say.hint': '我是灰原。点我说话，拖着能挪位置，× 能把我收起来。',
        'say.greet': '还在啊。我坐在这里，就当陪你熬一会儿。',
        'say.0': '……别一直盯着我看，会分心的。',
        'say.1': '数据不会自己整理好，你知道的吧。',
        'say.2': '今晚的月亮，圆得有点过分。',
        'say.3': '要我把实验记录写好吗？',
        'say.4': '警视厅的案子？交给那个侦探吧。',
        'say.5': '又是咖啡。你好像偏爱苦的。',
        'say.6': '组织的事……我还不太想谈。',
        'say.7': '嗯，代码写得比我想的干净。',
      },
      ja: {
        'ui.label': '灰原哀ウィジェット',
        'ui.hint': 'クリックでひとこと、ドラッグで移動、×で収納',
        'ui.hide': 'ウィジェットを隠す',
        'ui.show': 'ウィジェットを出す',
        'say.hint': '灰原よ。クリックで話す、ドラッグで移動。×で隠せるわ。',
        'say.greet': 'まだ起きてるの。そばにいるくらいなら付き合うわ。',
        'say.0': '……そんなに見つめないで。集中できないでしょ。',
        'say.1': 'データは勝手に片付いてくれないのよ。',
        'say.2': '今夜の月、少し丸すぎるわね。',
        'say.3': '実験記録、書いてあげましょうか。',
        'say.4': '警視庁の件？あの探偵に任せておけば。',
        'say.5': 'またコーヒー。苦いのが好きなのね。',
        'say.6': '組織のことは……まだ話したくない。',
        'say.7': 'ふうん。思ったより綺麗なコードじゃない。',
      },
    };

    const FALLBACK_T = (key) => {
      const hit = DICT.zh[key] || DICT.en[key];
      return typeof hit === 'string' ? hit : key;
    };

    /* ------------------------------------------------------------------- css */

    const CSS = `
:root {
  --hg-wallpaper: url("${WALLPAPER}");
  --hg-lav: 146, 120, 232;
  --hg-ink: 43, 34, 66;
  /* One glass recipe for every column: same fill, same blur, same divider, so
     sidebar, conversation and right rail read as a single pane over the key art
     instead of three different surfaces. */
  --hg-glass-hi: rgba(252, 249, 255, 0.44);
  --hg-glass-lo: rgba(239, 231, 255, 0.28);
  --hg-glass-blur: blur(26px) saturate(138%);
  --hg-glass-line: rgba(var(--hg-lav), 0.18);
}
body[data-ds-dark-theme] {
  --hg-glass-hi: rgba(58, 46, 92, 0.58);
  --hg-glass-lo: rgba(24, 17, 42, 0.42);
  --hg-glass-line: rgba(186, 172, 250, 0.16);
}

/* See TOKEN_CSS: keeps the glass palette alive when the theme service path has
   not run yet. The transparent app canvas is what lets the ::before key art show
   through instead of being covered by an opaque body fill. */
${TOKEN_CSS}
html, body { background-color: transparent !important; }

/* Wallpaper: two fixed layers under every column. ::before is the key art,
   ::after the lavender veil that keeps text readable on top of it. */
html { background-color: #0c0817; }
body::before, body::after { content: ''; position: fixed; inset: 0; pointer-events: none; }
body::before {
  z-index: -3;
  background-color: #0c0817;
  background-image: var(--hg-wallpaper);
  background-size: cover;
  /* Slightly right of centre: keeps the moonlit detail at the right edge and
     crops the expendable flat sky instead. */
  background-position: 64% 40%;
  background-repeat: no-repeat;
  /* Soft-focus the key art once, for the whole window. Every column then sits on
     the same backdrop, so no column needs its own backdrop-filter — which would
     otherwise trap fixed-position popovers inside the conversation column. */
  filter: blur(5px) saturate(1.16) brightness(1.1) contrast(1.06);
  transform: scale(1.04);
  transform-origin: center;
}
body::after {
  z-index: -2;
  background:
    radial-gradient(1100px 620px at 84% -8%, rgba(216, 205, 255, 0.5), transparent 62%),
    radial-gradient(860px 580px at 2% 104%, rgba(124, 58, 237, 0.3), transparent 64%),
    radial-gradient(520px 520px at 96% 92%, rgba(255, 214, 246, 0.22), transparent 70%),
    linear-gradient(180deg, rgba(247, 243, 255, 0.12), rgba(247, 243, 255, 0.12)),
    linear-gradient(180deg, rgba(255, 253, 255, 0.26), rgba(243, 238, 255, 0.14) 46%, rgba(232, 225, 255, 0.3));
}
body[data-ds-dark-theme]::after {
  background:
    radial-gradient(1100px 620px at 84% -8%, rgba(150, 120, 246, 0.34), transparent 62%),
    radial-gradient(860px 580px at 2% 104%, rgba(88, 54, 178, 0.32), transparent 64%),
    radial-gradient(520px 520px at 96% 92%, rgba(226, 170, 232, 0.16), transparent 70%),
    linear-gradient(180deg, rgba(14, 10, 26, 0.22), rgba(14, 10, 26, 0.22)),
    linear-gradient(180deg, rgba(12, 8, 24, 0.4), rgba(17, 12, 31, 0.28) 46%, rgba(10, 7, 20, 0.44));
}
/* Fine grain, so the large soft gradients do not band on Retina panels. */
html::after {
  content: '';
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  opacity: 0.05;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='160' height='160' filter='url(%23n)' opacity='0.55'/></svg>");
  background-size: 160px 160px;
}

/* Glass columns. The class names are build-hashed, so these selectors match on
   the stable local-name suffix; if a future build renames them the token layer
   above still carries the lavender translucency. */
[class*="sidebarCol"],
[class*="centerCol"],
[class*="rightbarCol"] {
  background-image: linear-gradient(180deg, var(--hg-glass-hi), var(--hg-glass-lo)) !important;
  background-color: transparent !important;
}
/* One hairline each side of the conversation column, never doubled. */
[class*="sidebarCol"] {
  border-right: 1px solid var(--hg-glass-line) !important;
  box-shadow: inset -1px 0 0 rgba(255, 255, 255, 0.28);
}
body[data-ds-dark-theme] [class*="sidebarCol"] { box-shadow: inset -1px 0 0 rgba(255, 255, 255, 0.06); }
[class*="centerCol"], [class*="rightbarCol"] { border-left: none !important; border-right: none !important; }
[class*="rightbarCol"] { border-left: 1px solid var(--hg-glass-line) !important; }
[class*="frame"] { background-color: transparent !important; }

/* The conversation area carries no surface of its own: the column's glass is the
   only material, so it matches the sidebar exactly. */
[data-conversation-region],
[data-chat-flow],
[data-sidebar-scrollport] {
  background: transparent !important;
  background-image: none !important;
}

/* Composer: the main sheet of glass. */
[data-composer-card] {
  border-radius: 20px !important;
  border: 1px solid rgba(255, 255, 255, 0.55) !important;
  background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.72), rgba(244, 238, 255, 0.58)) !important;
  background-color: transparent !important;
  /* No backdrop-filter here: the composer hosts fixed-position pickers, and a
     filtered ancestor would re-anchor them. The wallpaper is already soft. */
  box-shadow:
    0 22px 46px -26px rgba(74, 48, 158, 0.62),
    0 2px 10px -6px rgba(74, 48, 158, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.85) !important;
}
body[data-ds-dark-theme] [data-composer-card] {
  border-color: rgba(186, 172, 250, 0.28) !important;
  background-image: linear-gradient(180deg, rgba(58, 48, 90, 0.74), rgba(32, 24, 52, 0.66)) !important;
  box-shadow:
    0 22px 46px -24px rgba(6, 3, 16, 0.7),
    inset 0 1px 0 rgba(255, 255, 255, 0.1) !important;
}
[data-composer-seat] { background: transparent !important; }

/* Menus, popovers and dialogs pick up the same lavender glass. */
body {
  --dsw-menu-surface-fill: rgba(249, 246, 255, 0.86);
  /* Hover and selection fills are not part of the theme contract, but they are
     what makes the sidebar and the chat list feel like one surface: tint them
     lavender here so no neutral grey survives in either column. */
  --dsw-alias-interactive-bg-hover: rgba(146, 120, 232, 0.12);
  --dsw-alias-interactive-bg-hover-solid: rgba(238, 232, 255, 0.6);
  --dsw-alias-interactive-bg-active: rgba(146, 120, 232, 0.2);
  --dsw-alias-border-selected: rgba(124, 92, 214, 0.5);
  --dsw-alias-button-floating-fill: rgba(255, 255, 255, 0.76);
  --dsw-alias-button-floating-hover: rgba(255, 255, 255, 0.94);
  --dsw-alias-button-primary-fill: rgb(124, 92, 214);
  --dsw-alias-button-primary-hover: rgb(108, 78, 198);
  --dsw-specific-sidebar-glass-hover: rgba(255, 255, 255, 0.42);
  --dsw-specific-sidebar-glass-collapsed-hover: rgba(255, 255, 255, 0.34);
  --dsw-alias-scrollbar-hover-l1: rgba(146, 120, 232, 0.5);
  --dsw-alias-scrollbar-hover-l2: rgba(146, 120, 232, 0.62);
}
body[data-ds-dark-theme] {
  --dsw-menu-surface-fill: rgba(36, 28, 56, 0.92);
  --dsw-alias-interactive-bg-hover: rgba(172, 150, 255, 0.14);
  --dsw-alias-interactive-bg-hover-solid: rgba(58, 46, 92, 0.66);
  --dsw-alias-interactive-bg-active: rgba(172, 150, 255, 0.22);
  --dsw-alias-border-selected: rgba(186, 172, 250, 0.55);
  --dsw-alias-button-floating-fill: rgba(48, 40, 74, 0.82);
  --dsw-alias-button-floating-hover: rgba(64, 54, 96, 0.92);
  --dsw-alias-button-primary-fill: rgb(150, 124, 246);
  --dsw-alias-button-primary-hover: rgb(168, 146, 250);
  --dsw-specific-sidebar-glass-hover: rgba(64, 52, 100, 0.5);
  --dsw-specific-sidebar-glass-collapsed-hover: rgba(64, 52, 100, 0.42);
  --dsw-alias-scrollbar-hover-l1: rgba(186, 172, 250, 0.55);
  --dsw-alias-scrollbar-hover-l2: rgba(186, 172, 250, 0.68);
}

::selection { background: rgba(var(--hg-lav), 0.35); }
* { scrollbar-color: rgba(var(--hg-lav), 0.45) transparent; }
::-webkit-scrollbar { width: 10px; height: 10px; }
::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, rgba(var(--hg-lav), 0.5), rgba(var(--hg-lav), 0.28));
  border-radius: 999px;
  border: 2px solid transparent;
  background-clip: padding-box;
}
::-webkit-scrollbar-thumb:hover { background: rgba(var(--hg-lav), 0.62); background-clip: padding-box; }
::-webkit-scrollbar-track { background: transparent; }

/* ------------------------------------------------------------------ the pet */
.hg-root { position: absolute; inset: 0; pointer-events: none; }
.hg-stage { position: absolute; right: 22px; bottom: 14px; pointer-events: none; }

.hg-pet {
  position: relative;
  width: auto;
  /* The box is wider than the artwork; clicks land on the sprite only, so the
     composer underneath keeps its send button. */
  pointer-events: none;
  cursor: grab;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  transition: opacity 220ms ease, transform 220ms ease;
  will-change: transform;
}
.hg-pet[data-dragging='true'] { cursor: grabbing; }
.hg-pet[data-hidden='true'] { display: none; }

.hg-aura {
  position: absolute;
  left: 50%;
  bottom: 4px;
  width: 210px;
  height: 210px;
  transform: translateX(-50%);
  border-radius: 50%;
  background: radial-gradient(circle at 50% 45%, rgba(186, 168, 255, 0.55), rgba(186, 168, 255, 0.14) 58%, transparent 72%);
  filter: blur(14px);
  opacity: 0.75;
  transition: opacity 260ms ease;
  pointer-events: none;
}
.hg-pet[data-attentive='true'] .hg-aura { opacity: 1; }

.hg-body {
  position: relative;
  animation: hg-float 6.4s ease-in-out infinite;
  transform-origin: 50% 100%;
}
.hg-art {
  display: block;
  width: auto;
  height: min(300px, 36vh);
  max-width: 168px;
  filter: drop-shadow(0 14px 22px rgba(58, 36, 110, 0.35));
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), filter 240ms ease;
  -webkit-user-drag: none;
  pointer-events: auto;
  cursor: grab;
}
.hg-pet:hover .hg-art { transform: translateY(-5px) scale(1.035); filter: drop-shadow(0 20px 28px rgba(58, 36, 110, 0.42)) brightness(1.04); }
.hg-pet:focus-visible, .hg-chip:focus-visible {
  outline: 2px solid rgba(124, 92, 214, 0.9);
  outline-offset: 5px;
  border-radius: 14px;
}
body[data-ds-dark-theme] .hg-pet:focus-visible, body[data-ds-dark-theme] .hg-chip:focus-visible {
  outline-color: rgba(196, 182, 250, 0.95);
}
.hg-chip:focus-visible { border-radius: 50%; }
.hg-pet[data-attentive='true'] .hg-body { animation-duration: 4.2s; }

.hg-spark {
  position: absolute;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: radial-gradient(circle, #fff, rgba(214, 196, 255, 0.2));
  box-shadow: 0 0 10px 2px rgba(214, 196, 255, 0.7);
  opacity: 0;
  pointer-events: none;
  animation: hg-twinkle 4.6s ease-in-out infinite;
}
.hg-spark:nth-of-type(1) { left: 8%; top: 26%; animation-delay: 0.4s; }
.hg-spark:nth-of-type(2) { right: 4%; top: 14%; animation-delay: 1.9s; }

.hg-hide {
  position: absolute;
  top: 2px;
  right: 0;
  width: 22px;
  height: 22px;
  padding: 0;
  display: grid;
  place-items: center;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.65);
  background: rgba(255, 255, 255, 0.6);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  color: rgba(var(--hg-ink), 0.75);
  font: 600 13px/1 -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  cursor: pointer;
  opacity: 0;
  transform: scale(0.86);
  transition: opacity 160ms ease, transform 160ms ease, background 160ms ease;
  pointer-events: auto;
}
.hg-pet:hover .hg-hide, .hg-pet:focus-within .hg-hide, .hg-hide:focus-visible { opacity: 1; transform: scale(1); }
/* Touch and pen have no hover: keep the dismiss control findable. */
@media (hover: none) {
  .hg-hide { opacity: 0.82; transform: scale(1); }
}
.hg-hide:hover { background: rgba(255, 255, 255, 0.9); }
body[data-ds-dark-theme] .hg-hide {
  border-color: rgba(196, 182, 250, 0.35);
  background: rgba(46, 36, 72, 0.7);
  color: rgba(240, 234, 255, 0.85);
}

/* Speech bubble */
.hg-bubble {
  position: absolute;
  right: 6px;
  bottom: calc(100% - 12px);
  width: max-content;
  max-width: 214px;
  padding: 10px 13px;
  border-radius: 15px;
  border: 1px solid rgba(255, 255, 255, 0.7);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.94), rgba(246, 242, 255, 0.86));
  -webkit-backdrop-filter: blur(18px) saturate(140%);
  backdrop-filter: blur(18px) saturate(140%);
  box-shadow: 0 16px 34px -18px rgba(64, 40, 132, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.9);
  color: rgb(var(--hg-ink));
  font: 400 12.5px/1.55 -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans', 'Segoe UI', sans-serif;
  letter-spacing: 0.01em;
  pointer-events: none;
  animation: hg-bubble-in 260ms cubic-bezier(0.22, 1, 0.36, 1);
  transform-origin: 88% 100%;
}
.hg-bubble::after {
  content: '';
  position: absolute;
  right: 22px;
  bottom: -5px;
  width: 10px;
  height: 10px;
  transform: rotate(45deg);
  border-right: 1px solid rgba(255, 255, 255, 0.7);
  border-bottom: 1px solid rgba(255, 255, 255, 0.7);
  background: rgba(247, 243, 255, 0.9);
}
body[data-ds-dark-theme] .hg-bubble {
  border-color: rgba(190, 176, 250, 0.3);
  background: linear-gradient(180deg, rgba(54, 44, 84, 0.95), rgba(38, 30, 60, 0.92));
  color: rgb(238, 232, 255);
  box-shadow: 0 18px 36px -18px rgba(4, 2, 12, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.1);
}
body[data-ds-dark-theme] .hg-bubble::after {
  border-color: rgba(190, 176, 250, 0.3);
  background: rgba(44, 35, 68, 0.94);
}

/* Near the top edge the bubble would be clipped, so it opens downward instead. */
.hg-bubble--down {
  bottom: auto;
  top: calc(100% - 10px);
  transform-origin: 88% 0;
}
.hg-bubble--left {
  right: auto;
  left: 6px;
  transform-origin: 12% 100%;
}
.hg-bubble--left::after { right: auto; left: 24px; }
.hg-bubble--down.hg-bubble--left { transform-origin: 12% 0; }

.hg-bubble--down::after {
  bottom: auto;
  top: -5px;
  border-right: none;
  border-bottom: none;
  border-left: 1px solid rgba(255, 255, 255, 0.7);
  border-top: 1px solid rgba(255, 255, 255, 0.7);
}
body[data-ds-dark-theme] .hg-bubble--down::after {
  border-left-color: rgba(190, 176, 250, 0.3);
  border-top-color: rgba(190, 176, 250, 0.3);
  border-right-color: transparent;
  border-bottom-color: transparent;
}

/* Announced lines live in a stable region; the visible bubble is decoration. */
.hg-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

/* Restore chip, shown while the pet is hidden */
.hg-chip {
  position: absolute;
  right: 22px;
  bottom: 16px;
  width: 46px;
  height: 46px;
  padding: 0;
  border-radius: 50%;
  overflow: hidden;
  pointer-events: auto;
  cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.7);
  background: rgba(255, 255, 255, 0.55);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
  box-shadow: 0 10px 24px -14px rgba(64, 40, 132, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.8);
  transition: transform 180ms ease, box-shadow 180ms ease;
  animation: hg-bubble-in 240ms cubic-bezier(0.22, 1, 0.36, 1);
}
.hg-chip:hover { transform: translateY(-2px) scale(1.05); }
.hg-chip img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 4%;
  transform: scale(2.15);
  transform-origin: 50% 12%;
  pointer-events: none;
}
body[data-ds-dark-theme] .hg-chip {
  border-color: rgba(196, 182, 250, 0.32);
  background: rgba(46, 36, 72, 0.6);
}

@keyframes hg-float {
  0%, 100% { transform: translateY(0) rotate(-0.7deg); }
  50% { transform: translateY(-9px) rotate(0.8deg); }
}
@keyframes hg-twinkle {
  0%, 100% { opacity: 0; transform: scale(0.6); }
  45% { opacity: 0.9; transform: scale(1.15); }
  70% { opacity: 0.15; transform: scale(0.8); }
}
@keyframes hg-bubble-in {
  from { opacity: 0; transform: translateY(6px) scale(0.94); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

/* Brand mark: the portrait takes over the 24px seat the fish logo used to fill.
   A lavender rim keeps it inside the glass palette instead of floating on it. */
.hg-mark {
  display: block;
  border-radius: 50%;
  background-image: url("${AVATAR}");
  background-size: cover;
  background-position: 50% 42%;
  background-repeat: no-repeat;
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.78) inset,
    0 0 0 1px rgba(146, 120, 232, 0.4),
    0 1px 6px rgba(64, 40, 122, 0.24);
  transition: box-shadow 220ms ease, transform 220ms ease;
}
body[data-ds-dark-theme] .hg-mark {
  box-shadow:
    0 0 0 1px rgba(214, 204, 255, 0.4) inset,
    0 0 0 1px rgba(150, 126, 236, 0.58),
    0 1px 8px rgba(0, 0, 0, 0.46);
}

/* Flattened glass when the OS asks for less transparency (same contract the
   Harness shell honours on macOS). */
@media (prefers-reduced-transparency: reduce) {
  [class*="sidebarCol"], [class*="centerCol"], [data-composer-card] {
    -webkit-backdrop-filter: none !important;
    backdrop-filter: none !important;
  }
  /* The photo is the one thing left moving under the text, so calm it down. */
  body::before { opacity: 0.5; }
  [data-conversation-region] { background-color: rgba(250, 248, 255, 0.86) !important; background-image: none !important; }
  body[data-ds-dark-theme] [data-conversation-region] { background-color: rgba(24, 18, 40, 0.9) !important; }
  [class*="sidebarCol"] {
    background-image: none !important;
    background-color: rgba(246, 242, 255, 0.96) !important;
  }
  [data-composer-card] {
    background-image: none !important;
    background-color: rgba(252, 250, 255, 0.97) !important;
  }
  body[data-ds-dark-theme] [class*="sidebarCol"] { background-color: rgba(24, 18, 38, 0.96) !important; }
  body[data-ds-dark-theme] [data-composer-card] { background-color: rgba(38, 30, 58, 0.97) !important; }
  .hg-bubble, .hg-chip, .hg-hide { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
}

@media (prefers-reduced-motion: reduce) {
  .hg-body, .hg-spark { animation: none !important; }
  .hg-pet, .hg-art, .hg-bubble, .hg-chip, .hg-hide { transition: none !important; }
  .hg-bubble, .hg-chip { animation: none !important; }
}
@media (max-width: 720px) {
  .hg-stage { right: 10px; bottom: 8px; }
  .hg-art { height: min(210px, 30vh); max-width: 126px; }
  .hg-aura { width: 150px; height: 150px; }
  .hg-bubble { max-width: 168px; font-size: 12px; }
`;

/* --------------------------------------------------------------- storage */

    function readJson(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        if (!raw) return fallback;
        const value = JSON.parse(raw);
        return value && typeof value === 'object' ? value : fallback;
      } catch (error) {
        return fallback;
      }
    }

    function writeJson(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        /* A blocked storage API must not break the widget. */
      }
    }

    function readFlag(key) {
      try {
        return window.sessionStorage.getItem(key) === '1';
      } catch (error) {
        return true;
      }
    }

    function writeFlag(key) {
      try {
        window.sessionStorage.setItem(key, '1');
      } catch (error) {
        /* ignore */
      }
    }

    function sanitizePos(value) {
      const x = typeof value.x === 'number' && Number.isFinite(value.x) ? value.x : 0;
      const y = typeof value.y === 'number' && Number.isFinite(value.y) ? value.y : 0;
      return { x, y };
    }

    /* Smallest gap the pet keeps from the window edge. */
    const EDGE = 12;
    const BUBBLE_MS = 7000;
    const IDLE_MS = 150000;

    /* --------------------------------------------------------------- services */

    /*
     * Applies the palette through the theme service. `overrideTokens` keeps one
     * layer per source, so calling this again later replaces the layer instead of
     * stacking another one. It is called from apply() and again when the pet
     * mounts, because the shell can still be coming up when this half is applied
     * on a cold start — the CSS fallback covers the gap, this keeps the service
     * path honest.
     */
    function applyTheme(theme) {
      if (!theme || typeof theme.overrideTokens !== 'function') return () => {};
      try {
        const stop = theme.overrideTokens(THEME_SOURCE, TOKENS);
        return typeof stop === 'function' ? stop : () => {};
      } catch (error) {
        if (typeof console !== 'undefined') console.warn('[haibara-glass] theme tokens', error);
        return () => {};
      }
    }

    /* -------------------------------------------------------------- component */

    function HaibaraPet(props) {
      const t = props.t;
      const locale = props.locale;

      const [pos, setPos] = React.useState(() => sanitizePos(readJson(POS_KEY, { x: 0, y: 0 })));
      const [hidden, setHidden] = React.useState(() => readJson(HIDDEN_KEY, { hidden: false }).hidden === true);
      const [bubble, setBubble] = React.useState(null);
      const [spoken, setSpoken] = React.useState('');
      const [attentive, setAttentive] = React.useState(false);
      const [dragging, setDragging] = React.useState(false);
      const [chrome, setChrome] = React.useState({ lift: 0, shift: 0, below: false, left: false });

      const petRef = React.useRef(null);
      const posRef = React.useRef(pos);
      const timerRef = React.useRef(0);
      const bubbleIdRef = React.useRef(0);
      const dragRef = React.useRef(null);
      const [, forceRender] = React.useReducer((n) => n + 1, 0);

      posRef.current = pos;

      /* Re-render on locale switch so bubble texts and labels follow the UI. */
      React.useEffect(() => {
        if (!locale || typeof locale.subscribe !== 'function') return undefined;
        return locale.subscribe(() => forceRender());
      }, [locale]);

      /* The pet only mounts once the shell is up, so the theme service is
         guaranteed to be there by now: re-apply the palette here (and once more
         shortly after, in case the theme finishes loading its own tokens late).
         This is the cold-start repair for the white main view. */
      React.useEffect(() => {
        const themeNow = () => applyTheme(typeof props.theme === 'function' ? props.theme() : props.theme);
        themeNow();
        /* A cold start can register the theme service after the first paint, and
           a very slow boot can even swap the token layer again once it settles.
           Retry on a short schedule instead of guessing a single delay; the
           disposer of each attempt replaces the previous layer. */
        const timers = [400, 1200, 3000, 6000].map((delay) => window.setTimeout(themeNow, delay));
        return () => timers.forEach((id) => window.clearTimeout(id));
      }, []);

      /* The bubble is decorative, so only deliberate lines are announced. */
      const say = React.useCallback((text, announce) => {
        if (!text) return;
        bubbleIdRef.current += 1;
        setBubble({ id: bubbleIdRef.current, text });
        if (announce) setSpoken(text);
        window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => setBubble(null), BUBBLE_MS);
      }, []);

      const sayRandom = React.useCallback(() => {
        const index = Math.floor(Math.random() * LINE_COUNT);
        say(t('say.' + index), true);
      }, [say, t]);

      /* First visit of the session: teach the two gestures instead of only
         playing a line, because a silent sprite reads as decoration. */
      React.useEffect(() => {
        if (readFlag(GREET_KEY)) return undefined;
        writeFlag(GREET_KEY);
        const id = window.setTimeout(() => say(t('say.hint'), true), 1400);
        return () => window.clearTimeout(id);
        /* Pinned to the first mount: the greeting is per session, not per render. */
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, []);

      const bubbleVisibleRef = React.useRef(false);
      bubbleVisibleRef.current = bubble !== null;

      /* Idle remarks stay rare and silent for screen readers, so a long session
         does not turn into an interruption. */
      React.useEffect(() => {
        if (hidden) return undefined;
        const id = window.setInterval(() => {
          if (document.visibilityState !== 'visible') return;
          if (bubbleVisibleRef.current) return;
          say(t('say.' + Math.floor(Math.random() * LINE_COUNT)), false);
        }, IDLE_MS);
        return () => window.clearInterval(id);
      }, [hidden, say, t]);

      /* Listen along with the composer: leaning closer reads as attention. */
      React.useEffect(() => {
        function inComposer(target) {
          return !!(target && target.closest && target.closest('[data-composer-input]'));
        }
        function onFocusIn(event) {
          if (inComposer(event.target)) setAttentive(true);
        }
        function onFocusOut(event) {
          if (inComposer(event.target)) setAttentive(false);
        }
        document.addEventListener('focusin', onFocusIn, true);
        document.addEventListener('focusout', onFocusOut, true);
        return () => {
          document.removeEventListener('focusin', onFocusIn, true);
          document.removeEventListener('focusout', onFocusOut, true);
        };
      }, []);

      /* Movement limits expressed in offset space, measured from the live box. */
      const limits = React.useCallback((width, height) => {
        const pet = petRef.current;
        if (!pet) return null;
        const box = pet.getBoundingClientRect();
        const baseLeft = box.left - posRef.current.x;
        const baseTop = box.top - posRef.current.y;
        return {
          minX: EDGE - baseLeft,
          maxX: window.innerWidth - EDGE - width - baseLeft,
          minY: EDGE - baseTop,
          maxY: window.innerHeight - EDGE - height - baseTop,
        };
      }, []);

      const clamp = React.useCallback(
        (value, low, high) => Math.min(Math.max(low, value), Math.max(low, high)),
        [],
      );

      /* One layout pass: pull a stale saved offset back into the window, lift
         the pet over the composer card, and step aside for the whale widget. */
      const measure = React.useCallback(() => {
        const pet = petRef.current;
        if (!pet) return;
        const box = pet.getBoundingClientRect();
        if (box.width < 2 || box.height < 2) return;

        const lim = limits(box.width, box.height);
        if (!lim) return;

        const nextX = clamp(posRef.current.x, lim.minX, lim.maxX);
        const nextY = clamp(posRef.current.y, lim.minY, lim.maxY);
        const moved = nextX !== posRef.current.x || nextY !== posRef.current.y;
        if (moved) {
          const next = { x: nextX, y: nextY };
          writeJson(POS_KEY, next);
          setPos(next);
        }

        const petBottom = box.bottom + (nextY - posRef.current.y);
        const petLeft = box.left + (nextX - posRef.current.x);

        let lift = 0;
        const composer = document.querySelector('[data-composer-card]');
        if (composer) {
          const card = composer.getBoundingClientRect();
          const overlapsX = card.right > petLeft + 6;
          if (card.height > 0 && overlapsX && card.top < petBottom) {
            lift = Math.min(Math.round(window.innerHeight * 0.34), Math.max(0, Math.round(petBottom - card.top + 10)));
          }
        }

        /* dsh-whale-widget pins its own companion to the same corner. */
        let shift = 0;
        const whale = document.querySelector('.dshwv-root');
        if (whale) {
          const rect = whale.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) shift = Math.min(280, Math.round(rect.width) + 8);
        }

        const next = {
          lift,
          shift,
          below: box.top < 190,
          left: petLeft + box.width / 2 < window.innerWidth / 2,
        };
        setChrome((current) =>
          current.lift === next.lift && current.shift === next.shift && current.below === next.below && current.left === next.left
            ? current
            : next,
        );
      }, [clamp, limits]);

      /* Clamp on mount (a saved offset may predate a smaller window) and after
         every change that can move the box. */
      React.useEffect(() => {
        const raf = window.requestAnimationFrame(measure);
        return () => window.cancelAnimationFrame(raf);
      }, [measure, pos, hidden, bubble]);

      React.useEffect(() => {
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
      }, [measure]);

      React.useEffect(() => () => window.clearTimeout(timerRef.current), []);

      /* Drag along the edge; a press that does not move counts as a click. */
      function onPointerDown(event) {
        if (event.button !== undefined && event.button !== 0) return;
        const el = petRef.current;
        if (!el) return;
        const lim = limits(el.offsetWidth, el.offsetHeight);
        dragRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          base: { ...posRef.current },
          moved: false,
          lim,
        };
        setDragging(true);
        try {
          el.setPointerCapture(event.pointerId);
        } catch (error) {
          /* Pointer capture is best-effort. */
        }
      }

      function onPointerMove(event) {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        const dx = event.clientX - drag.startX;
        const dy = event.clientY - drag.startY;
        if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
        if (!drag.moved || !drag.lim) return;
        setPos({
          x: clamp(drag.base.x + dx, drag.lim.minX, drag.lim.maxX),
          y: clamp(drag.base.y + dy, drag.lim.minY, drag.lim.maxY),
        });
      }

      function endDrag(event) {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        dragRef.current = null;
        setDragging(false);
        try {
          if (petRef.current) petRef.current.releasePointerCapture(event.pointerId);
        } catch (error) {
          /* ignore */
        }
        if (drag.moved) {
          writeJson(POS_KEY, posRef.current);
          measure();
        } else if (event.type === 'pointerup') {
          sayRandom();
        }
      }

      function hidePet() {
        setHidden(true);
        writeJson(HIDDEN_KEY, { hidden: true });
        setBubble(null);
      }

      function showPet() {
        setHidden(false);
        writeJson(HIDDEN_KEY, { hidden: false });
      }

      const stageStyle = {
        transform: 'translate3d(' + pos.x + 'px,' + pos.y + 'px,0)',
        right: 22 + chrome.shift + 'px',
        bottom: 14 + chrome.lift + 'px',
      };

      const bubbleClass = 'hg-bubble' + (chrome.below ? ' hg-bubble--down' : '') + (chrome.left ? ' hg-bubble--left' : '');

      return h(
        'div',
        { className: 'hg-root' },
        h('style', { 'data-hg-build': BUILD, dangerouslySetInnerHTML: { __html: CSS } }),
        /* A stable polite region: only deliberate lines are written into it. */
        h(
          'span',
          { className: 'hg-sr', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' },
          spoken,
        ),
        h(
          'div',
          { className: 'hg-stage', style: stageStyle },
          h(
            'div',
            {
              className: 'hg-pet',
              ref: petRef,
              'data-hidden': hidden ? 'true' : 'false',
              'data-dragging': dragging ? 'true' : 'false',
              'data-attentive': attentive ? 'true' : 'false',
              role: 'button',
              tabIndex: 0,
              title: t('ui.hint'),
              'aria-label': t('ui.label'),
              onPointerDown,
              onPointerMove,
              onPointerUp: endDrag,
              onPointerCancel: endDrag,
              onKeyDown(event) {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  sayRandom();
                }
              },
            },
            h('span', { className: 'hg-spark' }),
            h('span', { className: 'hg-spark' }),
            h('div', { className: 'hg-aura' }),
            h(
              'div',
              { className: 'hg-body' },
              h('img', {
                className: 'hg-art',
                src: PET,
                alt: '',
                draggable: false,
                onDragStart(event) {
                  event.preventDefault();
                },
              }),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'hg-hide',
                title: t('ui.hide'),
                'aria-label': t('ui.hide'),
                onPointerDown(event) {
                  event.stopPropagation();
                },
                onClick(event) {
                  event.stopPropagation();
                  hidePet();
                },
              },
              '×',
            ),
            bubble
              ? h(
                  'div',
                  { className: bubbleClass, key: bubble.id, 'aria-hidden': 'true' },
                  bubble.text,
                )
              : null,
          ),
          hidden
            ? h(
                'button',
                {
                  type: 'button',
                  className: 'hg-chip',
                  title: t('ui.show'),
                  'aria-label': t('ui.show'),
                  onClick: showPet,
                },
                h('img', { src: PET, alt: '', draggable: false }),
              )
            : null,
        ),
      );
    }

    /* ------------------------------------------------------------- brand mark */

    /*
     * `sidebar.brand.mark` is a single-slot seat: the Harness renders whichever
     * registration wins and keeps the shipped fish logo as the fallback. The
     * component is handed the owner props — `size` — so it follows the expanded
     * brand row and the collapsed rail without any layout logic of its own.
     */
    function HaibaraBrandMark(props) {
      const size = typeof props.size === 'number' && props.size > 0 ? props.size : 24;
      return h('span', {
        className: 'hg-mark',
        'aria-hidden': 'true',
        style: { width: size + 'px', height: size + 'px' },
      });
    }

    /* ------------------------------------------------------------------ half */

    return {
      inject: ['slots'],
      apply(ctx) {
        if (typeof console !== 'undefined') console.info('[haibara-glass] build ' + BUILD);
        /* Resolved again at call time: on a cold start the service may not be
           registered yet when this half is applied. */
        const resolveTheme = () => (typeof ctx.get === 'function' ? ctx.get('theme') : ctx.theme);
        const theme = resolveTheme();
        if (theme && typeof theme.overrideTokens === 'function') {
          /* One layer per source; the bundle id names its origin for inspection. */
          ctx.effect(() => applyTheme(theme));
        }

        const locale = typeof ctx.get === 'function' ? ctx.get('locale') : ctx.locale;
        if (locale && typeof locale.register === 'function') {
          Object.keys(DICT).forEach((id) => {
            ctx.effect(() => locale.register(NS, id, DICT[id]));
          });
        }

        const t = locale && typeof locale.bind === 'function' ? locale.bind(NS) : FALLBACK_T;

        ctx.slots.inject('shell.overlay', () =>
          ctx.slots.register(
            {
              name: 'shell.overlay',
              id: 'haibara-glass.pet',
              order: -5,
              label: () => t('ui.label'),
            },
            (slotProps) => h(HaibaraPet, { ...slotProps, t, locale, theme: resolveTheme }),
          ),
        );

        /* Takes the brand seat away from the shipped fish logo.
           A single cell keeps one registration per priority and renders the
           LOWEST, so the shipped fish (priority 0) is shadowed by sitting below
           it; the seat refuses a second entry at the same rank. Guarded because
           a rejection here would otherwise roll back the whole client half,
           pet included. */
        try {
          ctx.slots.inject('sidebar.brand.mark', () =>
            ctx.slots.register(
              { name: 'sidebar.brand.mark', priority: -10 },
              HaibaraBrandMark,
            ),
          );
        } catch (error) {
          if (typeof console !== 'undefined') console.warn('[haibara-glass] brand mark', error);
        }
      },
    };
  },
});