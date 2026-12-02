/*!
 * icons.js: the prototype's icons. One stroke family, 1.5 px beside words.
 *
 * Two sets on one 24-unit grid, with round caps and joins and the same line:
 *   - lucide's drawings, copied unchanged from lucide-static 1.84.0 (https://lucide.dev), under lucide's own names;
 *   - smaltfl's product glyphs, drawn for this prototype and named "s-…": the states of a day, what a hold and a
 *     decision leave, and what a node on the pipeline is. They read at 14 px and are told apart without colour.
 *
 * Use
 *   icon('search')                                        an SVG string: 16 px, a 1.5 px line
 *   icon('s-paused', { size: 14 })                        a product glyph at 14 px
 *   icon('calendar', { size: 20, stroke: 1.5, cls: 'lead' })
 *   el.innerHTML = icon('s-unusual', { size: 14 }) + ' Unusual'      a glyph and its word, never colour alone
 *
 * icon(name, { size = 16, stroke = 1.5, cls = '' } = {}) returns '<svg …>…</svg>': viewBox 0 0 24 24, fill none,
 * stroke currentColor, round caps and joins, aria-hidden="true", focusable="false", class "ico ico-<name> <cls>".
 *   size     px: the icon's width and height.
 *   stroke   px on screen, whatever the size. The stroke-width written is stroke × 24 / size, so a 14 px glyph and
 *            a 24 px icon carry the same 1.5 px line beside the same words.
 *   cls      more class names.
 * An icon takes the colour of the text around it. It says nothing to a screen reader: the word beside it does, and a
 * button that shows an icon alone needs its own aria-label. Beside words, lay it out with flex and a gap
 * (.ico { flex: none }); in running text, give it vertical-align: -0.15em.
 *
 * window.ICONS is { name: '<inner svg markup>' }: Object.keys(ICONS) are the names. lucide knows some of these
 * drawings by another name too (help-circle is also circle-help): icon() takes either (icon.aliases, icon.has).
 * icon.state gives the glyph for each of the data file's outcome keys: icon(icon.state[day.outcome], { size: 14 }).
 * A name this file doesn't have draws a dashed square and logs an error once, so it shows in a screenshot's report.
 * To add a lucide icon, copy what is inside the <svg> of lucide-static's icons/<name>.svg as a new line below.
 * The solid parts of a product glyph carry fill="currentColor": a style rule that sets fill on an icon's children
 * would undo them. icons.html beside the js folder lays every icon out, light and dark, and says whether each draws.
 *
 * Licence
 * The product glyphs ("s-…") are smaltfl's own. Every other drawing is lucide's, copied unchanged:
 *
 *   ISC License
 *
 *   Copyright (c) 2026 Lucide Icons and Contributors
 *
 *   Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby
 *   granted, provided that the above copyright notice and this permission notice appear in all copies.
 *
 *   THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING
 *   ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL,
 *   DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS,
 *   WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE
 *   USE OR PERFORMANCE OF THIS SOFTWARE.
 *
 * Of the icons here, lucide's licence lists these as derived from the Feather project, under the MIT licence:
 *   table-2, search, command, plus, chevron-down, chevron-right, chevron-left, arrow-right, arrow-up-right, x,
 *   more-horizontal, moon, help-circle, calendar, clock, database, link, check, circle, alert-triangle, alert-circle,
 *   info, download, upload, lock, zoom-in, zoom-out, external-link, server, arrow-left, arrow-up, arrow-down,
 *   chevron-up, corner-down-left, corner-down-right, minus, panel-left, maximize.
 *
 *   The MIT License (MIT)
 *
 *   Copyright (c) 2013-present Cole Bemis
 *
 *   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
 *   documentation files (the "Software"), to deal in the Software without restriction, including without limitation
 *   the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and
 *   to permit persons to whom the Software is furnished to do so, subject to the following conditions:
 *
 *   The above copyright notice and this permission notice shall be included in all copies or substantial portions of
 *   the Software.
 *
 *   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO
 *   THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 *   AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF
 *   CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
 *   IN THE SOFTWARE.
 */
(function (root) {
  'use strict';

  const ICONS = {
    // ── lucide · navigation and shell ──
    'layout-dashboard':   '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
    'workflow':           '<rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/>',
    'network':            '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>',
    'share-2':            '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
    'table-2':            '<path d="M3 9h18"/><path d="M9 3v18"/><rect x="3" y="3" width="18" height="18" rx="2"/>',
    'shield':             '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    'scroll-text':        '<path d="M15 12h-5"/><path d="M15 8h-5"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/><path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"/>',
    'search':             '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
    'command':            '<path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3"/>',
    'plus':               '<path d="M5 12h14"/><path d="M12 5v14"/>',
    'chevron-down':       '<path d="m6 9 6 6 6-6"/>',
    'chevron-right':      '<path d="m9 18 6-6-6-6"/>',
    'chevron-left':       '<path d="m15 18-6-6 6-6"/>',
    'arrow-right':        '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'arrow-up-right':     '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    'x':                  '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'more-horizontal':    '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    'panel-right':        '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M15 3v18"/>',
    'sun':                '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    'moon':               '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>',
    'user':               '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    'users':              '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>',
    'settings-2':         '<path d="M14 17H5"/><path d="M19 7h-9"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
    'help-circle':        '<circle cx="12" cy="12" r="10"/><path d="M9 9.5a3 2.5 0 016 0c0 2-2 2-3 3.5"/><path d="M12 17h.01"/>',
    'bell':               '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',

    // ── lucide · time ──
    'calendar':           '<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/>',
    'calendar-days':      '<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M8 13h.01"/><path d="M12 13h.01"/><path d="M16 13h.01"/><path d="M8 17h.01"/><path d="M12 17h.01"/><path d="M16 17h.01"/>',
    'clock':              '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    'history':            '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    'hourglass':          '<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/>',
    'timer':              '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
    'rotate-ccw':         '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    'play':               '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
    'pause':              '<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>',
    'skip-forward':       '<path d="M21 4v16"/><path d="M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"/>',
    'skip-back':          '<path d="M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z"/><path d="M3 20V4"/>',

    // ── lucide · data ──
    'file':               '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/>',
    'file-text':          '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    'file-spreadsheet':   '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M8 13h2"/><path d="M14 13h2"/><path d="M8 17h2"/><path d="M14 17h2"/>',
    'file-up':            '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M12 12v6"/><path d="m15 15-3-3-3 3"/>',
    'folder':             '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    'folder-open':        '<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
    'database':           '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',
    'table':              '<path d="M12 3v18"/><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/>',
    'rows-3':             '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M21 9H3"/><path d="M21 15H3"/>',
    'columns-3':          '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="M15 3v18"/>',
    'key-round':          '<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>',
    'link':               '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    'git-branch':         '<path d="M15 6a9 9 0 0 0-9 9V3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/>',
    'git-compare':        '<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><path d="M11 18H8a2 2 0 0 1-2-2V9"/>',
    'layers':             '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',
    'box':                '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    'package':            '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/>',
    'filter':             '<path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"/>',
    'list-filter':        '<path d="M2 5h20"/><path d="M6 12h12"/><path d="M9 19h6"/>',
    'bar-chart-3':        '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    'line-chart':         '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="m19 9-5 5-4-4-3 3"/>',
    'trending-up':        '<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',
    'trending-down':      '<path d="M16 17h6v-6"/><path d="m22 17-8.5-8.5-5 5L2 7"/>',
    'activity':           '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    'gauge':              '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    'scan-search':        '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/><path d="m16 16-1.9-1.9"/>',

    // ── lucide · actions ──
    'check':              '<path d="M20 6 9 17l-5-5"/>',
    'check-circle-2':     '<circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/>',
    'circle':             '<circle cx="12" cy="12" r="10"/>',
    'circle-dot':         '<circle cx="12" cy="12" r="1"/><circle cx="12" cy="12" r="10"/>',
    'alert-triangle':     '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    'alert-circle':       '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
    'info':               '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    'eye':                '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
    'pencil':             '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
    'copy':               '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    'image':              '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    'send':               '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
    'download':           '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
    'upload':             '<path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>',
    'save':               '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/>',
    'undo-2':             '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>',
    'wand-2':             '<path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72"/><path d="m14 7 3 3"/><path d="M5 6v4"/><path d="M19 14v4"/><path d="M10 2v2"/><path d="M7 8H3"/><path d="M21 16h-4"/><path d="M11 3H9"/>',
    'sparkles':           '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>',
    'message-square':     '<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/>',
    'flag':               '<path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/>',
    'lock':               '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    'unlock':             '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
    'zoom-in':            '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/>',
    'zoom-out':           '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="8" x2="14" y1="11" y2="11"/>',
    'maximize-2':         '<path d="M15 3h6v6"/><path d="m21 3-7 7"/><path d="m3 21 7-7"/><path d="M9 21H3v-6"/>',
    'mouse-pointer-2':    '<path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z"/>',
    'grip-vertical':      '<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>',
    'external-link':      '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    'list-checks':        '<path d="M13 5h8"/><path d="M13 12h8"/><path d="M13 19h8"/><path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/>',
    'ruler':              '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>',
    'sliders-horizontal': '<path d="M10 5H3"/><path d="M12 19H3"/><path d="M14 3v4"/><path d="M16 17v4"/><path d="M21 12h-9"/><path d="M21 19h-5"/><path d="M21 5h-7"/><path d="M8 10v4"/><path d="M8 12H3"/>',
    'building-2':         '<path d="M10 12h4"/><path d="M10 8h4"/><path d="M14 21v-3a2 2 0 0 0-4 0v3"/><path d="M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2"/><path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/>',
    'server':             '<rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/>',
    'app-window':         '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M10 4v4"/><path d="M2 8h20"/><path d="M6 4v4"/>',
    'badge-check':        '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m16 9-5.5 5.5L8 12"/>',

    // ── lucide · also here, beyond the list first asked for ──
    'menu':               '<path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/>',
    'arrow-left':         '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    'arrow-up':           '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    'arrow-down':         '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    'chevron-up':         '<path d="m18 15-6-6-6 6"/>',
    'chevrons-up-down':   '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>',
    'corner-down-left':   '<path d="M20 4v7a4 4 0 0 1-4 4H4"/><path d="m9 10-5 5 5 5"/>',
    'corner-down-right':  '<path d="m15 10 5 5-5 5"/><path d="M4 4v7a4 4 0 0 0 4 4h12"/>',
    'minus':              '<path d="M5 12h14"/>',
    'panel-left':         '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>',
    'maximize':           '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
    'presentation':       '<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>',
    'refresh-cw':         '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    'rotate-cw':          '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
    'files':              '<path d="M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8"/><path d="M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z"/><path d="M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1"/>',
    'notebook-text':      '<path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9.5 8h5"/><path d="M9.5 12H16"/><path d="M9.5 16H14"/>',
    'shapes':             '<path d="M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z"/><rect x="3" y="14" width="7" height="7" rx="1"/><circle cx="17.5" cy="17.5" r="3.5"/>',
    'scale':              '<path d="M12 3v18"/><path d="m19 8 3 8a5 5 0 0 1-6 0zV7"/><path d="M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1"/><path d="m5 8 3 8a5 5 0 0 1-6 0zV7"/><path d="M7 21h10"/>',
    'shield-check':       '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',

    // ── smaltfl's product glyphs: drawn by hand, one meaning each ──

    // · The states of a day (the words: Normal, Unusual, Paused, Decided, Not published, Not judged)
    // a check
    's-normal':           '<path d="M4.5 12l5 5 10-10"/>',
    // a triangle with a mark
    's-unusual':          '<path d="M10.61 3.81A1.6 1.6 0 0 1 13.39 3.81L21.62 18.1A1.6 1.6 0 0 1 20.23 20.5L3.77 20.5A1.6 1.6 0 0 1 2.38 18.1Z"/><path d="M12 9.25v4"/><path d="M12 16.75h.01"/>',
    // two upright bars, solid: the one state drawn heavy
    's-paused':           '<rect x="6" y="4.5" width="4.5" height="15" rx="1.25" fill="currentColor" stroke="none"/><rect x="13.5" y="4.5" width="4.5" height="15" rx="1.25" fill="currentColor" stroke="none"/>',
    // a box, ticked: a person decided, and the day went out
    's-decided':          '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7.25 12.25l3.25 3.5 6.25-7.25"/>',
    // the same box, crossed: decided, and the day did not go out
    's-notpublished':     '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 8l8 8M16 8l-8 8"/>',
    // a dotted circle: nothing yet to judge the day against
    's-notjudged':        '<path d="M11.42 2.52A9.5 9.5 0 0 1 12.58 2.52M18.29 4.88A9.5 9.5 0 0 1 19.12 5.71M21.48 11.42A9.5 9.5 0 0 1 21.48 12.58M19.12 18.29A9.5 9.5 0 0 1 18.29 19.12M12.58 21.48A9.5 9.5 0 0 1 11.42 21.48M5.71 19.12A9.5 9.5 0 0 1 4.88 18.29M2.52 12.58A9.5 9.5 0 0 1 2.52 11.42M4.88 5.71A9.5 9.5 0 0 1 5.71 4.88"/>',

    // · What a hold and a decision leave
    // an hourglass, the sand run down: an output kept back until the hold above it is decided
    's-waiting':          '<path d="M6.5 4h11L6.5 20h11z"/><path d="M12 12l5.5 8h-11z" fill="currentColor"/>',
    // a box half filled: rows from another day stand in for the day's
    's-filled':           '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7z" fill="currentColor"/>',
    // a box hatched: readers keep another day
    's-kept':             '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3.5 12.5l9-9M4.5 19.5l15-15M11.5 20.5l9-9"/>',

    // · What a node on the pipeline is
    // a page, its corner folded: a file that arrives
    's-file':             '<path d="M5 4.6A1.6 1.6 0 0 1 6.6 3L13.25 3A.6 .6 0 0 1 13.68 3.18L18.82 8.32A.6 .6 0 0 1 19 8.75L19 19.4A1.6 1.6 0 0 1 17.4 21L6.6 21A1.6 1.6 0 0 1 5 19.4Z"/><path d="M13.5 3.4v5.1h5.1"/>',
    // a prompt: a step, a notebook cell that builds something
    's-step':             '<path d="M4.5 6.5l6 5.5-6 5.5"/><path d="M13 17.5h6.5"/>',
    // a table: an output, what people read
    's-output':           '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M9.5 5v14"/>',
    // a box with a smaller box inside, its corners rounder than a decision's box: a flow, entered to see its own
    's-flow':             '<rect x="3" y="3" width="18" height="18" rx="5"/><rect x="8.5" y="8.5" width="7" height="7" rx="1.5"/>',
    // a diamond: a gate, where checks judge what passes
    's-gate':             '<path d="M10.94 2.96A1.5 1.5 0 0 1 13.06 2.96L21.04 10.94A1.5 1.5 0 0 1 21.04 13.06L13.06 21.04A1.5 1.5 0 0 1 10.94 21.04L2.96 13.06A1.5 1.5 0 0 1 2.96 10.94Z"/>',

    // · On a calendar or a strip of days
    // a ring with a dot
    's-today':            '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/>',
  };

  // lucide's other names for drawings above, in lucide-static 1.84.0: icon() takes either.
  const ALIASES = {
    'building-complex': 'building-2', 'chart-column': 'bar-chart-3', 'chart-line': 'line-chart',
    'circle-alert': 'alert-circle', 'circle-check': 'check-circle-2', 'circle-exclamation-point': 'alert-circle',
    'circle-help': 'help-circle', 'circle-question-mark': 'help-circle', 'clock-4': 'clock',
    'ellipsis': 'more-horizontal', 'funnel': 'filter', 'layers-3': 'layers', 'lock-open': 'unlock',
    'panels-left-right': 'columns-3', 'panels-top-bottom': 'rows-3', 'rotate-ccw-clock': 'history',
    'sidebar': 'panel-left', 'stars': 'sparkles', 'triangle-alert': 'alert-triangle',
    'triangle-exclamation-point': 'alert-triangle', 'verified': 'badge-check', 'wand-sparkles': 'wand-2',
  };

  // What an unknown name draws: a dashed square, nothing a real icon looks like.
  const MISSING = '<rect x="4" y="4" width="16" height="16" rx="2" stroke-dasharray="2.5 3.5"/>';
  const warned = new Set();
  const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  function icon(name, opts) {
    const { size = 16, stroke = 1.5, cls = '' } = typeof opts === 'number' ? { size: opts } : opts || {};
    const key = own(ICONS, name) ? name : own(ALIASES, name) ? ALIASES[name] : '';
    if (!key && !warned.has(name)) { warned.add(name); console.error('icons.js: no icon named "' + name + '"'); }
    const px = Number.isFinite(+size) && +size > 0 ? +size : 16;
    const line = Math.round(((Number.isFinite(+stroke) ? +stroke : 1.5) * 24 / px) * 1000) / 1000;
    return '<svg class="ico ico-' + attr(key || 'missing') + (cls ? ' ' + attr(cls) : '') + '" width="' + px + '" height="' + px +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + line +
      '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (key ? ICONS[key] : MISSING) + '</svg>';
  }
  icon.aliases = ALIASES;
  icon.has = (name) => own(ICONS, name) || own(ALIASES, name);
  // The data file's key for a day's outcome (data.js, words.outcome), and the glyph that state is drawn with. The data
  // says "waiting" where the word is Paused and "kept" where it is Not published, and "s-waiting" and "s-kept" are
  // other glyphs: icon('s-' + key) would draw the wrong one for both. A day that failed has no glyph here.
  icon.state = Object.freeze({ normal: 's-normal', unusual: 's-unusual', waiting: 's-paused', decided: 's-decided', kept: 's-notpublished', unjudged: 's-notjudged' });

  root.ICONS = ICONS;
  root.icon = icon;
  // In Node (a test, a script that counts words), require() gives the same two.
  if (typeof module === 'object' && module && module.exports) module.exports = { ICONS, icon };
})(typeof window !== 'undefined' ? window : globalThis);
