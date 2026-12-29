// MuUI 24 px icons · base paths adapted from ui-shell/src/Icon.tsx, followed by interface additions.
(function defineMuIcons() {
  const shapes = {
    'code': '<path d="m8 9-4 3 4 3"/><path d="m16 9 4 3-4 3"/><path d="m14 5-4 14"/>',
    'terminal': '<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="m6.5 9 3 3-3 3M12 15.5h5"/>',
    'file-text': '<path d="M6 2.5h8l4 4V21H6a2 2 0 0 1-2-2V4.5a2 2 0 0 1 2-2Z"/><path d="M14 2.5V7h4M8 11h7M8 15h7"/>',
    'flask': '<path d="M9 3h6M10 3v7l-5.7 8.6A2 2 0 0 0 6 21h12a2 2 0 0 0 1.7-2.4L14 10V3M7.5 16h9"/>',
    'globe': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-2.5 2.4-3.7 5.4-3.7 9s1.2 6.6 3.7 9M12 3c2.5 2.4 3.7 5.4 3.7 9s-1.2 6.6-3.7 9"/>',
    'database': '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    'design': '<path d="M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 0-4H13a2 2 0 0 1 0-4h4A4 4 0 0 0 21 9c0-3.3-4-6-9-6Z"/><circle cx="7.5" cy="10" r="1"/><circle cx="9.5" cy="6.8" r="1"/>',
    'work': '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 9h6M9 13h6M9 17h4"/>',
    'media': '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8" cy="10" r="1.3"/><path d="m4 17 5-4 3 3 3-3 5 4"/>',
    'search': '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>',
    'file-search': '<path d="M10.5 21H6a2 2 0 0 1-2-2V4.5a2 2 0 0 1 2-2h8l4 4v4"/><path d="M14 2.5V7h4"/><circle cx="16" cy="16" r="3.2"/><path d="m18.4 18.4 2.6 2.6"/>',
    'text-search': '<path d="M4 6h16M4 11.5h7.5M4 17h6.5"/><circle cx="16.2" cy="15.2" r="3.2"/><path d="m18.6 17.6 2.4 2.4"/>',
    'minus': '<path d="M5 12h14"/>',
    'plus': '<path d="M12 5v14M5 12h14"/>',
    'paperclip': '<path d="m20 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l9-9a3.8 3.8 0 0 1 5.4 5.4l-9 9a2.1 2.1 0 0 1-3-3l8.2-8.2"/>',
    'send': '<path d="m4 4 17 8-17 8 3-8-3-8Z"/><path d="M7 12h14"/>',
    'arrow-up': '<path d="M12 19V5M6 11l6-6 6 6"/>',
    'stop': '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
    'settings': '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.3.9a7 7 0 0 0-1.7-1l-.4-2.5h-4l-.4 2.5a7 7 0 0 0-1.7 1l-2.3-.9-2 3.4 2 1.5a7 7 0 0 0 0 2l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 1.7 1l.4 2.5h4l.4-2.5a7 7 0 0 0 1.7-1l2.3.9 2-3.4-2-1.5c.1-.3.1-.7.1-1Z"/>',
    'keyboard': '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M10.3 10h.01M13.7 10h.01M17 10h.01M7 13h.01M10 14h4m3-1h.01"/>',
    'chat': '<path d="M5 5h14v11H9l-4 4V5Z"/><path d="M8 9h8M8 12h5"/>',
    'folder': '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',
    'spark': '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',
    'check': '<path d="m5 12 4 4L19 6"/>',
    'panel': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M14 4v16"/>',
    'sidebar': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
    'layout': '<rect x="3" y="5" width="18" height="14" rx="2.5"/><rect x="12.5" y="7.5" width="6" height="9" rx="1.2" fill="currentColor" stroke="none"/>',
    'locate': '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.6" opacity="0.75"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
    'more': '<circle cx="6" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
    'chevron-up': '<path d="m6.5 14.5 5.5-5.5 5.5 5.5"/>',
    'chevron-down': '<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>',
    'folder-open': '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v1"/><path d="M3 7v10a2 2 0 0 0 2 2h12.5a2 2 0 0 0 1.9-1.4L21.5 12a1.5 1.5 0 0 0-1.4-2H8.2a2 2 0 0 0-1.9 1.4L3 19"/>',
    'x': '<path d="m6 6 12 12M18 6 6 18"/>',
    'close-left': '<path d="M19 5v14"/><path d="M15 12H5"/><path d="m9 8-4 4 4 4"/>',
    'close-right': '<path d="M5 5v14"/><path d="M9 12h10"/><path d="m15 8 4 4-4 4"/>',
    'close-others': '<rect x="9" y="5.5" width="6" height="13" rx="1.5"/><path d="m6 9.5-2.5 2.5L6 14.5M18 9.5l2.5 2.5-2.5 2.5"/>',
    'branch': '<circle cx="6" cy="6" r="2.2"/><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="8" r="2.2"/><path d="M6 8.2v7.6M18 10.2c0 3-4 3-6 5"/>',
    'shield': '<path d="M12 3 5 6v5c0 4.2 2.9 7.4 7 9 4.1-1.6 7-4.8 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
    'arrow-down': '<path d="M12 5v14M6 13l6 6 6-6"/>',
    'save-as': '<path d="M12 3v12m-4-4 4 4 4-4M5 17v3h14v-3"/>',
    'copy': '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    'wrap-lines': '<path d="M4 6h16M4 11h12a3 3 0 1 1 0 6h-4m3-3-3 3 3 3M4 16h4"/>',
    'refresh': '<path d="M19.5 12a7.5 7.5 0 1 1-1.5-4.5"/><path d="M18 3.5v4h-4"/>',
    'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    'sliders': '<path d="M4 7h2.8m4.4 0H20M4 17h8.8m4.4 0H20"/><circle cx="9" cy="7" r="2.2"/><circle cx="15" cy="17" r="2.2"/>',
    'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    'cpu': '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="0.8"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    'eye': '<path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.8"/>',
    'eye-off': '<path d="M9.9 5.2A10.6 10.6 0 0 1 12 5c6.2 0 10 7 10 7a16.8 16.8 0 0 1-3.3 4.3M6.6 6.6A17.3 17.3 0 0 0 2 12s3.8 7 10 7a9.7 9.7 0 0 0 4.3-1"/><path d="M14.1 14.1a3 3 0 0 1-4.2-4.2"/><path d="m3 3 18 18"/>',
    'trash': '<path d="M4 6h16M9 6V4h6v2M7 6l1 14h8l1-14"/><path d="M10 10v6M14 10v6"/>',
    'pin': '<path d="M15 4.5l-4 4-4 1.5-1.5 1.5 7 7 1.5-1.5 1.5-4 4-4"/><path d="M9 15l-4.5 4.5"/><path d="M14.5 4 20 9.5"/>',
    'pencil': '<path d="M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
    'archive': '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
    'zap': '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
    'info': '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r="0.9" fill="currentColor" stroke="none"/>',
    'link': '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 1 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 1 0 7 7l1-1"/>',
    'external-link': '<path d="M7 17 17 7M9 7h8v8"/>',
    'context': '<circle cx="12" cy="12" r="8.2"/><path d="M12 3.8v8.2h8.2" opacity="0.55"/><path d="M12 12 6.2 6.2"/>',
    'mcp': '<rect x="4" y="5" width="16" height="5.6" rx="1.8"/><rect x="4" y="13.4" width="16" height="5.6" rx="1.8"/><circle cx="7.6" cy="7.8" r="0.9" fill="currentColor" stroke="none"/><circle cx="7.6" cy="16.2" r="0.9" fill="currentColor" stroke="none"/><path d="M11.5 7.8h5M11.5 16.2h5" opacity="0.6"/>',
    'fullscreen-enter': '<path d="M9 4H4v5m11-5h5v5m0 6v5h-5m-6 0H4v-5"/>',
    'fullscreen-exit': '<path d="M9 4v5H4m11-5v5h5m0 6h-5v5m-6 0v-5H4"/>',
    'compress': '<path d="M12 3v6M12 15v6"/><path d="m9 6 3 3 3-3M9 18l3-3 3 3"/><path d="M5 12h14" opacity="0.45"/>',
    'thumb-up': '<path d="M8 20V9.6l4.1-5.9a1.6 1.6 0 0 1 2.9.9V9h3.4a2 2 0 0 1 2 2.4l-1.1 6.1a2 2 0 0 1-2 1.5H8Z"/><path d="M4 20h4V10H4v10Z"/>',
    'thumb-down': '<path d="M8 4v10.4l4.1 5.9a1.6 1.6 0 0 0 2.9-.9V15h3.4a2 2 0 0 0 2-2.4l-1.1-6.1A2 2 0 0 0 17.3 5H8Z"/><path d="M4 4h4v10H4V4Z"/>',
    'volume': '<path d="M11 5 6.5 9H3v6h3.5L11 19V5Z"/><path d="M15.2 9.4a3.6 3.6 0 0 1 0 5.2M18 6.8a7.4 7.4 0 0 1 0 10.4"/>',
    'share': '<path d="M12 15V3"/><path d="m8 7 4-4 4 4"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
    'quote': '<path d="M7.2 6.6C5.2 8 4 10 4 12.5V18h5.6v-5.6H6.9c0-1.7.7-2.9 2.2-3.8L7.2 6.6Z" fill="currentColor" stroke="none"/><path d="M16.6 6.6C14.6 8 13.4 10 13.4 12.5V18H19v-5.6h-2.7c0-1.7.7-2.9 2.2-3.8l-1.9-2Z" fill="currentColor" stroke="none"/>',
    'warning': '<path d="M10.3 4.3 2.9 17a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4.2M12 16.5v.1"/>',
    'cloud': '<path d="M6.5 18.5h11a4 4 0 0 0 .8-7.92A5.5 5.5 0 0 0 7.6 8.8 3.8 3.8 0 0 0 6.5 18.5Z"/>',
    'user': '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5a7 7 0 0 1 14 0"/>',
    'logout': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    'plug': '<path d="M9 4v4M15 4v4"/><path d="M7 8h10v3a5 5 0 0 1-10 0V8Z"/><path d="M12 16v4"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.2 2.4 2.4 4.8-5.2"/>',
    'x-circle': '<circle cx="12" cy="12" r="9"/><path d="m9.2 9.2 5.6 5.6M14.8 9.2l-5.6 5.6"/>',
    'chevron-left': '<path d="m14.5 6.5-5.5 5.5 5.5 5.5"/>',
    'chevron-right': '<path d="m9.5 6.5 5.5 5.5-5.5 5.5"/>',
    'arrow-right': '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    'swap': '<path d="M3 8h17l-4-4m5 12H4l4 4"/>',
    'enter': '<path d="M20 5v8H4m5-5-5 5 5 5"/>',
    'menu': '<path d="M4 6h16M4 12h16M4 18h16"/>',
    'filter': '<path d="M3 5h18l-7 8v5l-4 2v-7Z"/>',
    'sort': '<path d="M7 20V4L3 8m4-4 4 4m6-4v16l4-4m-4 4-4-4"/>',
    'redo': '<path d="M18 8a8 8 0 1 0 1.7 6M18 3v5h-5"/>',
    'home': '<path d="m3 10 9-7 9 7v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
    'grid': '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    'layers': '<path d="m2 8 10-5 10 5-10 5ZM3 12l9 4.5 9-4.5M3 16l9 4.5 9-4.5"/>',
    'components': '<rect x="3" y="3" width="7" height="7" rx="1.5"/><path d="m17.5 2 4.5 4.5-4.5 4.5L13 6.5ZM3 21l3.5-7L10 21Z"/><circle cx="17.5" cy="17.5" r="3.5"/>',
    'icons': '<path d="m8 3 5 8H3z"/><circle cx="17" cy="7" r="3.5"/><rect x="3.5" y="14.5" width="7" height="6.5" rx="1.2"/><path d="m17 14 4 3.5-4 4-4-4z"/>',
    'columns': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>',
    'border': '<path d="M4 8V5a1 1 0 0 1 1-1h3m8 0h3a1 1 0 0 1 1 1v3m0 8v3a1 1 0 0 1-1 1h-3m-8 0H5a1 1 0 0 1-1-1v-3m8-12v.01M4 12v.01M20 12v.01M12 20v.01"/>',
    'type': '<path d="M3 8V5h18v3M12 5v14m-4 0h8"/>',
    'button': '<rect x="2.5" y="6" width="19" height="12" rx="4"/><path d="M8 12h8"/>',
    'card': '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M7 15h5"/>',
    'divider': '<path d="M3 12h18M9 5l3 3 3-3M9 19l3-3 3 3"/>',
    'input': '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M8 9v6m-1.5-6h3m-3 6h3m3-3h5"/>',
    'hash': '<path d="M6 20 10 4m4 16 4-16M4 9h17M3 15h17"/>',
    'checkbox': '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m7.5 12 3 3 6-6"/>',
    'radio': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
    'select': '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m13 11 2.5 2.5L18 11M6 12h3"/>',
    'toggle': '<rect x="2" y="6" width="20" height="12" rx="6"/><circle cx="15.5" cy="12" r="2.5"/>',
    'slider': '<path d="M3 12h9m6 0h3"/><circle cx="15" cy="12" r="3"/>',
    'calendar': '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18M8 14h.01m4 0h.01m4 0h.01M8 17h.01m4 0h.01"/>',
    'calendar-clock': '<path d="M9 20H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2M7 3v4m8-4v4M3 10h9"/><circle cx="16.5" cy="16" r="5"/><path d="M16.5 13.5V16l1.8 1"/>',
    'upload': '<path d="M12 15V3m-5 5 5-5 5 5M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    'download': '<path d="M12 3v12m-5-5 5 5 5-5M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
    'star': '<path d="m12 2.8 2.9 6 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.7l6.5-.9Z"/>',
    'drop': '<path d="M12 2c-2 3-7 7.6-7 12a7 7 0 0 0 14 0c0-4.4-5-9-7-12Z"/><path d="M8.5 14a3.5 3.5 0 0 0 3 3.5"/>',
    'table': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14.5h18M10 9v11"/>',
    'tag': '<path d="M3 4v7l10 10 8-8L11 3H4a1 1 0 0 0-1 1Z"/><circle cx="8" cy="8" r="1.2"/>',
    'progress': '<rect x="2" y="8" width="20" height="8" rx="4"/><path d="M6 12h7"/>',
    'tree': '<path d="M5 7v11h6M5 12h6"/><rect x="3" y="3" width="8" height="4" rx="1"/><rect x="11" y="10" width="9" height="4" rx="1"/><rect x="11" y="16" width="9" height="4" rx="1"/>',
    'pagination': '<rect x="8" y="6" width="8" height="12" rx="2"/><path d="m4 9-2.5 3L4 15m16-6 2.5 3-2.5 3"/>',
    'badge': '<path d="M12 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6"/><circle cx="18" cy="6" r="3.5"/>',
    'timeline': '<path d="M5 7v10M11 5h10M11 10h6m-6 9h10"/><circle cx="5" cy="5" r="2"/><circle cx="5" cy="19" r="2"/>',
    'carousel': '<rect x="6" y="5" width="12" height="14" rx="2"/><path d="M2 8v8m20-8v8M11 15h2"/>',
    'loader': '<path d="M21 12a9 9 0 1 1-9-9"/>',
    'bell': '<path d="M5 10a7 7 0 0 1 14 0c0 5 2 5 2 7H3c0-2 2-2 2-7ZM10 20a2.5 2.5 0 0 0 4 0"/>',
    'help': '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3q-1 .4-1 1.5m0 3v.1"/>',
    'tabs': '<path d="M2 17h20M4 13V8a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5m4-5h5"/>',
    'list': '<path d="M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1"/>',
    'steps': '<circle cx="5" cy="12" r="3"/><circle cx="19" cy="12" r="3"/><path d="M8 12h8"/>',
    'collapse': '<path d="M3 5h18M3 19h18m-13-6 4-4 4 4"/>',
    'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    'moon': '<path d="M20.5 14.4A9 9 0 0 1 9.6 3.5a9 9 0 1 0 10.9 10.9Z"/>',
    'monitor': '<rect x="2" y="3" width="20" height="14" rx="2.5"/><path d="M8 21h8m-4-4v4"/>',
    'mobile': '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18.5h2"/>',
    'play': '<path d="M6 4.7a1 1 0 0 1 1.5-.9l12 7.3a1 1 0 0 1 0 1.8l-12 7.3a1 1 0 0 1-1.5-.9Z"/>',
    'pause': '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
    'heart': '<path d="M12 20S3 15 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 11-9 11Z"/>',
    'bookmark': '<path d="M5 20V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v15l-7-4Z"/>',
    'lock': '<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 14v3"/>',
    'people': '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5a3.5 3.5 0 0 1 0 6.8m1.5 2.5c2.6.7 4 2.5 4 5.7"/>',
    'sparkles': '<path d="m10 4 2.5 6.5L19 13l-6.5 2.5L10 22l-2.5-6.5L1 13l6.5-2.5ZM19 2v6m-3-3h6"/>',
    'mail': '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>',
    'book': '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14"/>',
    'box': '<path d="M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/>',
    'dialog': '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 9h10M7 13h5m2 3h3"/>',
    'tooltip': '<path d="M5 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-4l-3 4-3-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 10h8"/>',
    'path': '<path d="m4 7 5 5-5 5m10-10 5 5-5 5"/>',
    'command': '<path d="M9 9V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3Z"/>',
    'bold': '<path d="M6 3h7a4.5 4.5 0 0 1 0 9H6zm0 9h8a4.5 4.5 0 0 1 0 9H6z"/>',
    'italic': '<path d="M10 4h10M4 20h10m1-16L9 20"/>',
    'underline': '<path d="M6 3v7a6 6 0 0 0 12 0V3M4 21h16"/>',
    'strikethrough': '<path d="M18 7c-1-5-12-5-12 0 0 3 3 3 7 5m4 2c4 7-10 9-12 3M3 12h18"/>',
    'align-left': '<path d="M3 5h18M3 10h11M3 15h18M3 20h13"/>',
    'align-center': '<path d="M3 5h18M6 10h12M3 15h18M6 20h12"/>',
    'align-right': '<path d="M3 5h18M10 10h11M3 15h18M8 20h13"/>',
    'align-justify': '<path d="M3 5h18M3 10h18M3 15h18M3 20h18"/>',
    'indent': '<path d="M3 4h18M3 20h18M10 9h11m-11 6h11M3 9l3 3-3 3"/>',
    'outdent': '<path d="M3 4h18M3 20h18M10 9h11m-11 6h11M6 9l-3 3 3 3"/>',
    'heading': '<path d="M4 4v16m12-16v16M4 12h12m4 3v5"/>',
    'paragraph': '<path d="M20 4H9a5 5 0 0 0 0 10h2m0-10v16m5-16v16"/>',
    'square': '<path d="M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3Z"/>',
    'circle': '<path d="M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Z"/>',
    'triangle': '<path d="M12 3 22 20H2Z"/>',
    'diamond': '<path d="M12 2 22 12 12 22 2 12Z"/>',
    'hexagon': '<path d="M12 2 21 7v10l-9 5-9-5V7Z"/>',
    'pentagon': '<path d="M12 2 22 10 18 21H6L2 10Z"/>',
    'crop': '<path d="M6 2v16h16M2 6h16v16"/>',
    'scissors': '<path d="M10 6a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Zm0 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM9 9l12 11M9 15 21 4"/>',
    'brush': '<path d="M9 13 19 3q2-1 2 2L12 16ZM3 21c4-2 0-7 6-7l2 2c1 4-4 5-8 5Z"/>',
    'eraser': '<path d="M3 14 14 3q1-1 2 0l5 5q1 1 0 2L11 21H8l-5-5q-1-1 0-2ZM8 9l8 8m-6 4h11"/>',
    'ruler': '<path d="M2 16 16 2l6 6L8 22ZM6 12l3 3m1-7 2 2m2-6 3 3"/>',
    'move': '<path d="M2 12h20M12 2v20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3"/>',
    'chart-bar': '<path d="M3 3v18h18M7 16v-5m6 5V4m6 12V8"/>',
    'chart-line': '<path d="M3 3v18h18M6 15l5-6 4 3 6-8"/>',
    'chart-pie': '<path d="M10 3a9 9 0 1 0 11 11H10ZM14 2v8h8q-1-7-8-8Z"/>',
    'chart-area': '<path d="M3 20V5l6 7 5-4 7 6v6Z"/>',
    'trend-up': '<path d="M3 17l6-6 4 4 8-10m-7 0h7v7"/>',
    'trend-down': '<path d="M3 6l6 6 4-4 8 10m-7 0h7v-7"/>',
    'activity': '<path d="M2 12h5l3-9 4 18 3-9h5"/>',
    'gauge': '<path d="M3 18a10 10 0 1 1 18 0ZM12 14l5-6M6 13h1M12 6v1"/>',
    'sigma': '<path d="M19 7V4H5l7 8-7 8h14v-3"/>',
    'percent': '<path d="M5 19 19 5M10 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm10 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z"/>',
    'filter-funnel': '<path d="M3 4h18v3l-7 7v5l-4 2v-7L3 7Z"/>',
    'equalizer': '<path d="M4 9v6M8 5v14M12 2v20M16 8v8M20 6v12"/>',
    'wifi': '<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0m-4 4v-.5"/>',
    'bluetooth': '<path d="M5 6l14 12-7 4V2l7 4L5 18"/>',
    'signal': '<path d="M4 20v-3m5 3v-8m5 8V7m5 13V2"/>',
    'key': '<path d="M10.5 10.5a6 6 0 1 1 3 3L10 17H7v3H3v-4.5ZM17 7h.5"/>',
    'unlock': '<path d="M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM8 10V6a4 4 0 0 1 7.8-1M12 15v2"/>',
    'shield-check': '<path d="M12 2l8 3v6q0 7-8 11-8-4-8-11V5ZM8 12l3 3 5-6"/>',
    'fingerprint': '<path d="M3 10a9 9 0 1 1 18 1v3M5 18c2-3 0-12 7-12s4 7 7 12M8 21c3-4 0-10 4-10s0 5 4 10m-4-5v4"/>',
    'server': '<path d="M5 3h14q2 0 2 2v5H3V5q0-2 2-2ZM3 14h18v5q0 2-2 2H5q-2 0-2-2ZM7 6.5h1M7 17.5h1"/>',
    'network': '<path d="M9 2h6v6H9zM2 16h6v6H2zm14 0h6v6h-6zM12 8v4M5 16v-4h14v4"/>',
    'cloud-upload': '<path d="M7 18H6a4.5 4.5 0 0 1-.6-9A7 7 0 0 1 19 10a4 4 0 0 1-1 8h-1M12 21V11m-4 4 4-4 4 4"/>',
    'cloud-download': '<path d="M7 18H6a4.5 4.5 0 0 1-.6-9A7 7 0 0 1 19 10a4 4 0 0 1-1 8h-1M12 11v10m-4-4 4 4 4-4"/>',
    'radar': '<path d="M20 9a9 9 0 1 1-5-5M17 12a5 5 0 1 1-5-5m0 5 9-9"/>',
    'map': '<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16m6-14v16"/>',
    'map-pin': '<path d="M20 10q0 5-8 12-8-7-8-12a8 8 0 0 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z"/>',
    'compass': '<path d="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-6-4-2 6-6 2 2-6Z"/>',
    'mountain': '<path d="M2 20 10 4l5 9 3-4 4 11ZM7 10l3 2 3-2"/>',
    'umbrella': '<path d="M2 12a10 9 0 0 1 20 0ZM12 3V1m0 11v7a2.5 2.5 0 0 0 5 0"/>',
    'cloud-rain': '<path d="M6 14a4 4 0 1 1 0-8 6 6 0 0 1 12 1 3.5 3.5 0 0 1 0 7ZM7 18l-1 3m7-3-1 3m7-3-1 3"/>',
    'snowflake': '<path d="M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4m15 9-4 1 1 4M3 14l4 1-1 4m15-9-4-1 1-4"/>',
    'wind': '<path d="M3 8h9a3 3 0 1 0-3-3M2 12h17a2 2 0 1 0-2-2M5 16h10a3 3 0 1 1-3 3"/>',
    'coffee': '<path d="M3 9h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 10h2a3 3 0 0 1 0 6h-2M6 3v2m4-3v3m4-2v2"/>',
    'gift': '<path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C0 8 6-4 12 8 18-4 24 8 12 8Z"/>',
    'shopping-bag': '<path d="M5 7h14l2 14H3ZM8 10V6a4 4 0 0 1 8 0v4"/>',
    'wallet': '<path d="M20 7H5a2 2 0 0 1 0-4h12v4M3 5v14q0 2 2 2h15V7M21 12h-5a2 2 0 0 0 0 4h5Z"/>',
    'camera': '<path d="M3 7h4l2-3h6l2 3h4v13H3Zm13 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z"/>',
    'video': '<path d="M3 6h12v12H3Zm12 4 6-3v10l-6-3"/>',
    'mic': '<path d="M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6"/>',
    'headphones': '<path d="M3 15v-4a9 9 0 0 1 18 0v4M3 13h5v8H5a2 2 0 0 1-2-2Zm18 0h-5v8h3a2 2 0 0 0 2-2Z"/>',
    'volume-off': '<path d="M3 9h4l5-5v16l-5-5H3ZM16 10l5 5m0-5-5 5"/>',
    'skip-back': '<path d="M5 5v14m14-14L9 12l10 7Z"/>',
    'skip-forward': '<path d="M19 5v14M5 5l10 7-10 7Z"/>',
    'repeat': '<path d="M3 11V9a3 3 0 0 1 3-3h14m-4-4 4 4-4 4m5 3v2a3 3 0 0 1-3 3H4m4 4-4-4 4-4"/>',
    'shuffle': '<path d="M3 6h3q2 0 4 4m4 5q2 3 4 3h3m-3-3 3 3-3 3M3 18h3q2 0 6-6t6-6h3m-3-3 3 3-3 3"/>',
    'printer': '<path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6ZM17 11h1"/>',
    'battery': '<path d="M4 6h13q2 0 2 2v8q0 2-2 2H4q-2 0-2-2V8q0-2 2-2Zm18 4v4M6 10v4m4-4v4"/>',
    'mouse': '<path d="M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0Zm7-7v6"/>',
  };
  const clamp = (value, fallback, min, max) => Math.max(min, Math.min(max, Number(value) || fallback));
  function svg(name, options = {}) {
    if (!Object.hasOwn(shapes, name)) return '';
    const size = clamp(options.size, 20, 8, 512);
    const stroke = clamp(options.stroke, 1.8, 0.5, 5);
    const color = /^#[0-9a-f]{6}$/i.test(options.color) ? options.color : 'currentColor';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block${color === 'currentColor' ? '' : ';color:'+color}">${shapes[name]}</svg>`;
  }
  class MuIcon extends HTMLElement {
    static observedAttributes = ['name','size','stroke','color','label'];
    connectedCallback() { this.fallback??=[...this.childNodes];this.draw(); }
    attributeChangedCallback() { if (this.isConnected && this.fallback) this.draw(); }
    configure(options) {
      for(const key of MuIcon.observedAttributes)if(Object.hasOwn(options,key)){
        if(options[key]==null)this.removeAttribute(key);
        else this.setAttribute(key,options[key]);
      }
      this.dispatchEvent(new CustomEvent('props-change',{detail:this.getProps()}));
      return this;
    }
    getSlotNames(){return ['default'];}
    setSlot(name,content){
      if(name!=='default')throw new RangeError('Unknown slot '+name);
      this.fallback=[content].flat().filter(n=>n!=null).map(n=>n instanceof Node?n:document.createTextNode(n));
      if(this.isConnected)this.draw();
      this.dispatchEvent(new CustomEvent('slot-change',{detail:name}));
      return this;
    }
    getProps() {
      return {
        name:this.getAttribute('name')||'',
        size:clamp(this.getAttribute('size'),20,8,512),
        stroke:clamp(this.getAttribute('stroke'),1.8,.5,5),
        color:this.getAttribute('color')||'',
        label:this.getAttribute('label')||''
      };
    }
    toSVG() {return svg(this.getAttribute('name'),this.getProps());}
    draw() {
      const attr = key => this.getAttribute(key);
      const label = attr('label');
      if (label) {
        this.removeAttribute('aria-hidden');
        this.setAttribute('role','img');
        this.setAttribute('aria-label', label);
      } else {
        this.removeAttribute('role');
        this.removeAttribute('aria-label');
        this.setAttribute('aria-hidden','true');
      }
      this.style.display = 'inline-flex';
      this.style.verticalAlign = 'middle';
      const markup=this.toSVG();
      if(markup)this.innerHTML=markup;
      else this.replaceChildren(...(this.fallback||[]));
      this.dispatchEvent(new CustomEvent('render',{detail:attr('name')}));
    }
  }
  for(const key of MuIcon.observedAttributes){
    Object.defineProperty(MuIcon.prototype,key,{
      get(){return this.getProps()[key];},
      set(value){this.configure({[key]:value});}
    });
  }
  // file:// pages cannot reliably fetch adjacent scripts as text or download them by URL.
  const source = () => '(' + defineMuIcons.toString() + ')();\n';
  window.MuIcons = Object.freeze({names: Object.freeze(Object.keys(shapes)), svg, source});
  customElements.define('mu-icon', MuIcon);
})();
