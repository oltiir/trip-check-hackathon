const $ = (t, a = {}, ...kids) => { const e = document.createElement(t);
  for (const [k, v] of Object.entries(a)) k === 'text' ? e.textContent = v : k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k.startsWith('aria-') ? e.setAttribute(k, String(v)) : v !== false && v != null && e.setAttribute(k, v === true ? '' : v);
  e.append(...kids.flat(9).filter(k => k !== false && k != null)); if (t === 'button' && !a['data-k']) e.setAttribute('data-k', e.textContent); return e; };
const NS = 'http://www.w3.org/2000/svg', sv = (t, a = {}, ...kids) => { const e = document.createElementNS(NS, t);
  for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); e.append(...kids.flat(9).filter(x => x != null && x !== false)); return e; };
// the site's own icon markup (design-export/trip-card.html, icons/), inlined
const raw = h => { const t = document.createElement('template'); t.innerHTML = h; return t.content?.firstElementChild || t; };
const SVG = {
  bus: '<svg viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" style="fill:none"><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="M14.06 3.94H3.94A1.13 1.13 0 0 0 2.8 5.06v4.5a1.13 1.13 0 0 0 1.13 1.13h10.12a1.1 1.1 0 0 0 1.13-1.13v-4.5a1.1 1.1 0 0 0-1.13-1.12"/><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="M14.06 10.69H3.94A1.1 1.1 0 0 0 2.8 11.8v2.25a1.13 1.13 0 0 0 1.13 1.13h10.12a1.1 1.1 0 0 0 1.13-1.13V11.8a1.1 1.1 0 0 0-1.13-1.12"/><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="M14.06 3.94H3.94a1.13 1.13 0 0 1-.8-1.92q.33-.32.8-.33h10.12a1.13 1.13 0 0 1 .8 1.92q-.33.31-.8.33"/><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="M5.06 15.19v.77a.35.35 0 0 1-.35.35h-.98a.35.35 0 0 1-.35-.35v-.77z"/><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="M14.63 15.19v.77a.35.35 0 0 1-.36.35h-.98a.35.35 0 0 1-.35-.35v-.77z"/><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="M12.94 13.5a.56.56 0 1 0 0-1.12.56.56 0 0 0 0 1.12"/><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="M5.06 13.5a.56.56 0 1 0 0-1.13.56.56 0 0 0 0 1.13"/><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="M9 3.94v6.75"/><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="M2.81 2.81v10.13"/><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="M15.19 2.81v10.13"/></svg>',
  ring: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="9" cy="9" r="4.5" fill="none" stroke="currentColor" stroke-width="3"></circle></svg>',
  pin: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" fill-rule="evenodd" d="M9.92 15.04c1.38-1.56 3.41-4.32 3.41-7.04 0-2.76-2.09-5-4.66-5S4 5.24 4 8c0 2.72 2.03 5.48 3.41 7.04.68.77 1.83.77 2.51 0M8.67 9.67a2 2 0 1 0 0-4 2 2 0 0 0 0 4" clip-rule="evenodd"/></svg>',
  stop: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" d="M8 10.67a2.67 2.67 0 1 0 0-5.34 2.67 2.67 0 0 0 0 5.34"/><path fill="currentColor" fill-rule="evenodd" d="M14.67 8A6.67 6.67 0 1 1 1.33 8a6.67 6.67 0 0 1 13.34 0m-1 0A5.67 5.67 0 1 1 2.33 8a5.67 5.67 0 0 1 11.34 0" clip-rule="evenodd"/></svg>',
  dashS: '<svg viewBox="0 0 283 1" fill="none" xmlns="http://www.w3.org/2000/svg"><line x2="283" y1=".5" y2=".5" stroke="#E2E2E2" stroke-dasharray="10 11"></line></svg>',
  dashL: '<svg viewBox="0 0 600 1" fill="none" xmlns="http://www.w3.org/2000/svg"><line x2="600" y1=".5" y2=".5" stroke="#E2E2E2" stroke-dasharray="10 11"></line></svg>',
  close: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" fill-rule="evenodd" d="M6.8 17.2a.6.6 0 0 0 .84 0l9.57-9.56a.6.6 0 0 0-.85-.85l-9.57 9.57a.6.6 0 0 0 0 .85" clip-rule="evenodd"/><path fill="currentColor" fill-rule="evenodd" d="M17.2 17.2a.6.6 0 0 1-.84 0L6.79 7.65a.6.6 0 1 1 .85-.85l9.57 9.57a.6.6 0 0 1 0 .85" clip-rule="evenodd"/></svg>',
  gift: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="8" width="18" height="4" rx="1" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>',
  logo: `<svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" viewBox="0 0 772 136" style="enable-background:new 0 0 772 136;" xml:space="preserve"> <style type="text/css"> .st0{fill:url(#SVGID_1_);} .st1{fill:url(#SVGID_00000132069547047578425270000007101446416760396725_);} .st2{fill:#D1D2D2;} .st3{fill:url(#SVGID_00000152251094027073372780000001694074833935196052_);} .st4{fill:url(#SVGID_00000128472600039627584680000018026747449012929972_);} .st5{fill:url(#SVGID_00000067958569234347765740000007055801137295748266_);} .st6{fill:url(#SVGID_00000152239046350039651800000009607779575308605852_);} .st7{fill:url(#SVGID_00000065071700351968715210000014372374347545989020_);} .st8{fill:url(#SVGID_00000103976818180962238930000007509200658563646858_);} </style> <g> <linearGradient id="SVGID_1_" gradientUnits="userSpaceOnUse" x1="31.3596" y1="9.2306" x2="71.7933" y2="9.2306"> <stop offset="0" style="stop-color:#ED2E7B"/> <stop offset="1" style="stop-color:#F05A2C"/> </linearGradient> <path class="st0" d="M37.46,3.13c-3.36,0-6.1,2.74-6.1,6.1s2.75,6.1,6.1,6.1h28.23c3.36,0,6.1-2.74,6.1-6.1s-2.75-6.1-6.1-6.1 H37.46z"/> <linearGradient id="SVGID_00000067916280929883708510000000525457284983465618_" gradientUnits="userSpaceOnUse" x1="6.8372" y1="76.8396" x2="96.3185" y2="76.8396"> <stop offset="0" style="stop-color:#ED2E7B"/> <stop offset="1" style="stop-color:#F05A2C"/> </linearGradient> <path style="fill:url(#SVGID_00000067916280929883708510000000525457284983465618_);" d="M17.84,93.85V49.38 c0-9.63,7.84-17.46,17.47-17.46h32.54c9.63,0,17.46,7.83,17.46,17.46v44.47c0,9.63-7.83,17.46-17.46,17.46H35.31 C25.68,111.31,17.84,103.48,17.84,93.85 M35.31,20.91c-15.7,0-28.47,12.77-28.47,28.47v44.47c0,14.21,10.47,25.98,24.1,28.1v4.73 c0,3.35,2.75,6.1,6.1,6.1c3.36,0,6.1-2.75,6.1-6.1v-4.35h16.88v4.35c0,3.35,2.75,6.1,6.1,6.1c3.36,0,6.1-2.75,6.1-6.1v-4.73 c13.62-2.11,24.1-13.89,24.1-28.1V49.38c0-15.7-12.77-28.47-28.47-28.47H35.31z"/> <path class="st2" d="M187.42,126.28c2.61-3.21,3.94-7.77,3.94-13.57V33.76h-8.74l-0.46,6.72l-0.43-0.68 c-3.11-4.85-8.67-7.31-16.53-7.31c-7.88,0-14.28,2.26-19.02,6.73c-4.74,4.46-7.14,10.83-7.14,18.94v20.89 c0,8.49,2.28,15.03,6.79,19.44c4.51,4.41,10.83,6.65,18.81,6.65c7.95,0,13.55-2.65,16.67-7.86l0.49-0.83v15.41 c0,7.2-3.18,11.78-9.46,13.64l2.37,7.36C180.57,131.66,184.85,129.45,187.42,126.28 M177.17,91.23c-3.08,3.27-7.22,4.92-12.32,4.92 c-5.1,0-9.12-1.47-11.97-4.35c-2.84-2.89-4.28-7.08-4.28-12.45V58.87c0-5.75,1.56-10.13,4.64-13.02c3.07-2.88,7.05-4.35,11.82-4.35 c4.76,0,8.78,1.37,11.95,4.06c3.18,2.71,4.79,6.71,4.79,11.91V77.1C181.8,83.21,180.24,87.97,177.17,91.23"/> <rect x="228.53" y="33.76" class="st2" width="9.56" height="69.71"/> <path class="st2" d="M237.33,6.06c-1.07-1.06-2.35-1.61-3.81-1.61c-1.46,0-2.77,0.57-3.88,1.67c-1.11,1.11-1.67,2.39-1.67,3.81 c0,1.42,0.57,2.7,1.67,3.81c1.11,1.11,2.41,1.67,3.88,1.67c1.46,0,2.74-0.54,3.81-1.61c1.08-1.08,1.6-2.35,1.6-3.88 C238.93,8.43,238.39,7.13,237.33,6.06"/> <path class="st2" d="M265.83,44.14c2.79-1.84,6-2.78,9.54-2.78c3.38,0,4.31,0.08,7.41,1.04l2.38-8.99 c-3.32-0.64-4.35-0.64-6.99-0.63h-0.63c-6.36,0-11.68,1.54-15.82,4.57l-0.42,0.31v-3.9h-9.28v69.71h9.56V51.72 C261.58,48.56,263.01,46,265.83,44.14"/> <path class="st2" d="M377.93,33.76h-14.86v-7c0-5.39,1.21-9.07,3.61-10.93c2.37-1.85,5.12-2.79,8.16-2.79 c0.94,0,1.99,0.08,3.1,0.24l-0.04-8.46c-0.36-0.1-0.65-0.2-0.9-0.28c-0.77-0.25-1.12-0.36-2.3-0.36c-4.14,0-8.35,1.12-12.49,3.33 c-2.56,1.28-4.69,3.62-6.33,6.96c-1.66,3.36-2.5,7.5-2.5,12.29v76.7h9.7v-60.7h14.85L377.93,33.76z"/> <path class="st2" d="M210.16,4.46c-1.51,0-2.84,0.54-3.95,1.61c-1.11,1.06-1.67,2.37-1.67,3.87c0,1.53,0.55,2.79,1.67,3.87 c1.11,1.07,2.42,1.61,3.88,1.61c1.46,0,2.74-0.54,3.81-1.6c1.08-1.08,1.6-2.35,1.6-3.88c0-1.51-0.52-2.81-1.54-3.88 C212.95,5,211.67,4.46,210.16,4.46"/> <path class="st2" d="M214.67,33.76h-9.56v76.99c0,4.81-1.2,8.55-3.58,11.12c-0.96,0.96-2.16,1.8-3.58,2.51 c-1.28,0.64-2.31,0.99-3.15,1.06l1.83,7.33c4.95-0.05,9.18-1.83,12.57-5.32c3.44-3.53,5.28-7.98,5.46-13.21V33.76z"/> <path class="st2" d="M288.72,67.03c-1.18,2.19-1.95,4.57-2.31,7.11c-0.11,0.98-0.18,1.87-0.21,2.71c-0.1,2.79,0.08,5.93,0.58,9.86 c0.14,1.15,0.37,2.3,0.7,3.61c2.25,6.2,7.34,11.1,13.62,13.11c2.12,0.68,4.31,1.02,6.52,1.02l32.39,0l0.35-0.01l0.01-0.36 c0.04-1.39,0.02-2.81,0-4.17V99.9c-0.01-0.69-0.02-1.38-0.02-2.06l-0.02-3.68c-0.07-12.93-0.14-25.14-0.18-38.07l-0.01-0.72 c-0.17-1.05-0.3-2.63-0.29-3.59l-0.01-0.06c-1.17-6.83-4.25-11.33-9.98-14.57c-0.81-0.45-1.57-0.83-2.33-1.16 c-0.82-0.35-1.64-0.65-2.45-0.88c-0.9-0.25-1.79-0.46-2.64-0.63c-1.01-0.2-1.9-0.34-2.71-0.44c-0.94-0.12-1.82-0.2-2.67-0.26 c-0.98-0.07-1.86-0.12-2.69-0.15h0h-0.04c-3.53-0.21-7.37-0.14-11.08-0.07l-4.96,0.07v9.53h17.66c11.04,1.27,14.1,3.02,14.62,12.96 l0.04,0.62l-1.32-0.14c-2.07-0.16-4.52-0.34-6.92-0.46c-2.14-0.1-4.08-0.15-5.89-0.15c-0.42,0-0.83,0-1.24,0.01 c-2.51,0.02-4.92,0.16-7.16,0.39c-2.37,0.25-4.57,0.63-6.56,1.13c-3.6,1.03-6,2.18-8,3.83C291.97,62.65,290.53,64.35,288.72,67.03 M295.46,77.99c0.01-0.55,0.03-1.06,0.08-1.52c0.04-0.49,0.12-0.97,0.22-1.48c0.44-2.17,1.39-4.09,2.83-5.69 c1.4-1.56,3.28-2.83,5.6-3.79c1.81-0.75,3.92-1.32,6.28-1.69c2.31-0.37,4.89-0.55,7.65-0.54c1.9,0.01,3.87,0.1,5.84,0.28 c2.47,0.23,4.55,0.55,5.86,0.78l0.62,0.11c0.14,0.03,0.28,0.06,0.4,0.09l0.2,0.05v32.83l-12.2-0.02v-0.26l-0.03,0.26 c-0.78,0-1.59,0.01-2.4-0.01l-0.34,0c-3.15-0.05-6.12-0.1-8.93-0.77c-3.34-0.79-5.92-2.32-8.1-4.79c-0.59-0.67-1.12-1.39-1.55-2.13 c-0.44-0.73-0.81-1.52-1.11-2.36c-0.28-0.79-0.5-1.62-0.65-2.47c-0.15-0.83-0.23-1.71-0.25-2.62l-0.03-2.12L295.46,77.99z"/> <path class="st2" d="M340.64,99.91L340.64,99.91z"/> <path class="st2" d="M385.21,67.03c-1.18,2.19-1.95,4.57-2.31,7.11c-0.11,0.97-0.18,1.86-0.21,2.71c-0.1,2.79,0.08,5.93,0.58,9.86 c0.14,1.15,0.37,2.3,0.7,3.61c2.25,6.2,7.34,11.1,13.62,13.11c2.12,0.68,4.31,1.02,6.52,1.02l32.39,0l0.35-0.01l0.01-0.36 c0.04-1.38,0.02-2.79,0-4.16V99.9c-0.01-0.69-0.02-1.38-0.02-2.06l-0.02-3.55c-0.07-12.95-0.14-25.18-0.18-38.2l-0.01-0.72 c-0.17-1.05-0.3-2.63-0.29-3.59l-0.01-0.06c-1.17-6.83-4.25-11.33-9.98-14.57c-0.81-0.45-1.57-0.83-2.33-1.16 c-0.82-0.35-1.64-0.65-2.45-0.88c-0.9-0.25-1.79-0.46-2.64-0.63c-1.01-0.2-1.9-0.34-2.71-0.44c-0.94-0.12-1.82-0.2-2.67-0.26 c-0.98-0.07-1.86-0.12-2.69-0.15h0h-0.04c-3.53-0.21-7.37-0.14-11.08-0.07l-4.96,0.07v9.53h17.66c11.04,1.27,14.1,3.02,14.62,12.96 l0.04,0.62l-1.32-0.14c-2.07-0.16-4.52-0.34-6.92-0.46c-2.14-0.1-4.08-0.15-5.89-0.15c-0.42,0-0.83,0-1.24,0.01 c-2.51,0.02-4.92,0.16-7.16,0.39c-2.37,0.25-4.57,0.63-6.56,1.13c-3.6,1.03-6,2.18-8,3.83C388.46,62.65,387.02,64.35,385.21,67.03 M391.95,77.99c0.01-0.55,0.03-1.06,0.08-1.52c0.04-0.49,0.12-0.97,0.22-1.48c0.44-2.17,1.39-4.09,2.83-5.69 c1.4-1.56,3.28-2.83,5.6-3.79c1.81-0.75,3.92-1.32,6.28-1.69c2.31-0.37,4.89-0.55,7.65-0.54c1.9,0.01,3.87,0.1,5.84,0.28 c2.47,0.23,4.55,0.55,5.86,0.78l0.62,0.11c0.14,0.03,0.28,0.06,0.4,0.09l0.2,0.05v32.83l-12.2-0.02v-0.26l-0.03,0.26 c-0.78,0-1.59,0.01-2.4-0.01l-0.34,0c-3.15-0.05-6.12-0.1-8.93-0.77c-3.34-0.79-5.91-2.32-8.1-4.79c-0.59-0.67-1.12-1.39-1.55-2.13 c-0.44-0.72-0.81-1.52-1.11-2.36c-0.28-0.79-0.5-1.62-0.65-2.47c-0.15-0.83-0.23-1.71-0.25-2.62l-0.03-2.12L391.95,77.99z"/> <linearGradient id="SVGID_00000146464324299670123720000000571961397005205925_" gradientUnits="userSpaceOnUse" x1="420.8738" y1="11.9247" x2="774.0312" y2="137.784"> <stop offset="0" style="stop-color:#ED2E7B"/> <stop offset="1" style="stop-color:#F05A2C"/> </linearGradient> <path style="fill:url(#SVGID_00000146464324299670123720000000571961397005205925_);" d="M581.52,95.08l-0.34-0.01 c-3.08-0.05-6-0.1-8.7-0.74c-3.12-0.74-5.52-2.16-7.56-4.46c-0.55-0.62-1.03-1.28-1.43-1.97c-0.4-0.66-0.74-1.4-1.02-2.18 c-0.26-0.74-0.47-1.51-0.6-2.3c-0.14-0.78-0.22-1.6-0.23-2.44l-0.03-2.1l0.01-2.12c0.01-0.51,0.03-1,0.08-1.44 c0.04-0.45,0.11-0.89,0.2-1.36c0.41-1.99,1.27-3.74,2.58-5.2c1.29-1.44,3.05-2.62,5.21-3.52c1.74-0.72,3.77-1.27,6.04-1.63 c2.31-0.37,4.82-0.54,7.48-0.52c1.87,0.01,3.81,0.1,5.75,0.28c2.44,0.23,4.48,0.55,5.77,0.77l0.36,0.07V95.1l-10.83-0.01v-0.01 l-0.5,0.01c-0.28,0-0.55,0-0.83,0C582.46,95.08,581.99,95.08,581.52,95.08 M568.34,31.22l-6,0.09v11.63h18.64 c10.31,1.19,13.04,2.66,13.61,11.34l-0.1-0.01c-2.09-0.16-4.56-0.35-6.95-0.45c-2.64-0.12-4.99-0.17-7.19-0.14 c-2.55,0.03-4.99,0.16-7.26,0.4c-2.43,0.25-4.69,0.65-6.74,1.16c-3.76,1.08-6.26,2.28-8.38,4.03c-1.65,1.37-3.15,3.13-5.02,5.92 l-0.05,0.08c-1.23,2.3-2.05,4.81-2.43,7.48c-0.12,1.01-0.19,1.92-0.22,2.8c-0.1,2.84,0.08,6.03,0.59,10.03 c0.15,1.19,0.38,2.38,0.73,3.76l0.02,0.08c2.36,6.51,7.71,11.65,14.29,13.75c2.22,0.71,4.52,1.07,6.84,1.07l32.4,0l1.37-0.02 l0.04-1.37c0.04-1.33,0.02-2.69,0-4.01v-0.06c0-0.04,0-0.07,0-0.11V98.5c-0.01-0.64-0.02-1.28-0.02-1.92l-0.02-3.71 c-0.07-12.88-0.14-25.04-0.18-38.05l-0.01-0.75l-0.01-0.13c-0.16-0.99-0.28-2.52-0.28-3.44l-0.02-0.22 c-1.23-7.18-4.47-11.91-10.51-15.31c-0.84-0.47-1.64-0.87-2.43-1.21c-0.85-0.37-1.72-0.68-2.58-0.94 c-0.92-0.26-1.84-0.47-2.72-0.65c-1.03-0.2-1.95-0.35-2.78-0.45c-0.97-0.12-1.86-0.21-2.72-0.27c-0.99-0.07-1.88-0.12-2.73-0.15 l-0.07,0c-1.78-0.11-3.63-0.14-5.49-0.14C572.09,31.15,570.2,31.18,568.34,31.22"/> <linearGradient id="SVGID_00000012455035997601108190000017867180493795987586_" gradientUnits="userSpaceOnUse" x1="414.8645" y1="28.7866" x2="768.0219" y2="154.6459"> <stop offset="0" style="stop-color:#ED2E7B"/> <stop offset="1" style="stop-color:#F05A2C"/> </linearGradient> <polygon style="fill:url(#SVGID_00000012455035997601108190000017867180493795987586_);" points="444.99,3.13 444.99,16.17 467.17,16.17 467.17,104.58 480.36,104.58 480.36,16.17 503.26,16.17 503.26,3.13 "/> <linearGradient id="SVGID_00000105428972230668907980000009190950165326101439_" gradientUnits="userSpaceOnUse" x1="415.1517" y1="27.9806" x2="768.3091" y2="153.8399"> <stop offset="0" style="stop-color:#ED2E7B"/> <stop offset="1" style="stop-color:#F05A2C"/> </linearGradient> <path style="fill:url(#SVGID_00000105428972230668907980000009190950165326101439_);" d="M522.38,34.14l-0.58-2.18h-12.46v72.62 h13.19V54.43c0-4.83,2.61-8.21,7.83-10.15c2.22-0.77,4.59-1.16,7.1-1.16c2.51,0,5.07,0.63,7.68,1.88l3.19-12.61 c-5.6-1.06-9.28-1.6-11.02-1.6C531.71,30.81,526.73,31.92,522.38,34.14"/> <linearGradient id="SVGID_00000084522396160641428440000004278746854370629818_" gradientUnits="userSpaceOnUse" x1="429.7819" y1="-13.0714" x2="782.9393" y2="112.7879"> <stop offset="0" style="stop-color:#ED2E7B"/> <stop offset="1" style="stop-color:#F05A2C"/> </linearGradient> <polygon style="fill:url(#SVGID_00000084522396160641428440000004278746854370629818_);" points="662.1,31.97 646.73,83.28 631.23,31.97 616.88,31.97 639.78,104.58 653.55,104.58 676.3,31.97 "/> <linearGradient id="SVGID_00000170987541233143793510000011255748588296598195_" gradientUnits="userSpaceOnUse" x1="435.7194" y1="-29.7318" x2="788.8768" y2="96.1275"> <stop offset="0" style="stop-color:#ED2E7B"/> <stop offset="1" style="stop-color:#F05A2C"/> </linearGradient> <path style="fill:url(#SVGID_00000170987541233143793510000011255748588296598195_);" d="M699.4,55.96c0-3.52,1.09-6.37,3.26-8.54 c2.18-2.18,5.05-3.27,8.62-3.27c3.56,0,6.55,0.9,8.96,2.71c2.41,1.81,3.61,4.61,3.61,8.41v9.03l-24.45,1.39V55.96z M693.63,38.31 c-4.68,4.17-7.02,10-7.02,17.5V84.3c0,13.52,8.06,20.28,24.17,20.28c7.78,0,15.24-2.17,22.37-6.53l-4.73-10.7 c-6.94,3.71-13.01,5.56-18.2,5.56c-2.87,0-5.39-0.74-7.57-2.22c-2.18-1.48-3.26-4.08-3.26-7.78v-5.42l37.23-2.08V55.4 c0-7.32-2.15-13.04-6.46-17.16c-4.31-4.13-10.3-6.19-17.99-6.19C704.49,32.06,698.31,34.14,693.63,38.31"/> <linearGradient id="SVGID_00000150087760043960738490000001440334207493725873_" gradientUnits="userSpaceOnUse" x1="445.6707" y1="-57.6546" x2="798.8281" y2="68.2047"> <stop offset="0" style="stop-color:#ED2E7B"/> <stop offset="1" style="stop-color:#F05A2C"/> </linearGradient> <rect x="751.97" y="3.13" style="fill:url(#SVGID_00000150087760043960738490000001440334207493725873_);" width="13.19" height="101.45"/> </g> </svg>` };
SVG.cal = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" ><path fill="currentColor" fill-rule="evenodd" d="M6.3 1.8c.37 0 .67.3.67.69v.91h4.06v-.91c0-.38.3-.69.67-.69s.68.3.68.69v.91h1.12c1.5 0 2.7 1.23 2.7 2.74v7.32c0 1.51-1.2 2.74-2.7 2.74h-9c-1.5 0-2.7-1.23-2.7-2.74V6.14C1.8 4.63 3 3.4 4.5 3.4h1.12v-.91c0-.38.3-.69.68-.69m4.73 2.97v1.37c0 .38.3.69.67.69s.68-.3.68-.69V4.77h1.12c.75 0 1.35.62 1.35 1.37V8.2H3.15V6.14c0-.75.6-1.37 1.35-1.37h1.12v1.37a.67.67 0 1 0 1.35 0V4.77zm-7.88 4.8v3.89c0 .75.6 1.37 1.35 1.37h9c.75 0 1.35-.62 1.35-1.37V9.57z" clip-rule="evenodd"/></svg>';
SVG.bkfoot = '<div class="flex items-center justify-between"><div class="flex flex-col gap-2 md:flex-row md:gap-0"><button class="text-center font-semibold relative z-10 whitespace-nowrap text-xs !font-medium leading-[18px] transition-all rounded-lg false" type="button"><div class="flex items-center gap-2"><span class="" kind="span"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill="none" stroke="#206ED5" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.33" d="M7.83 16.4h8.55c1 0 1.82-.8 1.82-1.8 0-1.35-1.82-1.79-1.82-1.79s-3.32-1.27-7.18-.01c0 0-.12-4.61-2.06-9.75-.38-1-1.63-1.35-2.54-.76-.6.4-.9 1.11-.76 1.81l2.2 10.86c.18.84.92 1.44 1.8 1.44"></path><path fill="none" stroke="#206ED5" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.33" d="M11.45 9.65h4.95"></path><path stroke="#206ED5" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.33" d="M14.6 16.4 11.9 20m0 0H7.4m4.5 0h4.5"></path></svg></span><p class="text-xs font-medium text-gray-700 sm:text-sm sm:font-normal">Guaranteed Seat</p></div></button></div><div class="flex flex-col items-end gap-1"><span><div class="relative flex w-full justify-end sm:w-auto"><button class="text-center font-semibold flex h-10 w-auto transform-gpu items-center justify-center rounded-full px-6 py-2 text-xs !font-bold transition-all duration-300 hover:opacity-80 hover:shadow-xl sm:mt-0 sm:h-9 bg-primary text-white null rounded-full" type="button"><span class="">Buy ticket</span></button></div></span></div></div>';   // the real footer of a departure they sell (travel/results.html), inert here
SVG.flag = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill="none" stroke="#2C2C2C" stroke-linecap="round" stroke-linejoin="round" d="M11.9 2.25H7.72c-2.22 0-3.33 0-4.02.66S3 4.63 3 6.75l.08 4.5h8.83c1.67 0 2.5 0 2.85-.43q.15-.18.21-.4c.15-.53-.35-1.17-1.35-2.44-.41-.53-.62-.8-.66-1.1v-.26c.04-.3.25-.57.66-1.1 1-1.27 1.5-1.9 1.35-2.44a1 1 0 0 0-.2-.4c-.36-.43-1.2-.43-2.86-.43"></path><path fill="currentColor" fill-rule="evenodd" stroke="#2C2C2C" stroke-linecap="round" stroke-linejoin="round" d="M3 15.75V6" clip-rule="evenodd"></path></svg>';
SVG.dots = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.99219 10H9.99987" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></path><path d="M9.98828 15H9.99596" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></path><path d="M10 5H10.0077" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
const svg = k => raw(SVG[k]);
const dashed = () => [$('span', { class: 'block pb-5 lg:hidden' }, svg('dashS')), $('span', { class: 'hidden pb-5 lg:block' }, svg('dashL'))];
const ICON = { bus: ['M5 6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v11H5z', 'M5 11h14', 'M8 17v2.5M16 17v2.5', 'M8.5 14h.01M15.5 14h.01'],
  pin: ['M12 21s-6-5.3-6-10.5a6 6 0 0 1 12 0C18 15.7 12 21 12 21z', 'M14 10.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0z'],
  clock: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z', 'M12 7v5l3 2'], check: ['M5 12.5l4.5 4.5L19 7.5'],
  alert: ['M12 3.5L2.5 20h19z', 'M12 10v4.5', 'M12 17.2h.01'], signal: ['M5.6 5.6a9 9 0 0 0 0 12.8', 'M18.4 5.6a9 9 0 0 1 0 12.8', 'M8.8 8.8a4.5 4.5 0 0 0 0 6.4', 'M15.2 8.8a4.5 4.5 0 0 1 0 6.4', 'M12 12h.01'],
  flag: ['M5 21V4', 'M5 4h12l-2.5 4.5L17 13H5'], chevron: ['M9 6l6 6-6 6'], target: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M12 1v3M12 20v3M1 12h3M20 12h3'], expand: ['M4 9V4h5', 'M20 9V4h-5', 'M4 15v5h5', 'M20 15v5h-5'], swap: ['M4 8h14l-3-3', 'M20 16H6l3 3'], search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M20 20l-4-4'], rider: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M5 20a7 7 0 0 1 14 0'], x: ['M6 6l12 12M18 6L6 18'] };
const ico = (n, size = 20, color = 'currentColor') => sv('svg', { class: 'ico', width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: color, 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', style: 'fill:none', 'aria-hidden': 'true' }, ICON[n].map(d => sv('path', { d })));
// the site's button and box classes (TRAVEL-DESIGN.md 5.10, 5.17), written once
const C = {
  tcPill: 'flex h-10 w-fit cursor-pointer items-center gap-2 rounded-[20px] border px-4 py-2 text-xs !font-bold whitespace-nowrap sm:h-9 tc-bluepill',   // Trip Check: Travel's information blue, outlined
  tcBtn: 'text-center font-semibold flex h-10 w-auto items-center justify-center rounded-full px-6 py-2 text-xs !font-bold sm:h-9 tc-bluebtn',
  card: 'relative mb-4 rounded-xl border border-gray-300 p-4 bg-white',
  cta: 'text-center font-semibold flex h-10 w-auto transform-gpu items-center justify-center rounded-full px-6 py-2 text-xs !font-bold transition-all duration-300 hover:opacity-80 hover:shadow-xl sm:mt-0 sm:h-9 bg-primary text-white',
  cta2: 'text-center font-semibold flex h-10 w-auto transform-gpu items-center justify-center rounded-full border border-primary bg-white px-6 py-2 text-xs !font-bold text-primary transition-all duration-300 hover:bg-primary/5 hover:shadow-xl sm:mt-0 sm:h-9',
  pill: 'flex h-10 w-fit cursor-pointer items-center gap-2 rounded-[20px] border bg-white px-4 py-2 text-xs leading-[18px] transition-colors duration-300 active:bg-gray-100 sm:static sm:h-9 sm:hover:bg-gray-100',
  thumb: 'flex h-10 sm:h-9 items-center justify-center gap-2 rounded-[12px] border border-[#eaeaea] px-4 text-xs font-medium transition-colors duration-150 active:scale-[0.98] bg-[#f5f5f5] hover:bg-white',
  box: 'rounded-xl border border-gray-300 p-4 bg-white',
  label: 'mb-3 text-xs font-semibold uppercase text-neutral',
  link: 'inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline' };
const Q = new URLSearchParams(location.search);   // ?rider=ana&stop=1&trip=517 : a second rider in another window, for demos; ?bare=1 : only the phone screen
const rider = Q.get('rider') || localStorage.getItem('tc-rider') || (localStorage.setItem('tc-rider', 'r' + Math.random().toString(36).slice(2, 10)), localStorage.getItem('tc-rider'));
const PAGE = document.body.dataset?.page || 'rider';   // rider.html, staff.html, driver.html, demo.html share this file
const pageTab = () => PAGE === 'staff' ? (['board', 'road'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'board') : PAGE === 'rider' ? 'ride' : PAGE;
let drvOp = Q.get('op') || localStorage.getItem('tc-op'), drvBus = (Q.get('bus') || '').slice(0, 20), notThis = false;   // driver.html?op=&bus= : one link per bus
let S = null, tab = pageTab(), openTrip = +Q.get('trip') || null, dTrip = +Q.get('trip') || null, dDev = Q.get('device'), gps = null, asked = {};
let myWhere = Q.get('where') ? (isNaN(+Q.get('where')) ? Q.get('where') : +Q.get('where')) : +Q.get('stop') || 0;   // a stop index, a place id or {lat, lon}
let roadWhere = myWhere, roadAsk = null, roadMsg = '', geoMsg = '';   // the Road view's place, the report waiting for "which bus", the last answer
let mapOpen = Q.get('map') === '1', rgps = null, confirmT = null; const stripX = new Set(), skipQ = new Set(); let qStep = {};   // skipQ: "I did not take it"; qStep: the second step (late or another bus) per question
  let mapSel = null; const boxX = new Set(); let prevOpen = false, onlyBk = false, repOpen = false; const noShare = new Set();   // the rider's map is open; this phone shares its position for a trip; "No thanks" given
let conf = null, scr = null, logAll = false, whereOpen = false, allOpen = Q.get('all') === '1';   // conf: which driver action waits for its second tap; scr: the scrolling element to keep; logAll: the whole automatic log; whereOpen: the "I am waiting at" menu
const openD = new Set(), openRows = new Set(), narrow = globalThis.matchMedia?.('(max-width:719px)');
const post = (path, body = {}) => fetch(path, { method: 'POST', body: JSON.stringify(body) }).then(r => r.json().then(j => r.ok ? j : (console.warn(path, j.error), j.error))).then(res => poll().then(() => res));
const isStop = w => typeof w === 'number', sameW = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const wName = w => isStop(w) ? S.stops[w] : typeof w === 'string' ? S.geo.places.find(p => p.id === w)?.name : 'My location';
const wShare = w => isStop(w) ? S.cum[w] : typeof w === 'string' ? S.geo.places.find(p => p.id === w)?.share : null;
const wPt = w => isStop(w) ? S.geo.stops[w] : typeof w === 'string' ? S.geo.places.find(p => p.id === w) : w;   // the waiting point's lat and lon
const wQuery = w => typeof w === 'object' ? w.lat + ',' + w.lon : w;
// the one external link: Google Maps directions, opened only on click (no key, nothing embedded)
const gmaps = (o, d, via) => `https://www.google.com/maps/dir/?api=1&origin=${o.lat},${o.lon}&destination=${d.lat},${d.lon}` + (via ? '&waypoints=' + via.map(p => p.lat + ',' + p.lon).join('|') : '') + '&travelmode=driving';
const SRC = { bus: 'bus ahead', riders: 'riders', provider: 'traffic data' };
const BY = { bus: 'measured by the bus ahead', riders: 'reported by riders', provider: 'from traffic data' };
const go = k => { tab = k; history.replaceState(null, '', location.search + '#' + k); render(); };
const locate = set => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => { geoMsg = ''; set({ lat: +p.coords.latitude.toFixed(5), lon: +p.coords.longitude.toFixed(5) }); poll(); },
  () => { geoMsg = 'Could not get your location. Pick a place instead.'; render(); }) : (geoMsg = 'This browser has no location service.', render());
const expT = s => s?.eta && Math.abs(hmMin(s.eta) - hmMin(s.sched)) >= 3 ? `expected ${s.eta}` : '';
const EN = { ready: 'At the station', held: 'Has not left', live: 'Live', done: 'Arrived', seen: 'Seen by riders', wait: 'Riders waiting', missing: 'Did not come', off: 'Not running', lost: 'Signal lost', unknown: 'No information', sched: 'Scheduled' };
const SQ = { ready: 'Në stacion', held: 'Nuk është nisur', live: 'Drejtpërdrejt', done: 'Mbërriti', seen: 'Parë nga udhëtarët', wait: 'Udhëtarët presin', missing: 'Nuk erdhi', off: 'Nuk qarkullon', lost: 'Sinjali humbi', unknown: 'Pa informata', sched: 'Sipas orarit' };
const PC = { live: 'ok', done: 'ok', seen: 'ok', ready: 'ok', wait: 'warn', held: 'warn', lost: 'warn', missing: 'bad', off: 'bad' }, FCE = { green: 'ok', amber: 'warn', red: 'bad' };
const ADM = { ok: 'green', warn: 'orange', bad: 'red' };
const badge = (t, sq) => $('span', { class: 'tc-badge ' + (PC[t.status] || 'gray'), text: sq ? SQ[t.status] : t.status === 'sched' ? EN.unknown : EN[t.status] });   // rider and device
const abadge = (text, c = 'gray') => $('span', { class: 'adm-badge ' + c, text });   // staff
const lateTxt = n => n == null ? '' : n > 2 ? ` (${n} min late)` : ' (on time)';
const en = s => $('span', { class: 'tc-en', text: s });   // the small English line under an Albanian label
const hmMin = s => +s.slice(0, 2) * 60 + +s.slice(3), fmtMin = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');
const station = (s, i, n) => s.place ? 'Not a listed stop' : i === 0 || i === n - 1 ? `Stacioni ${s.name}` : s.name;   // "Stacioni Prizren" at the two ends, the stop name in between

// the stop rail: the board's departure line (full in the open row, compact in the table) and the bus device's small one
function rail(t, kind) {
  const last = t.stops.length - 1, mini = kind === 'mini', compact = kind === 'compact';
  // slow road only where this bus has not driven yet (t.front: where the road ahead of it starts; null once done or gone)
  const track = $('div', { class: 'track' }, S.sections.map((x, j) => x.extra < 3 || t.front == null || S.cum[j + 1] <= t.front + .005 ? null : (a => [
      $('div', { class: 'slow' + (x.extra >= 15 ? ' bad' : ''), style: `left:${a * 100}%;width:${(S.cum[j + 1] - a) * 100}%` }),
      mini ? null : $('span', { class: 'slowl' + (x.extra >= 15 ? ' bad' : ''), style: `left:${(a + S.cum[j + 1]) * 50}%`, text: `+${x.extra}` })])(Math.max(S.cum[j], t.front))),
    t.p != null ? $('div', { class: 'fill', style: `width:${t.p * 100}%` }) : null,
    t.stops.map((s, i) => { const passed = !s.actual && t.p != null && t.p > S.cum[i] + .01;   // the phone is past it but never recorded leaving (started mid-route)
      return $('i', { class: 'st' + (s.actual || passed ? ' ok' : s.no ? ' bad' : s.wait ? ' wt' : ''), style: `left:${S.cum[i] * 100}%`, title: s.name }); }),
    t.p != null && !t.ended ? $('div', { class: 'bus', style: `left:${t.p * 100}%`, title: 'Bus position from the bus device' }, ico('bus', 12, '#fff')) : null);
  if (compact) return $('div', { class: 'tc-rail compact' }, track);
  const when = (s, i, end) => { const passed = !s.actual && t.p != null && t.p > S.cum[i] + .01;
    return s.actual ? $('span', { class: s.late > 5 ? 'lt' : 'okt', text: (mini ? '' : 'left ') + s.actual }) : passed ? $('span', { class: 'okt', text: 'passed' })
      : s.eta ? (mini ? '' : 'about ') + s.eta : end ? null : s.sched; };
  if (mini) return $('div', { class: 'tc-rail mini' }, track, $('div', { class: 'labs' }, t.stops.map((s, i) =>
    $('span', { class: 'lab' + (i === 0 ? ' first' : i === last ? ' last' : ''), style: `left:${S.cum[i] * 100}%` }, $('b', { text: s.name }), when(s, i)))));
  return $('div', { class: 'tc-rail' }, $('span', { class: 'big', text: t.stops[0].sched }), track, $('span', { class: 'big', text: t.stops[last].sched }),
    $('span', { class: 'end' }, $('b', { text: t.stops[0].name }), when(t.stops[0], 0, true)),
    $('div', { class: 'labs' }, t.stops.slice(1, last).map((s, k) => $('span', { class: 'lab', style: `left:${S.cum[k + 1] * 100}%` }, $('b', { text: s.name }), when(s, k + 1)))),
    $('span', { class: 'end r' }, $('b', { text: t.stops[last].name }), when(t.stops[last], last, true)));
}

// ---------- the admin shell (staff views) ----------
const NAV = [['Today'], ['Live board', 'staff.html#board', 'board'], ['Road', 'staff.html#road', 'road'], ['Cases'], ['This week\'s cases', 'index.html#team'], ['Rider page preview', 'index.html#rider'],
  ['Operator link', 'index.html#operator'], ['Evidence'], ['Proof', 'index.html#proof'], ['What changes where', 'index.html#changes']];
const NAVICO = { board: 'a-board', road: 'a-road', 'index.html#team': 'a-team', 'index.html#rider': 'a-rider', 'index.html#operator': 'a-operator', 'index.html#proof': 'a-proof', 'index.html#changes': 'a-changes' };
const use = id => Object.assign($('span', { class: 'ix-i', 'aria-hidden': 'true', style: 'display:inline-flex' }), { innerHTML: `<svg class="ico"><use href="#${id}"/></svg>` });   // the same sprite as index.html
const ADMLOGO = 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0idXRmLTgiPz4NCjwhLS0gR2VuZXJhdG9yOiBBZG9iZSBJbGx1c3RyYXRvciAyNi4xLjAsIFNWRyBFeHBvcnQgUGx1Zy1JbiAuIFNWRyBWZXJzaW9uOiA2LjAwIEJ1aWxkIDApICAtLT4NCjxzdmcgdmVyc2lvbj0iMS4xIiBpZD0iTGF5ZXJfMSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4bWxuczp4bGluaz0iaHR0cDovL3d3dy53My5vcmcvMTk5OS94bGluayIgeD0iMHB4IiB5PSIwcHgiDQoJIHZpZXdCb3g9IjAgMCA3NzIgMTM2IiBzdHlsZT0iZW5hYmxlLWJhY2tncm91bmQ6bmV3IDAgMCA3NzIgMTM2OyIgeG1sOnNwYWNlPSJwcmVzZXJ2ZSI+DQo8c3R5bGUgdHlwZT0idGV4dC9jc3MiPg0KCS5zdDB7ZmlsbDp1cmwoI1NWR0lEXzFfKTt9DQoJLnN0MXtmaWxsOnVybCgjU1ZHSURfMDAwMDAxMzIwNjk1NDcwNDc1Nzg0MjUyNzAwMDAwMDcxMDE0NDY0MTY3NjAzOTY3MjVfKTt9DQoJLnN0MntmaWxsOiNEMUQyRDI7fQ0KCS5zdDN7ZmlsbDp1cmwoI1NWR0lEXzAwMDAwMTUyMjUxMDk0MDI3MDczMzcyNzgwMDAwMDAxNjk0MDc0ODMzOTM1MTk2MDUyXyk7fQ0KCS5zdDR7ZmlsbDp1cmwoI1NWR0lEXzAwMDAwMTI4NDcyNjAwMDM5NjI3NTg0NjgwMDAwMDE4MDI2NzQ3NDQ5MDEyOTI5OTcyXyk7fQ0KCS5zdDV7ZmlsbDp1cmwoI1NWR0lEXzAwMDAwMDY3OTU4NTY5MjM0MzQ3NzY1NzQwMDAwMDA3MDU1ODAxMTM3Mjk1NzQ4MjY2Xyk7fQ0KCS5zdDZ7ZmlsbDp1cmwoI1NWR0lEXzAwMDAwMTUyMjM5MDQ2MzUwMDM5NjUxODAwMDAwMDA5NjA3Nzc5NTc1MzA4NjA1ODUyXyk7fQ0KCS5zdDd7ZmlsbDp1cmwoI1NWR0lEXzAwMDAwMDY1MDcxNzAwMzUxOTY4NzE1MjEwMDAwMDE0MzcyMzc0MzQ3NTQ1OTg5MDIwXyk7fQ0KCS5zdDh7ZmlsbDp1cmwoI1NWR0lEXzAwMDAwMTAzOTc2ODE4MTgwOTYyMjM4OTMwMDAwMDA3NTA5MjAwNjU4NTYzNjQ2ODU4Xyk7fQ0KPC9zdHlsZT4NCjxnPg0KCTxsaW5lYXJHcmFkaWVudCBpZD0iU1ZHSURfMV8iIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4MT0iMzEuMzU5NiIgeTE9IjkuMjMwNiIgeDI9IjcxLjc5MzMiIHkyPSI5LjIzMDYiPg0KCQk8c3RvcCAgb2Zmc2V0PSIwIiBzdHlsZT0ic3RvcC1jb2xvcjojRUQyRTdCIi8+DQoJCTxzdG9wICBvZmZzZXQ9IjEiIHN0eWxlPSJzdG9wLWNvbG9yOiNGMDVBMkMiLz4NCgk8L2xpbmVhckdyYWRpZW50Pg0KCTxwYXRoIGNsYXNzPSJzdDAiIGQ9Ik0zNy40NiwzLjEzYy0zLjM2LDAtNi4xLDIuNzQtNi4xLDYuMXMyLjc1LDYuMSw2LjEsNi4xaDI4LjIzYzMuMzYsMCw2LjEtMi43NCw2LjEtNi4xcy0yLjc1LTYuMS02LjEtNi4xDQoJCUgzNy40NnoiLz4NCgkNCgkJPGxpbmVhckdyYWRpZW50IGlkPSJTVkdJRF8wMDAwMDA2NzkxNjI4MDkyOTg4MzcwODUxMDAwMDAwMDUyNTQ1NzI4NDk4MzQ2NTYxOF8iIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4MT0iNi44MzcyIiB5MT0iNzYuODM5NiIgeDI9Ijk2LjMxODUiIHkyPSI3Ni44Mzk2Ij4NCgkJPHN0b3AgIG9mZnNldD0iMCIgc3R5bGU9InN0b3AtY29sb3I6I0VEMkU3QiIvPg0KCQk8c3RvcCAgb2Zmc2V0PSIxIiBzdHlsZT0ic3RvcC1jb2xvcjojRjA1QTJDIi8+DQoJPC9saW5lYXJHcmFkaWVudD4NCgk8cGF0aCBzdHlsZT0iZmlsbDp1cmwoI1NWR0lEXzAwMDAwMDY3OTE2MjgwOTI5ODgzNzA4NTEwMDAwMDAwNTI1NDU3Mjg0OTgzNDY1NjE4Xyk7IiBkPSJNMTcuODQsOTMuODVWNDkuMzgNCgkJYzAtOS42Myw3Ljg0LTE3LjQ2LDE3LjQ3LTE3LjQ2aDMyLjU0YzkuNjMsMCwxNy40Niw3LjgzLDE3LjQ2LDE3LjQ2djQ0LjQ3YzAsOS42My03LjgzLDE3LjQ2LTE3LjQ2LDE3LjQ2SDM1LjMxDQoJCUMyNS42OCwxMTEuMzEsMTcuODQsMTAzLjQ4LDE3Ljg0LDkzLjg1IE0zNS4zMSwyMC45MWMtMTUuNywwLTI4LjQ3LDEyLjc3LTI4LjQ3LDI4LjQ3djQ0LjQ3YzAsMTQuMjEsMTAuNDcsMjUuOTgsMjQuMSwyOC4xdjQuNzMNCgkJYzAsMy4zNSwyLjc1LDYuMSw2LjEsNi4xYzMuMzYsMCw2LjEtMi43NSw2LjEtNi4xdi00LjM1aDE2Ljg4djQuMzVjMCwzLjM1LDIuNzUsNi4xLDYuMSw2LjFjMy4zNiwwLDYuMS0yLjc1LDYuMS02LjF2LTQuNzMNCgkJYzEzLjYyLTIuMTEsMjQuMS0xMy44OSwyNC4xLTI4LjFWNDkuMzhjMC0xNS43LTEyLjc3LTI4LjQ3LTI4LjQ3LTI4LjQ3SDM1LjMxeiIvPg0KCTxwYXRoIGNsYXNzPSJzdDIiIGQ9Ik0xODcuNDIsMTI2LjI4YzIuNjEtMy4yMSwzLjk0LTcuNzcsMy45NC0xMy41N1YzMy43NmgtOC43NGwtMC40Niw2LjcybC0wLjQzLTAuNjgNCgkJYy0zLjExLTQuODUtOC42Ny03LjMxLTE2LjUzLTcuMzFjLTcuODgsMC0xNC4yOCwyLjI2LTE5LjAyLDYuNzNjLTQuNzQsNC40Ni03LjE0LDEwLjgzLTcuMTQsMTguOTR2MjAuODkNCgkJYzAsOC40OSwyLjI4LDE1LjAzLDYuNzksMTkuNDRjNC41MSw0LjQxLDEwLjgzLDYuNjUsMTguODEsNi42NWM3Ljk1LDAsMTMuNTUtMi42NSwxNi42Ny03Ljg2bDAuNDktMC44M3YxNS40MQ0KCQljMCw3LjItMy4xOCwxMS43OC05LjQ2LDEzLjY0bDIuMzcsNy4zNkMxODAuNTcsMTMxLjY2LDE4NC44NSwxMjkuNDUsMTg3LjQyLDEyNi4yOCBNMTc3LjE3LDkxLjIzYy0zLjA4LDMuMjctNy4yMiw0LjkyLTEyLjMyLDQuOTINCgkJYy01LjEsMC05LjEyLTEuNDctMTEuOTctNC4zNWMtMi44NC0yLjg5LTQuMjgtNy4wOC00LjI4LTEyLjQ1VjU4Ljg3YzAtNS43NSwxLjU2LTEwLjEzLDQuNjQtMTMuMDJjMy4wNy0yLjg4LDcuMDUtNC4zNSwxMS44Mi00LjM1DQoJCWM0Ljc2LDAsOC43OCwxLjM3LDExLjk1LDQuMDZjMy4xOCwyLjcxLDQuNzksNi43MSw0Ljc5LDExLjkxVjc3LjFDMTgxLjgsODMuMjEsMTgwLjI0LDg3Ljk3LDE3Ny4xNyw5MS4yMyIvPg0KCTxyZWN0IHg9IjIyOC41MyIgeT0iMzMuNzYiIGNsYXNzPSJzdDIiIHdpZHRoPSI5LjU2IiBoZWlnaHQ9IjY5LjcxIi8+DQoJPHBhdGggY2xhc3M9InN0MiIgZD0iTTIzNy4zMyw2LjA2Yy0xLjA3LTEuMDYtMi4zNS0xLjYxLTMuODEtMS42MWMtMS40NiwwLTIuNzcsMC41Ny0zLjg4LDEuNjdjLTEuMTEsMS4xMS0xLjY3LDIuMzktMS42NywzLjgxDQoJCWMwLDEuNDIsMC41NywyLjcsMS42NywzLjgxYzEuMTEsMS4xMSwyLjQxLDEuNjcsMy44OCwxLjY3YzEuNDYsMCwyLjc0LTAuNTQsMy44MS0xLjYxYzEuMDgtMS4wOCwxLjYtMi4zNSwxLjYtMy44OA0KCQlDMjM4LjkzLDguNDMsMjM4LjM5LDcuMTMsMjM3LjMzLDYuMDYiLz4NCgk8cGF0aCBjbGFzcz0ic3QyIiBkPSJNMjY1LjgzLDQ0LjE0YzIuNzktMS44NCw2LTIuNzgsOS41NC0yLjc4YzMuMzgsMCw0LjMxLDAuMDgsNy40MSwxLjA0bDIuMzgtOC45OQ0KCQljLTMuMzItMC42NC00LjM1LTAuNjQtNi45OS0wLjYzaC0wLjYzYy02LjM2LDAtMTEuNjgsMS41NC0xNS44Miw0LjU3bC0wLjQyLDAuMzF2LTMuOWgtOS4yOHY2OS43MWg5LjU2VjUxLjcyDQoJCUMyNjEuNTgsNDguNTYsMjYzLjAxLDQ2LDI2NS44Myw0NC4xNCIvPg0KCTxwYXRoIGNsYXNzPSJzdDIiIGQ9Ik0zNzcuOTMsMzMuNzZoLTE0Ljg2di03YzAtNS4zOSwxLjIxLTkuMDcsMy42MS0xMC45M2MyLjM3LTEuODUsNS4xMi0yLjc5LDguMTYtMi43OQ0KCQljMC45NCwwLDEuOTksMC4wOCwzLjEsMC4yNGwtMC4wNC04LjQ2Yy0wLjM2LTAuMS0wLjY1LTAuMi0wLjktMC4yOGMtMC43Ny0wLjI1LTEuMTItMC4zNi0yLjMtMC4zNmMtNC4xNCwwLTguMzUsMS4xMi0xMi40OSwzLjMzDQoJCWMtMi41NiwxLjI4LTQuNjksMy42Mi02LjMzLDYuOTZjLTEuNjYsMy4zNi0yLjUsNy41LTIuNSwxMi4yOXY3Ni43aDkuN3YtNjAuN2gxNC44NUwzNzcuOTMsMzMuNzZ6Ii8+DQoJPHBhdGggY2xhc3M9InN0MiIgZD0iTTIxMC4xNiw0LjQ2Yy0xLjUxLDAtMi44NCwwLjU0LTMuOTUsMS42MWMtMS4xMSwxLjA2LTEuNjcsMi4zNy0xLjY3LDMuODdjMCwxLjUzLDAuNTUsMi43OSwxLjY3LDMuODcNCgkJYzEuMTEsMS4wNywyLjQyLDEuNjEsMy44OCwxLjYxYzEuNDYsMCwyLjc0LTAuNTQsMy44MS0xLjZjMS4wOC0xLjA4LDEuNi0yLjM1LDEuNi0zLjg4YzAtMS41MS0wLjUyLTIuODEtMS41NC0zLjg4DQoJCUMyMTIuOTUsNSwyMTEuNjcsNC40NiwyMTAuMTYsNC40NiIvPg0KCTxwYXRoIGNsYXNzPSJzdDIiIGQ9Ik0yMTQuNjcsMzMuNzZoLTkuNTZ2NzYuOTljMCw0LjgxLTEuMiw4LjU1LTMuNTgsMTEuMTJjLTAuOTYsMC45Ni0yLjE2LDEuOC0zLjU4LDIuNTENCgkJYy0xLjI4LDAuNjQtMi4zMSwwLjk5LTMuMTUsMS4wNmwxLjgzLDcuMzNjNC45NS0wLjA1LDkuMTgtMS44MywxMi41Ny01LjMyYzMuNDQtMy41Myw1LjI4LTcuOTgsNS40Ni0xMy4yMVYzMy43NnoiLz4NCgk8cGF0aCBjbGFzcz0ic3QyIiBkPSJNMjg4LjcyLDY3LjAzYy0xLjE4LDIuMTktMS45NSw0LjU3LTIuMzEsNy4xMWMtMC4xMSwwLjk4LTAuMTgsMS44Ny0wLjIxLDIuNzFjLTAuMSwyLjc5LDAuMDgsNS45MywwLjU4LDkuODYNCgkJYzAuMTQsMS4xNSwwLjM3LDIuMywwLjcsMy42MWMyLjI1LDYuMiw3LjM0LDExLjEsMTMuNjIsMTMuMTFjMi4xMiwwLjY4LDQuMzEsMS4wMiw2LjUyLDEuMDJsMzIuMzksMGwwLjM1LTAuMDFsMC4wMS0wLjM2DQoJCWMwLjA0LTEuMzksMC4wMi0yLjgxLDAtNC4xN1Y5OS45Yy0wLjAxLTAuNjktMC4wMi0xLjM4LTAuMDItMi4wNmwtMC4wMi0zLjY4Yy0wLjA3LTEyLjkzLTAuMTQtMjUuMTQtMC4xOC0zOC4wN2wtMC4wMS0wLjcyDQoJCWMtMC4xNy0xLjA1LTAuMy0yLjYzLTAuMjktMy41OWwtMC4wMS0wLjA2Yy0xLjE3LTYuODMtNC4yNS0xMS4zMy05Ljk4LTE0LjU3Yy0wLjgxLTAuNDUtMS41Ny0wLjgzLTIuMzMtMS4xNg0KCQljLTAuODItMC4zNS0xLjY0LTAuNjUtMi40NS0wLjg4Yy0wLjktMC4yNS0xLjc5LTAuNDYtMi42NC0wLjYzYy0xLjAxLTAuMi0xLjktMC4zNC0yLjcxLTAuNDRjLTAuOTQtMC4xMi0xLjgyLTAuMi0yLjY3LTAuMjYNCgkJYy0wLjk4LTAuMDctMS44Ni0wLjEyLTIuNjktMC4xNWgwaC0wLjA0Yy0zLjUzLTAuMjEtNy4zNy0wLjE0LTExLjA4LTAuMDdsLTQuOTYsMC4wN3Y5LjUzaDE3LjY2YzExLjA0LDEuMjcsMTQuMSwzLjAyLDE0LjYyLDEyLjk2DQoJCWwwLjA0LDAuNjJsLTEuMzItMC4xNGMtMi4wNy0wLjE2LTQuNTItMC4zNC02LjkyLTAuNDZjLTIuMTQtMC4xLTQuMDgtMC4xNS01Ljg5LTAuMTVjLTAuNDIsMC0wLjgzLDAtMS4yNCwwLjAxDQoJCWMtMi41MSwwLjAyLTQuOTIsMC4xNi03LjE2LDAuMzljLTIuMzcsMC4yNS00LjU3LDAuNjMtNi41NiwxLjEzYy0zLjYsMS4wMy02LDIuMTgtOCwzLjgzQzI5MS45Nyw2Mi42NSwyOTAuNTMsNjQuMzUsMjg4LjcyLDY3LjAzDQoJCSBNMjk1LjQ2LDc3Ljk5YzAuMDEtMC41NSwwLjAzLTEuMDYsMC4wOC0xLjUyYzAuMDQtMC40OSwwLjEyLTAuOTcsMC4yMi0xLjQ4YzAuNDQtMi4xNywxLjM5LTQuMDksMi44My01LjY5DQoJCWMxLjQtMS41NiwzLjI4LTIuODMsNS42LTMuNzljMS44MS0wLjc1LDMuOTItMS4zMiw2LjI4LTEuNjljMi4zMS0wLjM3LDQuODktMC41NSw3LjY1LTAuNTRjMS45LDAuMDEsMy44NywwLjEsNS44NCwwLjI4DQoJCWMyLjQ3LDAuMjMsNC41NSwwLjU1LDUuODYsMC43OGwwLjYyLDAuMTFjMC4xNCwwLjAzLDAuMjgsMC4wNiwwLjQsMC4wOWwwLjIsMC4wNXYzMi44M2wtMTIuMi0wLjAydi0wLjI2bC0wLjAzLDAuMjYNCgkJYy0wLjc4LDAtMS41OSwwLjAxLTIuNC0wLjAxbC0wLjM0LDBjLTMuMTUtMC4wNS02LjEyLTAuMS04LjkzLTAuNzdjLTMuMzQtMC43OS01LjkyLTIuMzItOC4xLTQuNzljLTAuNTktMC42Ny0xLjEyLTEuMzktMS41NS0yLjEzDQoJCWMtMC40NC0wLjczLTAuODEtMS41Mi0xLjExLTIuMzZjLTAuMjgtMC43OS0wLjUtMS42Mi0wLjY1LTIuNDdjLTAuMTUtMC44My0wLjIzLTEuNzEtMC4yNS0yLjYybC0wLjAzLTIuMTJMMjk1LjQ2LDc3Ljk5eiIvPg0KCTxwYXRoIGNsYXNzPSJzdDIiIGQ9Ik0zNDAuNjQsOTkuOTFMMzQwLjY0LDk5LjkxeiIvPg0KCTxwYXRoIGNsYXNzPSJzdDIiIGQ9Ik0zODUuMjEsNjcuMDNjLTEuMTgsMi4xOS0xLjk1LDQuNTctMi4zMSw3LjExYy0wLjExLDAuOTctMC4xOCwxLjg2LTAuMjEsMi43MWMtMC4xLDIuNzksMC4wOCw1LjkzLDAuNTgsOS44Ng0KCQljMC4xNCwxLjE1LDAuMzcsMi4zLDAuNywzLjYxYzIuMjUsNi4yLDcuMzQsMTEuMSwxMy42MiwxMy4xMWMyLjEyLDAuNjgsNC4zMSwxLjAyLDYuNTIsMS4wMmwzMi4zOSwwbDAuMzUtMC4wMWwwLjAxLTAuMzYNCgkJYzAuMDQtMS4zOCwwLjAyLTIuNzksMC00LjE2Vjk5LjljLTAuMDEtMC42OS0wLjAyLTEuMzgtMC4wMi0yLjA2bC0wLjAyLTMuNTVjLTAuMDctMTIuOTUtMC4xNC0yNS4xOC0wLjE4LTM4LjJsLTAuMDEtMC43Mg0KCQljLTAuMTctMS4wNS0wLjMtMi42My0wLjI5LTMuNTlsLTAuMDEtMC4wNmMtMS4xNy02LjgzLTQuMjUtMTEuMzMtOS45OC0xNC41N2MtMC44MS0wLjQ1LTEuNTctMC44My0yLjMzLTEuMTYNCgkJYy0wLjgyLTAuMzUtMS42NC0wLjY1LTIuNDUtMC44OGMtMC45LTAuMjUtMS43OS0wLjQ2LTIuNjQtMC42M2MtMS4wMS0wLjItMS45LTAuMzQtMi43MS0wLjQ0Yy0wLjk0LTAuMTItMS44Mi0wLjItMi42Ny0wLjI2DQoJCWMtMC45OC0wLjA3LTEuODYtMC4xMi0yLjY5LTAuMTVoMGgtMC4wNGMtMy41My0wLjIxLTcuMzctMC4xNC0xMS4wOC0wLjA3bC00Ljk2LDAuMDd2OS41M2gxNy42NmMxMS4wNCwxLjI3LDE0LjEsMy4wMiwxNC42MiwxMi45Ng0KCQlsMC4wNCwwLjYybC0xLjMyLTAuMTRjLTIuMDctMC4xNi00LjUyLTAuMzQtNi45Mi0wLjQ2Yy0yLjE0LTAuMS00LjA4LTAuMTUtNS44OS0wLjE1Yy0wLjQyLDAtMC44MywwLTEuMjQsMC4wMQ0KCQljLTIuNTEsMC4wMi00LjkyLDAuMTYtNy4xNiwwLjM5Yy0yLjM3LDAuMjUtNC41NywwLjYzLTYuNTYsMS4xM2MtMy42LDEuMDMtNiwyLjE4LTgsMy44M0MzODguNDYsNjIuNjUsMzg3LjAyLDY0LjM1LDM4NS4yMSw2Ny4wMw0KCQkgTTM5MS45NSw3Ny45OWMwLjAxLTAuNTUsMC4wMy0xLjA2LDAuMDgtMS41MmMwLjA0LTAuNDksMC4xMi0wLjk3LDAuMjItMS40OGMwLjQ0LTIuMTcsMS4zOS00LjA5LDIuODMtNS42OQ0KCQljMS40LTEuNTYsMy4yOC0yLjgzLDUuNi0zLjc5YzEuODEtMC43NSwzLjkyLTEuMzIsNi4yOC0xLjY5YzIuMzEtMC4zNyw0Ljg5LTAuNTUsNy42NS0wLjU0YzEuOSwwLjAxLDMuODcsMC4xLDUuODQsMC4yOA0KCQljMi40NywwLjIzLDQuNTUsMC41NSw1Ljg2LDAuNzhsMC42MiwwLjExYzAuMTQsMC4wMywwLjI4LDAuMDYsMC40LDAuMDlsMC4yLDAuMDV2MzIuODNsLTEyLjItMC4wMnYtMC4yNmwtMC4wMywwLjI2DQoJCWMtMC43OCwwLTEuNTksMC4wMS0yLjQtMC4wMWwtMC4zNCwwYy0zLjE1LTAuMDUtNi4xMi0wLjEtOC45My0wLjc3Yy0zLjM0LTAuNzktNS45MS0yLjMyLTguMS00Ljc5Yy0wLjU5LTAuNjctMS4xMi0xLjM5LTEuNTUtMi4xMw0KCQljLTAuNDQtMC43Mi0wLjgxLTEuNTItMS4xMS0yLjM2Yy0wLjI4LTAuNzktMC41LTEuNjItMC42NS0yLjQ3Yy0wLjE1LTAuODMtMC4yMy0xLjcxLTAuMjUtMi42MmwtMC4wMy0yLjEyTDM5MS45NSw3Ny45OXoiLz4NCgkNCgkJPGxpbmVhckdyYWRpZW50IGlkPSJTVkdJRF8wMDAwMDE0NjQ2NDMyNDI5OTY3MDEyMzcyMDAwMDAwMDU3MTk2MTM5NzAwNTIwNTkyNV8iIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4MT0iNDIwLjg3MzgiIHkxPSIxMS45MjQ3IiB4Mj0iNzc0LjAzMTIiIHkyPSIxMzcuNzg0Ij4NCgkJPHN0b3AgIG9mZnNldD0iMCIgc3R5bGU9InN0b3AtY29sb3I6I0VEMkU3QiIvPg0KCQk8c3RvcCAgb2Zmc2V0PSIxIiBzdHlsZT0ic3RvcC1jb2xvcjojRjA1QTJDIi8+DQoJPC9saW5lYXJHcmFkaWVudD4NCgk8cGF0aCBzdHlsZT0iZmlsbDp1cmwoI1NWR0lEXzAwMDAwMTQ2NDY0MzI0Mjk5NjcwMTIzNzIwMDAwMDAwNTcxOTYxMzk3MDA1MjA1OTI1Xyk7IiBkPSJNNTgxLjUyLDk1LjA4bC0wLjM0LTAuMDENCgkJYy0zLjA4LTAuMDUtNi0wLjEtOC43LTAuNzRjLTMuMTItMC43NC01LjUyLTIuMTYtNy41Ni00LjQ2Yy0wLjU1LTAuNjItMS4wMy0xLjI4LTEuNDMtMS45N2MtMC40LTAuNjYtMC43NC0xLjQtMS4wMi0yLjE4DQoJCWMtMC4yNi0wLjc0LTAuNDctMS41MS0wLjYtMi4zYy0wLjE0LTAuNzgtMC4yMi0xLjYtMC4yMy0yLjQ0bC0wLjAzLTIuMWwwLjAxLTIuMTJjMC4wMS0wLjUxLDAuMDMtMSwwLjA4LTEuNDQNCgkJYzAuMDQtMC40NSwwLjExLTAuODksMC4yLTEuMzZjMC40MS0xLjk5LDEuMjctMy43NCwyLjU4LTUuMmMxLjI5LTEuNDQsMy4wNS0yLjYyLDUuMjEtMy41MmMxLjc0LTAuNzIsMy43Ny0xLjI3LDYuMDQtMS42Mw0KCQljMi4zMS0wLjM3LDQuODItMC41NCw3LjQ4LTAuNTJjMS44NywwLjAxLDMuODEsMC4xLDUuNzUsMC4yOGMyLjQ0LDAuMjMsNC40OCwwLjU1LDUuNzcsMC43N2wwLjM2LDAuMDdWOTUuMWwtMTAuODMtMC4wMXYtMC4wMQ0KCQlsLTAuNSwwLjAxYy0wLjI4LDAtMC41NSwwLTAuODMsMEM1ODIuNDYsOTUuMDgsNTgxLjk5LDk1LjA4LDU4MS41Miw5NS4wOCBNNTY4LjM0LDMxLjIybC02LDAuMDl2MTEuNjNoMTguNjQNCgkJYzEwLjMxLDEuMTksMTMuMDQsMi42NiwxMy42MSwxMS4zNGwtMC4xLTAuMDFjLTIuMDktMC4xNi00LjU2LTAuMzUtNi45NS0wLjQ1Yy0yLjY0LTAuMTItNC45OS0wLjE3LTcuMTktMC4xNA0KCQljLTIuNTUsMC4wMy00Ljk5LDAuMTYtNy4yNiwwLjRjLTIuNDMsMC4yNS00LjY5LDAuNjUtNi43NCwxLjE2Yy0zLjc2LDEuMDgtNi4yNiwyLjI4LTguMzgsNC4wM2MtMS42NSwxLjM3LTMuMTUsMy4xMy01LjAyLDUuOTINCgkJbC0wLjA1LDAuMDhjLTEuMjMsMi4zLTIuMDUsNC44MS0yLjQzLDcuNDhjLTAuMTIsMS4wMS0wLjE5LDEuOTItMC4yMiwyLjhjLTAuMSwyLjg0LDAuMDgsNi4wMywwLjU5LDEwLjAzDQoJCWMwLjE1LDEuMTksMC4zOCwyLjM4LDAuNzMsMy43NmwwLjAyLDAuMDhjMi4zNiw2LjUxLDcuNzEsMTEuNjUsMTQuMjksMTMuNzVjMi4yMiwwLjcxLDQuNTIsMS4wNyw2Ljg0LDEuMDdsMzIuNCwwbDEuMzctMC4wMg0KCQlsMC4wNC0xLjM3YzAuMDQtMS4zMywwLjAyLTIuNjksMC00LjAxdi0wLjA2YzAtMC4wNCwwLTAuMDcsMC0wLjExVjk4LjVjLTAuMDEtMC42NC0wLjAyLTEuMjgtMC4wMi0xLjkybC0wLjAyLTMuNzENCgkJYy0wLjA3LTEyLjg4LTAuMTQtMjUuMDQtMC4xOC0zOC4wNWwtMC4wMS0wLjc1bC0wLjAxLTAuMTNjLTAuMTYtMC45OS0wLjI4LTIuNTItMC4yOC0zLjQ0bC0wLjAyLTAuMjINCgkJYy0xLjIzLTcuMTgtNC40Ny0xMS45MS0xMC41MS0xNS4zMWMtMC44NC0wLjQ3LTEuNjQtMC44Ny0yLjQzLTEuMjFjLTAuODUtMC4zNy0xLjcyLTAuNjgtMi41OC0wLjk0DQoJCWMtMC45Mi0wLjI2LTEuODQtMC40Ny0yLjcyLTAuNjVjLTEuMDMtMC4yLTEuOTUtMC4zNS0yLjc4LTAuNDVjLTAuOTctMC4xMi0xLjg2LTAuMjEtMi43Mi0wLjI3Yy0wLjk5LTAuMDctMS44OC0wLjEyLTIuNzMtMC4xNQ0KCQlsLTAuMDcsMGMtMS43OC0wLjExLTMuNjMtMC4xNC01LjQ5LTAuMTRDNTcyLjA5LDMxLjE1LDU3MC4yLDMxLjE4LDU2OC4zNCwzMS4yMiIvPg0KCQ0KCQk8bGluZWFyR3JhZGllbnQgaWQ9IlNWR0lEXzAwMDAwMDEyNDU1MDM1OTk3NjAxMTA4MTkwMDAwMDE3ODY3MTgwNDkzNzk1OTg3NTg2XyIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIHgxPSI0MTQuODY0NSIgeTE9IjI4Ljc4NjYiIHgyPSI3NjguMDIxOSIgeTI9IjE1NC42NDU5Ij4NCgkJPHN0b3AgIG9mZnNldD0iMCIgc3R5bGU9InN0b3AtY29sb3I6I0VEMkU3QiIvPg0KCQk8c3RvcCAgb2Zmc2V0PSIxIiBzdHlsZT0ic3RvcC1jb2xvcjojRjA1QTJDIi8+DQoJPC9saW5lYXJHcmFkaWVudD4NCgk8cG9seWdvbiBzdHlsZT0iZmlsbDp1cmwoI1NWR0lEXzAwMDAwMDEyNDU1MDM1OTk3NjAxMTA4MTkwMDAwMDE3ODY3MTgwNDkzNzk1OTg3NTg2Xyk7IiBwb2ludHM9IjQ0NC45OSwzLjEzIDQ0NC45OSwxNi4xNyANCgkJNDY3LjE3LDE2LjE3IDQ2Ny4xNywxMDQuNTggNDgwLjM2LDEwNC41OCA0ODAuMzYsMTYuMTcgNTAzLjI2LDE2LjE3IDUwMy4yNiwzLjEzIAkiLz4NCgkNCgkJPGxpbmVhckdyYWRpZW50IGlkPSJTVkdJRF8wMDAwMDEwNTQyODk3MjIzMDY2ODkwNzk4MDAwMDAwOTE5MDk1MDE2NTMyNjEwMTQzOV8iIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4MT0iNDE1LjE1MTciIHkxPSIyNy45ODA2IiB4Mj0iNzY4LjMwOTEiIHkyPSIxNTMuODM5OSI+DQoJCTxzdG9wICBvZmZzZXQ9IjAiIHN0eWxlPSJzdG9wLWNvbG9yOiNFRDJFN0IiLz4NCgkJPHN0b3AgIG9mZnNldD0iMSIgc3R5bGU9InN0b3AtY29sb3I6I0YwNUEyQyIvPg0KCTwvbGluZWFyR3JhZGllbnQ+DQoJPHBhdGggc3R5bGU9ImZpbGw6dXJsKCNTVkdJRF8wMDAwMDEwNTQyODk3MjIzMDY2ODkwNzk4MDAwMDAwOTE5MDk1MDE2NTMyNjEwMTQzOV8pOyIgZD0iTTUyMi4zOCwzNC4xNGwtMC41OC0yLjE4aC0xMi40NnY3Mi42Mg0KCQloMTMuMTlWNTQuNDNjMC00LjgzLDIuNjEtOC4yMSw3LjgzLTEwLjE1YzIuMjItMC43Nyw0LjU5LTEuMTYsNy4xLTEuMTZjMi41MSwwLDUuMDcsMC42Myw3LjY4LDEuODhsMy4xOS0xMi42MQ0KCQljLTUuNi0xLjA2LTkuMjgtMS42LTExLjAyLTEuNkM1MzEuNzEsMzAuODEsNTI2LjczLDMxLjkyLDUyMi4zOCwzNC4xNCIvPg0KCQ0KCQk8bGluZWFyR3JhZGllbnQgaWQ9IlNWR0lEXzAwMDAwMDg0NTIyMzk2MTYwNjQxNDI4NDQwMDAwMDA0Mjc4NzQ2ODU0MzcwNjI5ODE4XyIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIHgxPSI0MjkuNzgxOSIgeTE9Ii0xMy4wNzE0IiB4Mj0iNzgyLjkzOTMiIHkyPSIxMTIuNzg3OSI+DQoJCTxzdG9wICBvZmZzZXQ9IjAiIHN0eWxlPSJzdG9wLWNvbG9yOiNFRDJFN0IiLz4NCgkJPHN0b3AgIG9mZnNldD0iMSIgc3R5bGU9InN0b3AtY29sb3I6I0YwNUEyQyIvPg0KCTwvbGluZWFyR3JhZGllbnQ+DQoJPHBvbHlnb24gc3R5bGU9ImZpbGw6dXJsKCNTVkdJRF8wMDAwMDA4NDUyMjM5NjE2MDY0MTQyODQ0MDAwMDAwNDI3ODc0Njg1NDM3MDYyOTgxOF8pOyIgcG9pbnRzPSI2NjIuMSwzMS45NyA2NDYuNzMsODMuMjggDQoJCTYzMS4yMywzMS45NyA2MTYuODgsMzEuOTcgNjM5Ljc4LDEwNC41OCA2NTMuNTUsMTA0LjU4IDY3Ni4zLDMxLjk3IAkiLz4NCgkNCgkJPGxpbmVhckdyYWRpZW50IGlkPSJTVkdJRF8wMDAwMDE3MDk4NzU0MTIzMzE0Mzc5MzUxMDAwMDAxMTI1NTc0ODU4ODI5NjU5ODE5NV8iIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4MT0iNDM1LjcxOTQiIHkxPSItMjkuNzMxOCIgeDI9Ijc4OC44NzY4IiB5Mj0iOTYuMTI3NSI+DQoJCTxzdG9wICBvZmZzZXQ9IjAiIHN0eWxlPSJzdG9wLWNvbG9yOiNFRDJFN0IiLz4NCgkJPHN0b3AgIG9mZnNldD0iMSIgc3R5bGU9InN0b3AtY29sb3I6I0YwNUEyQyIvPg0KCTwvbGluZWFyR3JhZGllbnQ+DQoJPHBhdGggc3R5bGU9ImZpbGw6dXJsKCNTVkdJRF8wMDAwMDE3MDk4NzU0MTIzMzE0Mzc5MzUxMDAwMDAxMTI1NTc0ODU4ODI5NjU5ODE5NV8pOyIgZD0iTTY5OS40LDU1Ljk2YzAtMy41MiwxLjA5LTYuMzcsMy4yNi04LjU0DQoJCWMyLjE4LTIuMTgsNS4wNS0zLjI3LDguNjItMy4yN2MzLjU2LDAsNi41NSwwLjksOC45NiwyLjcxYzIuNDEsMS44MSwzLjYxLDQuNjEsMy42MSw4LjQxdjkuMDNsLTI0LjQ1LDEuMzlWNTUuOTZ6IE02OTMuNjMsMzguMzENCgkJYy00LjY4LDQuMTctNy4wMiwxMC03LjAyLDE3LjVWODQuM2MwLDEzLjUyLDguMDYsMjAuMjgsMjQuMTcsMjAuMjhjNy43OCwwLDE1LjI0LTIuMTcsMjIuMzctNi41M2wtNC43My0xMC43DQoJCWMtNi45NCwzLjcxLTEzLjAxLDUuNTYtMTguMiw1LjU2Yy0yLjg3LDAtNS4zOS0wLjc0LTcuNTctMi4yMmMtMi4xOC0xLjQ4LTMuMjYtNC4wOC0zLjI2LTcuNzh2LTUuNDJsMzcuMjMtMi4wOFY1NS40DQoJCWMwLTcuMzItMi4xNS0xMy4wNC02LjQ2LTE3LjE2Yy00LjMxLTQuMTMtMTAuMy02LjE5LTE3Ljk5LTYuMTlDNzA0LjQ5LDMyLjA2LDY5OC4zMSwzNC4xNCw2OTMuNjMsMzguMzEiLz4NCgkNCgkJPGxpbmVhckdyYWRpZW50IGlkPSJTVkdJRF8wMDAwMDE1MDA4Nzc2MDA0Mzk2MDczODQ5MDAwMDAwMTQ0MDMzNDIwNzQ5MzcyNTg3M18iIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4MT0iNDQ1LjY3MDciIHkxPSItNTcuNjU0NiIgeDI9Ijc5OC44MjgxIiB5Mj0iNjguMjA0NyI+DQoJCTxzdG9wICBvZmZzZXQ9IjAiIHN0eWxlPSJzdG9wLWNvbG9yOiNFRDJFN0IiLz4NCgkJPHN0b3AgIG9mZnNldD0iMSIgc3R5bGU9InN0b3AtY29sb3I6I0YwNUEyQyIvPg0KCTwvbGluZWFyR3JhZGllbnQ+DQoJDQoJCTxyZWN0IHg9Ijc1MS45NyIgeT0iMy4xMyIgc3R5bGU9ImZpbGw6dXJsKCNTVkdJRF8wMDAwMDE1MDA4Nzc2MDA0Mzk2MDczODQ5MDAwMDAwMTQ0MDMzNDIwNzQ5MzcyNTg3M18pOyIgd2lkdGg9IjEzLjE5IiBoZWlnaHQ9IjEwMS40NSIvPg0KPC9nPg0KPC9zdmc+DQo=';
const shell = (title, sub, ...body) => [
  $('header', { class: 'adm-top' }, $('div', { style: 'display:flex;align-items:center;min-width:0' },
    $('a', { class: 'adm-logo', href: 'index.html#team' }, $('img', { src: ADMLOGO, width: 150, height: 26, alt: 'Gjirafa Travel admin' })),
    $('div', { class: 'adm-crumb' }, $('p', { text: 'Today' }), $('small', {}, $('span', { text: 'Today' }), ' ', $('span', { 'aria-hidden': 'true', text: '›' }), ' ', $('b', { text: title === 'Live board' ? 'Live board' : 'Road' }))))),
  $('div', { class: 'adm-shell' },
    $('aside', { class: 'adm-side' }, $('ul', { class: 'adm-nav', 'aria-label': 'Sections' }, NAV.map(([l, href, k]) => href
      ? $('li', {}, $('a', { href: k ? location.search + '#' + k : href, class: k === tab ? 'on' : false, 'aria-current': k === tab ? 'page' : false, onclick: k ? e => { e.preventDefault(); go(k); } : null }, use(NAVICO[k || href]), l))
      : $('li', { class: 'adm-nav-group', text: l })))),
    $('main', { class: 'adm-main tc-staff' }, $('div', { class: 'adm-head' }, $('div', {}, $('h1', { class: 'adm-title', text: title }), $('p', { class: 'adm-sub', text: sub }))), body))];

function board() {
  const T = S.trips, src = k => T.filter(t => !t.off && k(t.source)).length, LG = S.autolog;
  const decide = (id, approve, label, cls) => $('button', { class: cls, 'data-k': (approve ? 'ok' : 'no') + id, onclick: e => { e?.stopPropagation(); post('/api/decide', { id, approve }); }, text: label });
  const keepOpen = (id, el) => (el.addEventListener('toggle', e => e.target.open ? openD.add(id) : openD.delete(id)), el);
  const logRow = x => $('li', { class: 'tc-log' }, $('time', { text: x.at }), $('div', {}, x.text, x.msg ? keepOpen('m' + x.text, $('details', { class: 'tc-msg', open: openD.has('m' + x.text) },
    $('summary', { 'data-k': 'm' + x.text, text: 'Message to the operator' }), $('div', { class: 'tc-sqmsg', lang: 'sq', text: x.msg }), $('div', { class: 'adm-note', text: 'Sent by SMS or Viber.' }))) : null));
  const stat = (v, l, cls = '') => $('div', { class: 'adm-stat ' + cls }, $('b', { text: v }), $('span', { text: l }));
  const slow = S.sections.filter(x => x.extra >= 3);
  const counts = t => [t.pings && `${t.pings} device points`, t.rpings && `${t.rpings} points from a rider's phone`, t.wait && `${t.wait} waiting`].filter(Boolean).join(' · ');
  const said = t => { const a = t.answers; return [a.on_time && `${a.on_time} on time`, a.late && `${a.late} late` + (a.lateMin != null ? ` (${a.lateMin} min)` : ''), a.other_bus && `${a.other_bus} another bus`, a.never && `${a.never} never came`].filter(Boolean).join(' · '); };
  const fact = t => (['sched', 'unknown'].includes(t.status) ? null : t.text) || counts(t) || (t.device ? 'Bus device parked at the station' : 'No device on the road, no rider answers');
  const toggle = t => { openRows.has(t.id) ? openRows.delete(t.id) : openRows.add(t.id); render(); };
  const rows = t => { const open = openRows.has(t.id), stop = e => e?.stopPropagation();
    const flags = [t.case ? abadge(`Case: ${t.case.dates6} of 6 Sundays`, 'orange') : null,
      t.stale ? abadge(`not checked for ${t.touchedDays} days` + (t.timeYes ? ` · ${t.timeYes} of 3 riders confirmed` : '')) : null,
      t.sunday === 'no' ? abadge('not listed on Sundays') : null, t.source === 'rider-gps' ? abadge('rider\'s phone', 'orange') : null,
      t.hidden ? abadge('hidden from riders' + (t.hiddenAuto ? ', by itself' : ''), 'orange') : null,
      t.live && t.stoppedMin >= 5 && t.text.startsWith('Standing') ? abadge(`stopped ${t.stoppedMin} min`, 'orange') : null,
      t.offRoute ? abadge('off the usual road', 'orange') : null, t.status === 'lost' && t.device ? abadge(`last seen ${t.device.lastSeenMin} min ago`, 'orange') : null].filter(Boolean);
    const c = counts(t);
    return [$('tr', { class: 'tc-row' + (t.hidden ? ' dim' : '') + (open ? ' open' : ''), onclick: () => toggle(t) },
      $('td', { class: 'num' }, $('button', { class: 'tc-chev' + (open ? ' on' : ''), 'aria-expanded': open, 'aria-label': `Stops of the ${t.dep}`, 'data-k': 'x' + t.id, onclick: e => { stop(e); toggle(t); } }, ico('chevron', 16)), $('b', { text: t.dep })),
      $('td', {}, $('span', { class: 'tc-op', text: t.op, title: t.op }), $('span', { class: 'sub', text: t.bk ? 'we sell it' : 'timetable only' })),
      $('td', {}, abadge(EN[t.status], ADM[PC[t.status]] || (t.status === 'live' ? 'blue' : 'gray'))),
      $('td', { class: 'tc-where' + (t.notes.length ? ' tc-late' : ''), title: [fact(t), said(t), ...t.notes].join(' · ') }, fact(t), said(t) ? $('span', { class: 'sub', 'data-k': 'said' + t.id, text: said(t) }) : null),
      $('td', { class: 'num' + (t.late > 5 ? ' tc-late' : ''), text: t.pings && t.late > 2 ? `+${t.late} min` : '–' }),
      $('td', {}, rail(t, 'compact')),
      $('td', {}, $('div', { class: 'tc-flags' }, flags)),
      $('td', {}, $('div', { class: 'adm-row-actions' }, t.hidden ? decide('hide-' + t.id, false, 'Undo', 'adm-btn ghost sm') : null))),
      open ? $('tr', { class: 'tc-xrow' }, $('td', { colspan: 8 }, rail(t),
        $('p', { class: 'tc-xfact' }, fact(t), t.notes.length ? $('span', { class: 'sub tc-late', text: t.notes.join(' · ') }) : null, c && fact(t) !== c ? $('span', { class: 'sub', text: c }) : null))) : null]; };
  return shell('Live board', 'Sunday, Prizren → Prishtinë. The bus device is the source of truth; riders fill in where a bus sends nothing.',
    $('div', { class: 'adm-stats tc-stats' },
      stat(S.inbox.filter(x => x.can).length, 'need your OK', 'on'), stat(LG.length, 'done automatically'), stat(src(s => s === 'device'), 'buses on GPS'),
      stat(src(s => s === 'rider-gps' || s === 'riders'), 'on rider fallback'), stat(src(s => !s), 'no proof yet')),
    $('section', { class: 'adm-box tc-gap tc-okbox', 'aria-live': 'polite' }, $('div', { class: 'adm-box-head' }, 'Needs your OK'),
      S.inbox.length ? S.inbox.map(x => $('div', { class: 'tc-ask' }, $('div', { class: 'tc-askt' }, $('h3', { text: x.title }), $('p', { text: x.why, title: x.why })),
        x.can ? $('div', { class: 'adm-row-actions' }, x.mail ? $('button', { class: 'adm-btn outline', 'data-k': 'mail-' + x.id, onclick: () => { mailOpenB = mailOpenB === x.id ? null : x.id; repaint(); }, text: mailOpenB === x.id ? 'Close email' : 'Email template' }) : null,
          decide(x.id, true, x.action, 'adm-btn primary'), decide(x.id, false, 'Not now', 'adm-btn ghost')) : abadge(x.action, 'green'),
        x.mail && mailOpenB === x.id ? $('div', { class: 'tc-mailb' }, $('p', {}, $('b', { text: 'To: ' }), `${x.op}, contact from Travel support's operator list`), $('p', {}, $('b', { text: 'Subject: ' }), x.mail.subject), $('pre', { text: x.mail.body }),
          $('button', { class: 'adm-btn outline sm', onclick: e => { navigator.clipboard?.writeText(`${x.mail.subject}\n\n${x.mail.body}`); e.currentTarget.textContent = 'Copied'; }, text: 'Copy email' })) : null))
      : $('p', { class: 'adm-note', text: 'Nothing needs you right now.' })),
    $('section', { class: 'adm-box tc-gap tc-depbox' }, $('div', { class: 'adm-box-head' }, 'Departures', $('small', { text: fillMsg || 'Click a row for its stops.' }), $('button', { class: 'adm-btn outline sm', 'data-k': 'fill', disabled: !!fillMsg, onclick: fillDay, text: 'Fill the day with demo cases' })),
      [...new Set(S.devices.filter(d => d.nomatch && !d.trip && d.lastSeenMin != null && d.lastSeenMin <= 3).map(d => d.op))].map(op => (n => $('div', { class: 'adm-info tc-gap-s', role: 'status' }, ico('signal', 20, '#B45309'),
        `${n} bus device${n > 1 ? 's' : ''} of ${op} ${n > 1 ? 'are' : 'is'} sharing but not matched to a departure.`))(S.devices.filter(d => d.nomatch && !d.trip && d.op === op && d.lastSeenMin <= 3).length)),
      slow.length ? $('div', { class: 'adm-info tc-gap-s', role: 'status' }, ico('alert', 20, '#B45309'), 'Road now: ' + slow.map(x => `${x.from} → ${x.to} ${x.extra} min slower, ${BY[x.source]}`).join('; ')) : null,
      $('div', { class: 'adm-table dense tc-dep' }, $('table', {}, $('thead', {}, $('tr', {}, ['Time', 'Operator', 'State', 'Where now', 'Delay', 'Next stops', 'Flags', ''].map(h => $('th', { text: h })))),
        $('tbody', {}, T.map(rows))))),
    $('div', { class: 'tc-two' },
      $('section', { class: 'adm-box' }, $('div', { class: 'adm-box-head' }, 'Done automatically today'),
        LG.length ? [$('ul', { class: 'tc-loglist' }, (logAll ? LG : LG.slice(0, 8)).map(logRow)),
          LG.length > 8 && !logAll ? $('button', { class: 'adm-btn ghost sm', style: 'margin-top:12px', 'data-k': 'logall', onclick: () => { logAll = true; render(); }, text: `Show all ${LG.length}` }) : null]
        : $('p', { class: 'adm-note', text: 'Nothing yet. Start the clock.' })),
      $('section', { class: 'adm-box' }, $('div', { class: 'adm-box-head' }, 'Today\'s record', $('small', { text: 'What gets written down today' })),
        $('div', { class: 'adm-table dense' }, $('table', {}, $('thead', {}, $('tr', {}, ['Departure', 'Result', 'Proof', 'What it feeds'].map(h => $('th', { text: h })))),
          $('tbody', {}, T.filter(t => ['done', 'seen', 'missing', 'off'].includes(t.status)).map(t => $('tr', {}, $('td', { class: 'num', text: `${t.dep} ${t.op}` }),
            $('td', { text: t.status === 'missing' || t.status === 'off' ? 'Did not run' : `Ran, left ${t.stops.find(s => s.actual).name} ${t.stops.find(s => s.actual).actual}${lateTxt(t.late)}` }),
            $('td', { text: t.status === 'off' ? 'operator' : t.source === 'device' ? `bus device, ${t.pings} points` : t.source === 'rider-gps' ? `a rider's phone, ${t.rpings} points` : `${t.yes + t.no} riders` }),
            $('td', { text: t.status === 'missing' || t.status === 'off' ? (t.case ? 'One more Sunday for the open case' : 'First mark toward a case') : t.case ? 'Counts against the open case' : t.late > 5 ? 'Real departure time for this Sunday' : 'Confirmed for this kind of day' }))),
          S.measures.map(m => $('tr', {}, $('td', { class: 'num', text: `${m.from} → ${m.to}, ${m.t0} to ${m.t1}` }), $('td', { text: `${m.extra} min slower` }), $('td', { text: `${m.bus.slice(6)} bus (device)` }), $('td', { text: 'Travel-time history for this section and hour' })))))),
        $('p', { class: 'adm-note', text: 'Nothing is written to the timetable from here. After 4 runs of the same kind of day the real times become a proposed change, and repeated missing days a hide. Each is one click under Needs your OK.' }),
        keepOpen('feed', $('details', { class: 'tc-feed', open: openD.has('feed') }, $('summary', { 'data-k': 'feed', text: 'Event feed' }),
          S.feed.length ? $('ul', { class: 'tc-loglist' }, S.feed.map(f => $('li', { class: 'tc-log' }, $('time', { text: f.t }), $('div', { text: f.text })))) : $('p', { class: 'adm-note', text: 'Nothing yet. Start the clock.' }))))));
}

// ---------- the customer site (rider and bus device) ----------
const siteTop = () => [
  $('div', { tabindex: '-1', class: 'relative top-0 z-10 w-full bg-custom-gradient px-4 py-2 text-white cursor-default tc-promo' }, $('div', { class: 'container mx-auto flex items-center justify-center' },
    $('div', { class: 'flex max-w-[99%] flex-row items-center gap-2 text-sm font-medium' }, $('span', { class: 'flex h-4 w-4 flex-shrink-0 items-center justify-center text-white' }, svg('gift')),
      $('p', { class: 'text-center text-sm', text: 'Buy your bus ticket online, get a FREE eSIM!' })))),
  $('header', { class: 'px-4 py-[10px]' }, $('div', { class: 'container mx-auto flex items-center justify-between' }, $('div', { class: 'flex items-center gap-10' },
    $('a', { 'aria-label': 'Home', href: 'rider.html' + location.search, class: 'flex h-7 w-40 items-center' }, svg('logo')),
    $('nav', { class: 'hidden gap-5 whitespace-nowrap xl:flex' }, ['eSIM', 'Bus companies', 'FAQ'].map(l => $('span', { class: 'cursor-default text-gray-700', text: l })))),
    $('div', { class: 'hidden items-center gap-6 text-sm text-gray-700 lg:flex', 'aria-hidden': 'true' }, $('span', { class: 'flex items-center gap-1' }, $('span', { class: 'tc-flag' }), '⌄'),
      $('span', { class: 'flex items-center gap-2' }, $('span', { class: 'tc-qr' }), 'Gjirafa eSIM APP'), $('span', { class: 'flex items-center gap-2' }, $('span', { class: 'tc-bag' }), 'My Purchases ⌄'),
      $('span', { class: 'tc-login' }))))];

function driver() {
  const D = S.devices, d = D.find(x => x.id === dDev) || (!dDev && dTrip ? D.find(x => x.trip === dTrip || x.waitTrip === dTrip) : null);
  const next0 = x => S.trips.filter(t => t.op === x.op && !t.started && !t.ended && hmMin(t.dep) >= S.nowMin - 45)[0];
  const tr = d && (S.trips.find(t => t.id === (d.trip || d.waitTrip)) || next0(d));
  const done = d && !d.trip && S.trips.filter(t => t.deviceId === d.id && t.ended).pop();
  const pick = id => { dDev = id; dTrip = null; conf = null; render(); }, ask = c => { conf = c; render(); };
  const ago = n => n == null ? ['Pa sinjal', en('No signal')] : n <= 1 ? ['sinjali i fundit: tani', en('last signal: now')] : [`sinjali i fundit: para ${n} min`, en(`last signal: ${n} min ago`)];
  const late = t => t.late == null || t.late <= 2 ? ['në kohë', 'on time'] : [`${t.late} min vonesë`, `${t.late} min late`];
  const useThis = op => post('/api/device', { operator: op }).then(res => { if (!res?.device) return;
    localStorage.setItem('tc-device', res.device); dDev = res.device;
    navigator.wakeLock?.request('screen').catch(() => {});             // keep the screen on: browsers stop location when it sleeps
    gps = { n: 0, err: '', id: navigator.geolocation?.watchPosition(p => { gps.n++; gps.acc = Math.round(p.coords.accuracy); post('/api/ping', { device: res.device, lat: p.coords.latitude, lon: p.coords.longitude }); },
      e => { gps.err = e.message; }, { enableHighAccuracy: true, maximumAge: 5000 }) };
    if (!navigator.geolocation) gps.err = 'This browser has no location service.'; render(); });
  const sub = (...k) => $('div', { class: 'text-sm text-gray-700' }, k);
  const tryPhone = $('details', { class: 'tc-demo', open: openD.has('try') || !D.length, ontoggle: e => e.target.open ? openD.add('try') : openD.delete('try') },
    $('summary', { 'data-k': 'try' }, 'Provo me këtë telefon · Try with this phone'),
    $('div', { class: 'flex flex-col gap-2 pt-3' }, gps ? sub(`Pika të dërguara: ${gps.n}` + (gps.acc ? `, saktësia ${gps.acc} m` : ''), en(`Points sent from this phone: ${gps.n}` + (gps.acc ? `, accurate to ${gps.acc} m` : '')), gps.err ? en(`Problem: ${gps.err}`) : null)
    : [sub('Zgjidh operatorin një herë. Pastaj telefoni vetëm dërgon vendndodhjen.', en('Choose the operator once. Then the phone only sends its position.')),
      S.operators.map(op => $('button', { class: C.cta2 + ' w-full', 'data-k': 'op' + op, onclick: () => useThis(op), text: op }))]));
  const demo = $('details', { class: 'tc-demo', open: openD.has('drv') || !D.length, ontoggle: e => e.target.open ? openD.add('drv') : openD.delete('drv') }, $('summary', { 'data-k': 'demodrv', text: 'Demo' }),
    $('div', { class: 'flex flex-col gap-2 pt-3' }, $('p', { class: 'text-xs text-gray-600', text: 'A demo bus device for a departure. It is parked at Prizren, then it drives. The server writes the positions a box would send.' }),
      S.trips.map(t => $('div', { class: 'flex items-center justify-between gap-2 text-sm' }, $('span', { text: `${t.dep} ${t.op}` }),
        $('span', { class: 'flex gap-1.5' }, [[0, 'on time'], [9, '9 min late']].map(([l, txt]) => $('button', { class: C.thumb, 'data-k': `dm${t.id}-${l}`, onclick: () => post('/api/demo', { trip: t.id, late: l }).then(res => res?.device && pick(res.device)), text: txt })))))));
  const two = 'flex-col !h-auto py-2 leading-4';
  const offLink = tr && (tr.off ? $('div', { class: 'text-sm' }, `Shënuar: nisja ${tr.dep} nuk qarkullon sot. `, $('button', { class: 'font-bold text-primary', onclick: () => post('/api/driver', { device: d.id, trip: tr.id, action: 'undo' }) }, 'Zhbëj'), en(`Marked: the ${tr.dep} does not run today. Undo`))
    : conf === 'off' ? $('div', { class: 'grid grid-cols-2 gap-2' }, $('button', { class: C.cta + ' ' + two + ' !bg-red', onclick: () => { conf = null; post('/api/driver', { device: d.id, trip: tr.id, action: 'off' }); } }, 'Po, nuk qarkullon', en('Yes, not running')),
        $('button', { class: C.cta2 + ' ' + two, onclick: () => ask(null) }, 'Anulo', en('Cancel')))
    : $('button', { class: C.cta2 + ' ' + two + ' w-full', onclick: () => ask('off') }, `Nuk qarkullon sot? (${tr.dep})`, en(`Not running today? (${tr.dep})`)));
  const GEN = { Prizren: 'Prizrenit', Suharekë: 'Suharekës', Shtime: 'Shtimes', Lipjan: 'Lipjanit', Prishtinë: 'Prishtinës' };   // Albanian "between X and Y" takes the genitive
  const w = d?.where, fresh = d && d.lastSeenMin != null && d.lastSeenMin <= 3, matched = d?.trip && tr;
  const next = matched && tr.stops.find(s => !s.actual), ns = next && S.sections[Math.max(tr.stops.indexOf(next) - 1, 0)];
  const P = (cls, ...k) => $('div', { class: 'tc-dpanel ' + (tr?.off ? 'bad' : cls), 'aria-live': 'polite' }, k);
  const big = !d ? null : !fresh ? P('warn', 'Pa sinjal', en('No signal'))
    : d.offRoute ? P('warn', 'Jashtë rrugës së zakonshme', en('Off the usual road'))
    : w.kind === 'road' && d.stoppedMin >= 5 ? P('warn', `Ndalur ${d.stoppedMin} min · mes ${GEN[S.stops[w.section]]} dhe ${GEN[S.stops[w.section + 1]]}`,
        en(`Standing still ${d.stoppedMin} min · between ${S.stops[w.section]} and ${S.stops[w.section + 1]}`))
    : matched ? P(tr.late > 5 ? 'warn' : 'ok', `Në rrugë · ${late(tr)[0]}`, en(`On the road · ${late(tr)[1]}`))
    : done && w.kind === 'station' && w.stop === 4 ? P('ok', `Mbërriti ${done.endAt} · ${late(done)[0]}`, en(`Arrived ${done.endAt} · ${late(done)[1]}`))
    : w.kind === 'station' ? P(tr?.status === 'held' ? 'warn' : '', `Në stacion · ${w.name}`, en(`At the station · ${w.name}`),
        w.stop === 0 && tr ? $('div', { class: 'tc-dsub' }, `nisja e radhës ${tr.dep}`, en(`next departure from here: ${tr.dep} to ${tr.stops[tr.stops.length - 1].name}`)) : null)
    : P('', 'Në rrugë', en('On the road'));
  const where = x => (x.where ? x.where.kind === 'station' ? `At ${x.where.name}` : x.where.kind === 'off' ? 'Off the usual road' : x.where.name[0].toUpperCase() + x.where.name.slice(1) : 'No position yet') +
    ((t => t ? `, ${x.trip ? 'driving' : 'waiting for'} the ${t.dep}` : '')(S.trips.find(t => t.id === (x.trip || x.waitTrip))));
  const bar = !d ? $('div', { class: 'font-bold' }, 'Pajisja e autobusit', en('Bus device'))
    : [$('button', { class: 'text-sm font-medium', onclick: () => pick(null) }, '‹ Pajisjet', en('Devices')),
      $('div', { class: 'text-right' }, $('div', { class: 'font-bold text-sm', text: d.op }), $('div', { class: 'text-xs text-gray-600' }, 'Pajisja e autobusit', en('Bus device')))];
  const body = !d ? [
    $('div', {}, $('h2', { class: 'text-xl font-medium' }, 'Pajisjet e autobusëve', en('Bus devices')), sub('Prizren → Prishtinë, e diel', en('Sunday'))),
    D.length ? D.map(x => $('button', { class: 'tc-devrow', 'data-k': 'dv' + x.id, onclick: () => pick(x.id) }, $('span', { class: 'flex items-center gap-2 font-semibold text-sm' }, $('span', { class: 'text-neutral w-4 h-4 flex-none' }, svg('bus')), x.op),
        $('span', { class: 'text-xs text-gray-600', text: x.lastSeenMin == null ? 'no signal' : x.lastSeenMin <= 1 ? 'now' : `${x.lastSeenMin} min ago` }),
        $('span', { class: 'text-sm text-gray-700 col-span-2', text: where(x) })))
      : $('p', { class: 'text-gray-600' }, 'Nuk ka ende pajisje.', en('No devices yet.')),
  ] : [
    $('div', { class: 'text-xs text-gray-600' }, ago(d.lastSeenMin)),
    big,
    matched ? [
      next ? $('div', {}, $('p', { class: C.label }, 'Ndalesa tjetër · Next stop'), $('p', { class: 'flex items-center' },
          $('span', { class: '-ml-0.5 mr-2.5 flex h-6 w-5 flex-none text-sm text-neutral' }, svg('pin')), $('span', { class: 'w-[52px] text-sm font-medium text-black', text: next.sched }),
          $('span', { class: 'block text-base text-black font-bold', text: next.name })),
        $('p', { class: 'ml-[78px] text-sm text-gray-600' }, 'orari ', $('b', { class: 'text-black', text: next.sched }), next.eta ? [' · pritet ', $('b', { class: 'text-black', text: next.eta })] : null, en('timetable' + (next.eta ? ' · expected' : '')))) : null,
      rail(tr, 'mini'),
      ns && ns.extra >= 3 ? $('div', { class: 'text-sm font-semibold tc-late' }, `Trafik: +${ns.extra} min deri në ${next.name}`, en(`Traffic: +${ns.extra} min to ${next.name}`)) : null,
      sub(`Lidhur automatikisht me nisjen ${tr.dep} (u largua nga stacioni ${tr.stops[0].actual})`, en(`Matched automatically to the ${tr.dep} departure (left the station ${tr.stops[0].actual})`))]
    : tr && d.waitTrip === tr.id ? [
      tr.status === 'held' ? $('div', { class: 'tc-note warn' }, `Nuk është nisur: ${tr.heldMin} min pas orarit`, en(`Has not left: ${tr.heldMin} min after the timetable`)) : null,
      sub(`Nisja ${tr.dep} lidhet vetë kur autobusi largohet nga stacioni.`, en(`The ${tr.dep} departure is matched by itself when the bus leaves the station.`))]
    : fresh && w.kind !== 'station' ? sub('Nuk është lidhur me asnjë nisje.', en('Not matched to a departure.')) : null,
    offLink];
  scr = $('div', { class: 'tc-screen' }, body); scr.k = 'd' + (d?.id || '');
  return [$('div', { class: 'tc-phone' }, scr)];
}

function ride() {
  const t = S.trips.find(x => x.id === openTrip), me = S.me, mine = me && S.trips.find(x => x.id === me.trip);
  const st = isStop(myWhere) ? myWhere : 0, at = x => x.here || x.stops[st], name = S.whereErr ? S.stops[0] : wName(myWhere);
  // the question, in the look of the site's "did the bus depart?" prompt (5.17)
  const KIND = { on_time: 'yes', late: 'yes', other_bus: 'other', never: 'no' };
  // after the bus time: how did it go? four answers, then "about how late?" or "which one?"; returns [title or null, the buttons]
  const sendK = (k, kind, extra) => { asked[k] = { v: KIND[kind], at: S.nowMin, real: Date.now() }; delete qStep[k]; setTimeout(repaint, 5100); post('/api/answer', { rider, trip: mine.id, where: me.where, kind, ...extra }); };
  const goStep = (k, v) => { qStep[k] = v; repaint(); };
  const outcome = (k, s, pre) => { const pill = (key, label, fn) => $('button', { class: C.pill, 'data-k': pre + key, onclick: fn, text: label }), row = (...b) => $('div', { class: 'flex flex-wrap items-center gap-1.5' }, b);
    if (qStep[k] === 'late') return ['About how late?', row([5, 15, 30].map(m => pill('m' + m, m === 30 ? '30+ min' : m + ' min', () => sendK(k, 'late', { minutes: m }))), $('button', { class: 'text-xs text-gray-600 underline', 'data-k': pre + 'notsure', onclick: () => sendK(k, 'late', { minutes: null }), text: 'Not sure' }))];
    if (qStep[k] === 'other') { const ref = mine.stops[me.stop].schedMin, near = S.trips.filter(x => x.id !== mine.id && !x.hidden && Math.abs(x.stops[me.stop].schedMin - ref) <= 60).sort((a, b) => a.stops[me.stop].schedMin - b.stops[me.stop].schedMin);
      return ['Which one?', row(near.map(x => pill('o' + x.id, `${x.stops[me.stop].sched} ${x.op}`, () => sendK(k, 'other_bus', { other_trip: x.id }))), pill('onone', 'A bus not on this list', () => sendK(k, 'other_bus', { other_trip: null })))]; }
    return [null, row(pill('on_time', 'Came on time', () => sendK(k, 'on_time')), pill('late', 'Came late', () => goStep(k, 'late')), pill('other_bus', 'Another bus came', () => goStep(k, 'other')), pill('never', 'Never came', () => sendK(k, 'never')),
      $('button', { class: 'text-xs text-gray-600 underline', 'data-k': pre + 'skip', onclick: () => { skipQ.add(k); repaint(); }, text: 'I did not take it' }))]; };
  const question = () => { if (!mine) return null;
    const s = isStop(me.where) || !mine.here ? mine.stops[me.stop] : mine.here, since = S.nowMin - hmMin(s.sched), k = mine.id + '-' + JSON.stringify(me.where), a = asked[k];
    if (skipQ.has(k)) return null;
    const send = v => { asked[k] = { v, at: S.nowMin }; post('/api/answer', { rider, trip: mine.id, where: me.where, a: v }); };
    const box = (...kids) => { const key = k + '|' + JSON.stringify(kids.map(x => x?.textContent));   // closed until reload or until the box says something new
      if (boxX.has(key)) return null;
      if (kids[0]?.textContent?.startsWith('Thank')) setTimeout(() => { boxX.add(key); repaint(); }, 8000);
      return $('div', { class: 'tc-prompt relative', role: 'status', 'aria-live': 'polite' }, $('p', { class: 'w-full pr-6 text-xs text-gray-600', text: `Your bus: ${s.sched} from ${s.name}, ${mine.op}` }), kids,
        $('button', { class: 'tc-bx', 'aria-label': 'Close', title: 'Close', 'data-k': 'boxx', onclick: () => { boxX.add(key); repaint(); } }, ico('x', 16))); };
    const h = text => $('p', { class: 'text-sm font-medium leading-6', text }), sub = text => $('p', { class: 'w-full text-xs text-gray-700', text });
    const two = (yes, no) => $('div', { class: 'flex items-center gap-1.5' }, $('button', { class: C.thumb, onclick: () => send(yes[0]) }, $('span', { class: 'text-[#4ca781]' }, ico('check', 16)), yes[1]),
      $('button', { class: C.thumb, onclick: () => send(no[0]) }, $('span', { class: 'text-[#e95742]' }, ico('x', 16)), no[1]));
    const nxt = S.trips.find(x => at(x).sched > s.sched && !['missing', 'off'].includes(x.status)), alt = nxt ? ` Next bus from ${s.name}: ${at(nxt).sched}, ${nxt.op}.` : '';
    if (mine.off) return box(h('The operator says this bus does not run today.' + alt));
    if (mine.status === 'missing' && !a) return box(h(mine.text + '.' + alt), sub('Said by riders at an earlier stop. If it does turn up, tell us.'),
      $('button', { class: C.thumb, onclick: () => send('yes'), text: 'It came, I am on it' }));
    if (s.actual && s.src === 'gps') return box(h(`The bus left ${s.name} at ${s.actual}.`), sub('The bus device told us, so we do not need to ask you.'));
    if (mine.live && mine.source === 'device') return box(h(s.eta ? `On its way: at ${s.name} about ${s.eta}.` : mine.text), sub('Nothing to answer. The bus device is sending its position.'));
    if (a?.v === 'yes' || me.onBoard?.includes(mine.id)) return box(h('Thank you. Riders at the next stops now see that it is on its way.'));   // the share card and the time question sit in the details above
    if (a?.v === 'no') return box(h('Thank you. Counted as "did not come".'));
    if (a?.v === 'other') return box(h('Thank you. Counted as "another bus came".'));
    if (since < -2) return box($('p', { class: 'tc-chip-on' }, ico('check', 16), `You are taking this bus. We will ask you at ${s.sched}.`), $('button', { class: 'text-xs font-semibold tc-bt underline', 'data-k': 'changed', onclick: () => post('/api/intent', { rider, trip: mine.id, cancel: true }) }, 'I changed my mind'));
    if (a?.v === 'notyet' && since < S.strongNo) return box(h('Noted as "late so far", not as "did not come".'), sub(`We ask once more at ${fmtMin(hmMin(s.sched) + S.strongNo)}.`));
    if (since < S.strongNo) return box(h(`Is the ${s.sched} bus at ${s.name}?`), two(['yes', 'I am on it'], ['notyet', 'Not here yet']));
    const [t2, btns] = outcome(k, s, 'box-');
    return box(h(t2 || `It is ${Math.round(since)} minutes past ${s.sched}. Did it come in the end?`), btns); };
  const take = x => post('/api/intent', { rider, trip: x.id, where: myWhere });
  const dur = (m, long) => (h => long ? (h ? `${h} h ${Math.round(m % 60)} min` : `${Math.round(m)} min`) : h ? `${h}h` + (Math.round(m % 60) ? ` ${Math.round(m % 60)}m` : '') : `${Math.round(m)}m`)(Math.floor(m / 60));
  // the strip: my bus has moved under the earlier buses and I have not answered; silence is never counted
  const strip = () => { if (!mine || !gone(mine) || stripX.has(mine.id) || mine.off) return null;
    const s = isStop(me.where) || !mine.here ? mine.stops[me.stop] : mine.here, since = S.nowMin - hmMin(s.sched), k = mine.id + '-' + JSON.stringify(me.where), a = asked[k];
    if (a && a.v !== 'notyet') return Date.now() - a.real < 5000 ? $('p', { class: 'tc-strip quiet', role: 'status', text: `Thanks. Counted as: ${a.v === 'yes' ? 'it came' : a.v === 'other' ? 'another bus came' : 'it did not come'}.` }) : null;
    if (skipQ.has(k)) return null;
    if (me.onBoard?.includes(mine.id) || since < 0) return null;
    const x = $('button', { class: 'p-1 text-gray-600', 'aria-label': 'Ask me later', 'data-k': 'strip-x', onclick: () => { stripX.add(mine.id); render(); } }, ico('x', 16));
    if (s.actual && s.src === 'gps') return $('div', { class: 'tc-strip quiet', role: 'status' }, $('p', { class: 'flex-grow', text: `Your ${s.sched} bus passed ${s.name} at ${s.actual} (from the bus device).` }), x);   // the device knows: nothing to ask
    const send = v => { asked[k] = { v, at: S.nowMin, real: Date.now() }; if (v !== 'notyet') setTimeout(repaint, 5100); post('/api/answer', { rider, trip: mine.id, where: me.where, a: v }); };
    const hm = m => m < 60 ? `${Math.round(m)} min` : `${Math.floor(m / 60)} h ${Math.round(m % 60)} min`, bus = `Your ${s.sched} bus from ${s.name}`;
    if (since > 15 || a?.v === 'notyet') { const [t2, btns] = outcome(k, s, 'strip-');   // the bus time has passed: how did it go?
      return $('div', { class: 'tc-strip', role: 'status', 'aria-live': 'polite' }, $('span', { class: 'text-neutral w-4 h-4 flex-none' }, svg('bus')),
        $('div', { class: 'flex-grow' }, $('p', { class: 'mb-2', text: t2 || (since < 60 ? `${bus} left the timetable ${hm(since)} ago. Did it come in the end?` : `${bus} (${hm(since)} ago): did it come?`) }), btns), x); }
    const [q, yes, no] = [`${bus} (${mine.op}): is it there?`, 'Yes, I am on it', ['notyet', 'Not here yet']];
    return $('div', { class: 'tc-strip', role: 'status', 'aria-live': 'polite' }, $('span', { class: 'text-neutral w-4 h-4 flex-none' }, svg('bus')), $('p', { class: 'flex-grow', text: q }),
      $('span', { class: 'flex flex-none items-center gap-1.5' }, $('button', { class: C.pill, 'data-k': 'strip-yes', onclick: () => send('yes'), text: yes }), $('button', { class: C.pill, 'data-k': 'strip-' + no[0], onclick: () => send(no[0]), text: no[1] }),
        x)); };
  // the button only near the bus: from intentBefore min before its time at my stop until it left (no live info: intentAfter min after); the server checks the same
  const canTake = x => { const s = at(x); return !['missing', 'off'].includes(x.status) && S.nowMin >= s.schedMin - S.intentBefore && !s.actual && (x.pos?.live || S.nowMin <= s.schedMin + S.intentAfter); };
  const ask = x => { confirmT = x.id; render(); };
  const ct = confirmT && S.trips.find(x => x.id === confirmT);
  const confirmBox = ct && $('div', { class: 'tc-confirm-wrap', onclick: e => { if (e.target === e.currentTarget) { confirmT = null; render(); } } },
    $('div', { class: 'tc-confirm', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Are you taking this bus?' }, $('p', { class: 'text-lg font-semibold', text: 'Are you taking this bus?' }),
      $('p', { class: 'mt-2 text-sm text-gray-700', text: `${at(ct).sched} ${ct.op} from ${at(ct).name}. We will ask you one question at ${at(ct).sched}: did the bus come.` }),
      $('div', { class: 'mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end' }, $('button', { class: 'text-center flex h-10 items-center justify-center rounded-full border border-gray-300 bg-white px-6 text-xs font-bold text-gray-700 hover:bg-gray-100 sm:h-9', 'data-k': 'cancel', onclick: () => { confirmT = null; render(); }, text: 'Cancel' }),
        $('button', { class: C.tcBtn, 'data-k': 'yes', onclick: () => { confirmT = null; take(ct); }, text: 'Yes, I am taking it' }))));
  const shareCard = x => { const on = me.sharing?.includes(x.id), quiet = $('p', { class: 'text-xs text-gray-600', text: 'Only for this trip. It stops by itself at the last stop.' });
    if (on) return $('div', { class: C.box + ' tc-stack' }, $('p', { class: 'font-semibold', text: 'Sharing your location for this trip' }), rgps?.err ? $('p', { class: 'text-sm tc-late', text: `Problem: ${rgps.err}` }) : null,
      quiet, $('div', {}, $('button', { class: C.cta2, onclick: () => stopShare(x.id), text: 'Stop sharing' })));
    if (x.source === 'device' || noShare.has(x.id)) return null;
    return $('div', { class: C.box + ' tc-stack' }, $('p', { class: 'font-semibold', text: 'The bus\'s GPS is off' }), $('p', { class: 'text-sm', text: 'Share your location until you get off, so others can see where the bus is.' }), quiet,
      $('div', { class: 'flex flex-wrap items-center gap-2' }, $('button', { class: C.cta, onclick: () => startShare(x.id), text: 'Share until I get off' }), $('button', { class: C.pill, onclick: () => { noShare.add(x.id); render(); }, text: 'No thanks' }))); };
  const staleQ = x => { if (!x.stale || x.source === 'device') return null;
    if (me.timecheck?.[x.id]) return $('div', { class: C.box }, $('p', { class: 'font-semibold', text: 'Thank you.' }));
    return $('div', { class: C.box + ' tc-stack' }, $('p', { class: 'font-semibold', text: `Did the bus leave at about ${x.dep}?` }), $('p', { class: 'text-sm', text: 'This time was last checked over a year ago.' }),
      $('div', { class: 'flex flex-wrap gap-1.5' }, [['yes', 'Yes'], ['earlier', 'No, earlier'], ['later', 'No, later']].map(([v, l]) => $('button', { class: C.thumb, 'data-k': 'tc' + v, onclick: () => post('/api/timecheck', { rider, trip: x.id, a: v }), text: l })))); };
  const evidence = x => { const s = at(x), nb = 'No signal from the bus. ';   // the bus device's facts only; without a device signal, the fallback says so
    if (x.off) return ['red', 'The operator says it does not run today'];
    if (x.source === 'device') {
      if (s.actual) return ['green', `${s.place ? 'Passed' : 'Left'} ${s.name} at ${s.actual}${lateTxt(s.late)}, from the bus device`];
      if (x.status === 'lost' || x.live && (x.stoppedMin >= 5 || x.offRoute)) return ['amber', x.text];
      if (x.live) return ['green', s.eta ? `Live: at ${s.name} about ${s.eta}` : x.text];
      if (x.status === 'ready') return ['green', `The bus is at ${S.stops[0]} station`];
      if (x.status === 'held') return ['amber', `Has not left ${S.stops[0]} yet, ${x.heldMin} min after the timetable`];
      return x.status === 'done' ? ['green', x.text] : null; }
    if (x.source === 'rider-gps') return ['amber', nb + 'A rider on board is sharing location.' + (s.actual ? ` Passed ${s.name} at ${s.actual}.` : s.eta ? ` At ${s.name} about ${s.eta}.` : '')];
    if (x.source === 'riders') { const f = x.stops.find(z => z.yes), n = x.stops.find(z => z.no || z.wait);
      if (f) return ['amber', nb + `${f.yes} rider${f.yes > 1 ? 's say' : ' says'} they got on at ${f.name} at ${f.actual}.` + (s.eta ? ` Expected at ${s.name} about ${s.eta}.` : '')];
      if (x.status === 'missing') return ['red', nb + `${x.no} riders at ${n.name} say it did not come.`];
      if (n) return ['amber', nb + `${x.no + x.wait} rider${x.no + x.wait > 1 ? 's' : ''} waiting at ${n.name}, not there yet.`]; }
    if (x.notes.length) return ['amber', x.notes[0]];
    if (s.etaWhy) return ['amber', s.etaWhy[0].toUpperCase() + s.etaWhy.slice(1)];
    return null; };
  const chip = x => { const s = at(x), lt = n => n == null ? 'on the road' : n > 2 ? `${n} min late` : 'on time';   // the live fact in 2 or 3 words, where the site says "Direct"
    if (x.off) return 'not running'; if (x.status === 'missing') return 'did not come'; if (x.source === 'rider-gps') return 'rider\'s phone';
    if (x.source === 'device') return s.actual ? lt(s.late) : x.live ? lt(x.late) : { ready: 'at the station', held: 'not left yet', lost: 'signal lost', done: 'arrived' }[x.status] || '';
    return x.source === 'riders' ? { seen: 'seen by riders', wait: 'not there yet' }[x.status] || '' : ''; };
  const FI = { green: ['check', '#2D9D78'], amber: ['alert', '#CC8900'], red: ['alert', '#E34850'] };
  const factLine = e => $('div', { class: 'relative flex min-w-0 items-center gap-2' }, $('span', { class: 'flex-none' }, FI[e?.[0]] ? ico(FI[e[0]][0], 20, FI[e[0]][1]) : ico('clock', 20, '#206ED5')),
    $('p', { class: 'truncate text-xs font-medium text-gray-700 sm:text-sm sm:font-normal', 'aria-live': 'polite', title: e ? e[1] : '', text: e ? e[1] : 'Timetable only' }));
  const open = x => { openTrip = x.id; repOpen = false; render(); }, openRep = () => { roadWhere = myWhere ?? 0; roadMsg = ''; repOpen = true; render(); };
  // the site's trip result card (5.8), production anatomy, our content in it
  const card = (x, past) => { const s = at(x), c = chip(x), Lst = x.stops[x.stops.length - 1], n = x.stops.length, e = evidence(x), i = x.here ? -1 : st, ex = expT(s);
    const isMine = me && me.trip === x.id && sameW(me.where, myWhere);
    return $('div', { class: C.card + (past ? ' tc-past' : ''), 'data-trip': x.id }, past ? $('p', { class: 'tc-departed', text: `Departed ${dur(S.nowMin - hmMin(s.actual || s.sched), true)} ago` }) : null,
      $('div', { class: 'relative flex h-7 w-full items-center justify-between', title: x.op }, $('div', { class: 'flex w-full items-center justify-between' },
        $('div', { class: 'flex min-w-0 items-center' }, $('button', { class: 'flex items-center text-xs text-black font-medium max-w-full flex-none border-r border-gray-300 pr-3 !text-sm hover:text-primary', 'data-k': 'r' + x.id, onclick: () => open(x) },
          $('span', { class: 'mr-2 text-neutral w-4 h-4 flex-none' }, svg('bus')), $('span', { text: x.op })),
          $('p', { class: 'ml-3 text-sm font-bold text-primary whitespace-nowrap', text: x.bk ? 'book online' : 'pay on the bus' }), ),
        $('div', { class: 'flex items-center gap-1', 'aria-hidden': 'true' }, $('span', { class: 'rounded-full p-1.5 text-neutral' }, svg('flag')), $('span', { class: 'rounded-full p-1' }, svg('dots'))))),
      $('div', { class: 'flex w-full gap-3.5 pt-8 md:pt-[34px]' },
        $('div', { class: 'text-left' }, $('p', { class: 'text-lg leading-7 whitespace-nowrap' }, s.place ? $('span', { class: 'text-xs text-gray-700', text: 'about ' }) : null, s.sched)),
        $('div', { class: 'flex h-7 w-full items-center' }, $('span', { class: 'text-primary' }, svg('ring')),
          $('div', { class: 'relative h-[1px] w-full rounded bg-gray-300' },
            $('p', { class: 'absolute bottom-full left-1/2 mb-3.5 -translate-x-1/2 whitespace-nowrap text-xs font-medium leading-4 text-gray-700', text: dur(Lst.schedMin - s.schedMin) + (ex ? ` · ${ex}` : '') }),
            $('button', { class: 'text-center font-semibold absolute left-1/2 top-0 flex -translate-x-1/2 -translate-y-1/2 transform rounded-lg border bg-white active:bg-gray-100 rounded-lg', type: 'button', 'data-k': 'p' + x.id, onclick: () => open(x) },
              $('div', { class: 'flex items-center px-3 py-1' }, $('p', { class: 'flex items-center whitespace-nowrap text-xs font-medium leading-[18px] text-gray-700', text: x.late > 2 && x.pos?.live ? `${x.late} min late` : 'Direct' })))),
          $('span', {}, svg('pin'))),
        $('div', { class: 'text-right' }, $('p', { class: 'text-lg leading-7', text: Lst.sched }))),
      $('div', { class: 'flex w-full justify-between' },
        $('div', { class: 'text-left' }, $('p', { class: 'text-base font-semibold leading-6', text: s.name }), $('p', { class: 'text-xs leading-[18px] text-gray-700', text: station(s, i, n) })),
        $('div', { class: 'text-right' }, $('p', { class: 'text-base font-semibold leading-6', text: Lst.name }), $('p', { class: 'whitespace-nowrap text-xs leading-[18px] text-gray-700', text: station(Lst, n - 1, n) }))),
      $('div', { class: 'mt-5 border-gray-300' }, dashed(),
        x.bk ? raw(SVG.bkfoot) : $('button', { class: 'flex h-10 w-fit cursor-pointer items-center gap-2 rounded-[20px] border px-4 py-2 transition-colors duration-300 active:bg-gray-100 sm:static sm:h-9 sm:hover:bg-gray-100', 'data-k': 'd' + x.id, onclick: () => open(x) }, $('p', { class: 'text-xs leading-[18px]', text: 'View details' })),
        $('div', { class: 'tc-row' }, $('div', { class: 'flex min-w-0 items-center gap-2' }, ['sched', 'unknown'].includes(x.status) && !e ? null : badge(x), factLine(e)),
          $('div', { class: 'flex flex-none items-center justify-end gap-2' },
            !x.ended ? $('button', { class: 'flex h-10 w-fit cursor-pointer items-center gap-2 rounded-[20px] border px-4 py-2 text-xs whitespace-nowrap sm:h-9 sm:hover:bg-gray-100', 'data-k': 'lm' + x.id, onclick: () => { mapOpen = true; open(x); } }, $('span', { class: 'tc-bt' }, ico('pin', 16)), x.pos?.live ? 'Live map' : 'Route and stops') : null,
            !past && !isMine && canTake(x) ? $('button', { class: C.tcPill, 'data-k': 'take' + x.id, onclick: () => ask(x) }, $('span', { text: 'I am taking this bus' })) : null)),
        isMine && !past ? question() : null)); };
  const gone = x => { const s = at(x); return x.pings ? s.actual != null && s.src === 'gps' : S.nowMin - hmMin(s.sched) > 30 && !['wait', 'missing'].includes(x.status); };
  const list = S.trips.filter(x => !x.hidden && (!onlyBk || x.bk)).sort((a, b) => at(a).sched.localeCompare(at(b).sched)), hid = S.trips.length - list.length, past = list.filter(gone);
  // the details: the site's modal (5.11) holding the stop list (5.9)
  const rows = t && t.stops.map((s, i) => ({ s, i, share: S.cum[i], me: isStop(myWhere) && i === myWhere }));
  if (t?.here) rows.splice(S.cum.findIndex(c => c > t.here.share), 0, { s: t.here, i: -1, share: t.here.share, me: true });   // the place sits between its two stops
  // the stop list (5.9): icon column with a dashed line, time, stop name; our live time on the right
  const myK = rows ? rows.findIndex(r => r.me) : -1;
  const stopList = t => $('ul', { class: 'tc-stops' }, rows.map(({ s, share, me: mine }, k) => {
    const first = k === 0, last = k === rows.length - 1, passed = !!s.actual || (t.p != null && t.p > share + .01), grey = passed || k < myK;
    const live = s.actual ? $('span', { class: 'tc-ok', text: `${s.place ? 'passed' : 'left'} ${s.actual}` }) : s.eta ? $('span', { class: 'text-gray-600', text: `about ${s.eta}` })
      : s.no ? $('span', { class: 'tc-late', text: `${s.no} say it never came` }) : s.wait ? $('span', { class: 'text-gray-600', text: `${s.wait} waiting` }) : null;
    const busHere = t.p != null && !t.ended && k > 0 && rows[k - 1].share <= t.p && t.p < share;
    return [busHere ? $('li', { class: 'tc-busnow' }, $('span', { class: 'tc-busdot' }, ico('bus', 12, '#fff')), $('span', { text: 'The bus is here' })) : null,
      $('li', { class: 'tc-stop' + (grey ? ' grey' : '') + (last ? ' last' : '') },
        $('span', { class: 'tc-sico ' + (first ? 'text-primary' : grey ? 'text-gray' : 'text-black') }, first ? svg('ring') : $('span', { class: 'block h-4 w-4' }, svg('bus'))),
        $('span', { translate: 'no', class: 'w-[52px] flex-none text-sm font-medium', text: s.sched }),
        $('span', { class: 'min-w-0 flex-grow text-sm' + (grey ? '' : ' font-bold') }, s.name, s.place ? ' (about)' : '', mine ? $('span', { class: 'tc-you', text: 'You' }) : null),
        live ? $('span', { class: 'ml-2 flex-none text-xs' }, live) : null)]; }));
  // the site's trip-details drawer (desktop: right side, 320px; under 720px: full screen), with our footer for the one action
  const sheet = (title, body, foot, close) => $('div', { class: 'fixed inset-0 tc-modal-wrap', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    $('span', { class: 'absolute bg-black inset-0 z-40 bg-opacity-20', onclick: close }),
    $('div', { class: 'tc-drawer absolute z-50 flex flex-col overflow-hidden bg-white' },
      $('div', { class: 'flex h-16 shrink-0 items-center justify-between border-b border-gray-200 px-4' },
        $('p', { class: 'flex font-semibold', text: title }),
        $('button', { class: 'w-10 h-10 inline-flex items-center justify-center cursor-pointer shrink-0', 'aria-label': '‹ Back', 'data-k': '‹ Back', onclick: close }, svg('close'), $('span', { class: 'tc-sr', text: '‹ Back' }))),
      body, foot ? $('div', { class: 'tc-dfoot' }, foot) : null));
  const live = S.trips.filter(x => x.pos?.live && !x.ended && !x.hidden);
  // "Map of all buses": the whole window; first view = me and the bus that reaches me next
  const allMap = !t && allOpen && (() => { const cl = closestBus(), sel = S.trips.find(x => x.id === mapSel && x.pos?.live) || cl?.t, s = sel && at(sel);
    const next = S.trips.filter(x => !x.hidden && !x.ended && !at(x).actual && hmMin(at(x).sched) >= S.nowMin).map(x => ({ t: x, s: at(x) })).sort((a, b) => hmMin(a.s.sched) - hmMin(b.s.sched))[0];   // timetable fallback when no bus sends
    const far = x => Math.abs((x.p ?? 0) - (wShare(myWhere) ?? 0)), km = !sel ? null : sel === cl.t ? cl.km : far(cl.t) ? cl.km * far(sel) / far(cl.t) : null, round = (b, l, f) => $('button', { class: 'tc-mbtn', 'aria-label': l, title: l, 'data-k': 'map-' + l, onclick: f }, ico(b, 20));
    return $('div', { class: 'tc-full', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Map of all buses' }, liveMap({ mode: 'all', key: 'full', full: true }),
      $('button', { class: 'tc-mbtn tc-mclose', 'aria-label': 'Close the map', 'data-k': 'mapclose', onclick: closeAll }, ico('x', 20)),
      $('div', { class: 'tc-mctl' }, round('target', 'Me and the closest bus', mapMe), round('expand', 'All buses', mapAll)),
      $('div', { class: 'tc-mcard', role: 'status' }, (() => {
        const nm = n => n?.startsWith('between') ? 'you' : n, stopN = s?.name || next?.s.name || wName(myWhere), mins = s && !s.actual ? Math.max(1, Math.round(hmMin(s.eta || s.sched) - S.nowMin)) : null;
        const btn = (l, f, main, k) => $('button', { class: 'tc-mact' + (main ? ' main' : ''), 'data-k': k || 'map-' + l, onclick: f, text: l });
        const badge = x => x.pos?.by === 'rider-gps' ? $('span', { class: 'tc-mbadge blue', text: "from a rider's phone" }) : x.late > 2 ? $('span', { class: 'tc-mbadge red', text: `${x.late} min late` }) : $('span', { class: 'tc-mbadge green', text: 'on time' });
        return [$('div', { class: 'tc-mhead' }, $('span', { text: `📍 Your stop: ${stopN}` }), $('button', { class: 'tc-mlink', 'data-k': 'map-locate', onclick: () => locate(w => { myWhere = w; }) }, ico('target', 14), 'Use my location')),
          geoMsg ? $('p', { class: 'text-xs text-gray-600', text: geoMsg }) : null,
          sel ? [$('div', { class: 'tc-mbusl' }, $('b', { text: `🚌 ${sel.dep} ${sel.op}` }), badge(sel)),
              $('p', { class: 'tc-mbig' }, mins != null ? [$('b', { text: `${mins} min` }), ` to ${nm(s.name)} · ${s.eta || s.sched}`] : `Passed ${s?.name} at ${s?.actual}`),
              $('p', { class: 'tc-mmeta', text: [km != null ? (km < 1 ? 'less than 1 km from you' : `${Math.round(km)} km from you`) : '', sel.pos?.by === 'rider-gps' ? "live from a rider's phone" : 'live from the bus device'].filter(Boolean).join(' · ') }),
              stopsRow(sel),
              $('div', { class: 'tc-macts' }, btn('View details', () => { closeAll(); open(sel); }, true, 'mapdetails'), btn('Follow this bus', () => centreOn(sel.id))),
              $('button', { class: 'tc-repbtn mt-2', 'data-k': 'maprep', onclick: () => { closeAll(); open(sel); openRep(); }, text: 'Report a problem on the road' }),
              live.length > 1 ? $('div', { class: 'tc-mother' }, $('span', { text: 'Other buses' }), live.filter(x => x !== sel).map(x => $('button', { class: 'tc-chip', 'data-k': 'c' + x.id, onclick: () => centreOn(x.id), text: `🚌 ${x.dep} ${x.op}` }))) : null]
            : [$('p', { class: 'text-sm text-gray-700', text: 'No bus is sending its position right now.' }),
              next ? $('p', { class: 'tc-mbig' }, $('b', { text: `Next: ${next.t.dep}` }), ` ${next.t.op} · reaches ${nm(next.s.name)} about ${next.s.sched} (timetable)`) : null,
              next ? stopsRow(next.t) : null,
              $('div', { class: 'tc-macts' }, btn('Demo: put 3 real trips on the road', simBuses, false, 'simbus'))]]; })())); })();
  const why = t && at(t).etaWhy, whyT = why && why[0].toUpperCase() + why.slice(1);
  const modal = t && (() => { const e = evidence(t), s = at(t), c = chip(t), pos = t.pos?.live && !t.ended ? t.pos : null, pt = wPt(myWhere), Lst = t.stops[t.stops.length - 1];
    const lbl = (l, ...v) => $('p', { class: 'tc-lbl mt-1 flex flex-wrap items-center gap-x-2 text-sm font-normal text-neutral' }, $('span', { text: l }), $('span', { class: 'text-black' }, v));
    const glink = (text, a) => $('button', { class: 'text-sm font-normal text-neutral hover:underline text-left', ...a }, text);
    scr = $('div', { class: 'tc-mbody' },
      $('div', { class: 'flex w-full items-center border-b border-gray-200 px-4 py-4 font-semibold' }, $('span', { class: 'mr-3 text-primary' }, svg('ring')),
        $('div', {}, $('p', { class: 'text-sm', text: isStop(myWhere) ? station(t.stops[myWhere], myWhere, t.stops.length) : name }),
          glink(mapOpen ? 'Close the map' : 'See it on the map', { 'aria-expanded': mapOpen, onclick: () => { mapOpen = !mapOpen; render(); } }))),
      mapOpen ? $('div', { class: 'border-b border-gray-200' }, miniMap(t)) : null,
      $('div', { class: 'border-b border-gray-200 px-4 py-3' }, repOpen ? $('div', { class: 'tc-site tc-report' }, reportForm()) : $('button', { class: 'tc-repbtn', onclick: openRep, text: 'Report something on the road' })),
      $('div', { class: 'flex w-full items-center border-b border-gray-200 px-4 py-4 font-semibold' }, $('span', { class: 'mr-3 text-neutral' }, svg('pin')),
        $('div', {}, $('p', { class: 'text-sm', text: station(Lst, t.stops.length - 1, t.stops.length) }),
          $('a', { class: 'text-sm font-normal text-neutral hover:underline', href: gmaps(pos || S.geo.stops[0], pt || S.geo.stops[S.geo.stops.length - 1]), target: '_blank', rel: 'noopener' }, pos ? 'Open in Google Maps' : 'Open the route in Google Maps'))),
      $('div', { class: 'border-b border-gray-200 px-4 py-4' },
        $('div', { class: 'flex items-center' }, $('span', { class: 'mr-3 h-4 w-4 text-black' }, svg('bus')), $('p', { class: 'text-sm font-semibold', text: t.op })),
        lbl('State:', badge(t), c ? ` ${c}` : null),
        lbl('At your stop:', s.actual ? `left ${s.actual}` : s.eta ? `about ${s.eta}` : (s.place ? 'about ' : '') + s.sched),
        lbl('Source:', t.source === 'device' ? 'bus device' : t.source === 'rider-gps' ? 'rider\'s phone' : t.source === 'riders' ? 'riders' : 'timetable'),
        $('div', { class: 'mt-3' }, factLine(e || (t.text ? ['', t.text] : null))),
        whyT && e?.[1] !== whyT ? $('div', { class: 'tc-note warn mt-3', text: whyT }) : null,
        ),
      $('div', { class: 'my-4 px-4' }, $('p', { class: C.label, text: 'Stops' }), stopList(t)),
      me?.onBoard?.includes(t.id) ? $('div', { class: 'flex flex-col gap-3 px-4 pb-4' }, shareCard(t), staleQ(t)) : null);
    scr.k = 'trip' + t.id;
    return sheet('Trip details', scr, me && me.trip === t.id && sameW(me.where, myWhere) ? question()
        : canTake(t) ? $('button', { class: C.tcBtn + ' w-full', onclick: () => ask(t) }, `I am taking this bus from ${at(t).name}`) : null, () => { openTrip = null; mapOpen = false; render(); }); })();
  // the search block: "I am waiting at" is the site's From field
  const opt = w => $('button', { class: 'flex w-full cursor-pointer items-center py-2 pl-0 pr-3 text-left transition-colors hover:bg-gray-100' + (sameW(myWhere, w) ? ' md:bg-gray-100' : ''), 'data-k': 'w' + w, 'aria-pressed': sameW(myWhere, w),
      onclick: () => { myWhere = w; whereOpen = false; poll(); } },
    $('span', { class: 'mx-1.5 flex w-11 flex-none items-center justify-center text-sm md:mx-0 ' + (sameW(myWhere, w) ? 'text-primary' : 'text-gray-600') }, svg(isStop(w) ? 'ring' : 'stop')),
    $('div', {}, $('span', { class: sameW(myWhere, w) ? 'font-bold' : '', text: wName(w) }), isStop(w) ? null : $('p', { class: 'text-sm text-gray-600', text: 'on the way' })));
  // the search block of the real page (their classes); only "I am waiting at" works, the rest is the site's look
  const box = 'relative flex h-12 items-center rounded-lg border border-gray-300 bg-white';
  const radio = (on, l) => $('span', { class: 'flex items-center gap-2' }, $('span', { class: 'tc-radio' + (on ? ' on' : '') }), l);
  const search = $('div', { class: 'tc-search mb-5 border-b border-gray-300 bg-white pb-5 pt-2 md:sticky md:top-0 md:z-20', 'data-where': '' }, $('div', { class: 'container mx-auto px-4 lg:px-0' },
    $('div', { class: 'hidden items-center gap-6 pb-4 text-base md:flex', 'aria-hidden': 'true' }, radio(true, 'One way'), radio(false, 'Round Trip'), $('span', { class: 'h-7 w-[1px] rounded-sm bg-gray-300' }),
      $('span', { class: 'flex items-center gap-2' }, ico('rider', 18, '#4B4B4B'), $('span', { class: 'text-primary', text: '1' }), 'Passenger', $('span', { class: 'text-neutral', text: '⌄' }))),
    $('div', { class: 'flex w-full flex-col items-stretch gap-3 md:flex-row md:gap-4' },
      $('div', { class: 'relative tc-grow' }, $('button', { class: box + ' w-full pl-11 pr-3 text-left text-base hover:border-gray-500', type: 'button', 'aria-expanded': whereOpen, 'aria-haspopup': 'true', 'data-k': 'wherefield', onclick: () => { whereOpen = !whereOpen; render(); } },
          $('span', { class: 'absolute left-0 flex h-12 w-11 items-center justify-center text-primary' }, svg('ring')), $('span', { class: 'flex min-w-0 flex-col leading-5' }, $('span', { class: 'text-[11px] leading-3 text-gray-600', text: 'I am waiting at' }), $('span', { class: 'truncate', text: name }))),
        $('div', { class: 'overflow-auto max-h-[22rem] absolute shadow-lg border border-gray-200 rounded-xl md:w-80 w-full mt-2 bg-white z-10 transform-gpu transition-all duration-300 ' + (whereOpen ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none invisible -translate-y-3 opacity-0'),
          role: 'group', 'aria-label': 'I am waiting at' }, [0, 1, 2, 3, ...S.geo.places.map(p => p.id)].map(opt),
          $('button', { class: 'flex w-full cursor-pointer items-center border-t border-gray-200 py-2 pl-0 pr-3 text-left transition-colors hover:bg-gray-100', 'aria-pressed': typeof myWhere === 'object', onclick: () => { whereOpen = false; locate(w => { myWhere = w; }); } },
            $('span', { class: 'mx-1.5 flex w-11 flex-none items-center justify-center md:mx-0 text-gray-600' }, ico('signal', 18)), 'Use my location'))),
      $('span', { class: 'hidden flex-none items-center text-primary md:flex', 'aria-hidden': 'true' }, ico('swap', 22)),
      $('div', { class: box + ' hidden pl-11 pr-3 text-base md:flex tc-grow', 'aria-hidden': 'true' }, $('span', { class: 'absolute left-0 flex h-12 w-11 items-center justify-center text-primary' }, svg('pin')), 'Prishtina, Kosovo'),
      $('div', { class: box + ' hidden text-base md:flex md:w-[312px] md:flex-none', 'aria-hidden': 'true' }, $('span', { class: 'flex h-full flex-1 items-center gap-2 border-r border-gray-300 pl-3' }, $('span', { class: 'flex h-[18px] w-[18px] text-gray-700' }, svg('cal')), 'Sun, Dec 13'),
        $('span', { class: 'flex flex-1 items-center pl-3 text-gray-500', text: '+ Add return' })),
      $('span', { class: 'hidden h-12 w-36 flex-none items-center justify-center gap-2 rounded-lg bg-primary text-base font-semibold text-white md:flex', 'aria-hidden': 'true' }, 'Search', ico('search', 18, '#fff')))));
  const tabsD = (wd, d, sel) => $('li', { class: 'w-full' }, $('div', { class: 'flex flex-col items-center justify-center gap-2 rounded-lg border py-3 ' + (sel ? 'border-primary' : 'bg-gray-100 opacity-50'), 'aria-disabled': !sel },
    $('p', { class: 'text-sm font-medium leading-[14px]' + (sel ? '' : ' text-gray-500'), text: wd }), $('p', { class: 'text-xs font-normal leading-3' + (sel ? '' : ' text-gray-500'), text: d })));
  const how = (h, t) => $('div', { class: 'border-b border-gray-200 py-3 last:border-0' }, $('p', { class: 'text-sm font-semibold', text: h }), $('p', { class: 'text-sm text-gray-700', text: t }));
  const allPill = $('button', { class: C.pill + ' flex-none', 'data-k': 'allmap', onclick: openAll }, $('span', { class: 'tc-bt' }, ico('pin', 16)), 'Map of all buses');
  const prevBar = past.length ? $('button', { class: 'tc-prev', 'data-k': 'prev', 'aria-expanded': prevOpen, onclick: () => { prevOpen = !prevOpen; render(); } }, ico('clock', 16), 'Previous lines', $('span', { 'aria-hidden': 'true', text: prevOpen ? '↓' : '↑' })) : null;
  const left = [geoMsg || S.whereErr ? $('div', { class: 'tc-note warn mb-4', 'aria-live': 'polite', text: geoMsg || S.whereErr + '. Showing Prizren.' }) : null,
    prevBar, strip(), prevOpen ? past.map(x => card(x, true)) : null, list.filter(x => !gone(x)).map(x => card(x)),
    hid ? $('p', { class: 'mb-4 text-xs text-gray-600', text: `${hid} departure${hid > 1 ? 's are' : ' is'} not running today.` }) : null,
    $('p', { class: 'mb-4 text-center text-xs text-gray-600', text: 'Live times come from the bus or from riders on board.' }),
    PAGE === 'rider' ? $('p', { class: 'tc-pagefoot', text: 'Trip Check, hackathon build. Real timetable; bus positions come from the demo unless a phone is sharing.' }) : null];
  const onroad = $('div', { class: 'mb-4 rounded-xl border border-gray-300 p-4 bg-white tc-onroad' }, $('p', { class: 'font-semibold mb-4 flex items-center gap-2' }, $('span', { class: 'tc-bt' }, ico('pin', 18)), 'Buses on the road now'), $('div', { class: 'cursor-pointer', onclick: openAll }, liveMap({ mode: 'all', h: 300, key: 'side' })),
    live.length ? live.map(x => { const s = at(x), m = s && !s.actual ? Math.max(1, Math.round(hmMin(s.eta || s.sched) - S.nowMin)) : null;
      return $('button', { class: 'tc-busrow', 'data-k': 'on' + x.id, onclick: () => { mapOpen = true; open(x); } }, $('span', { class: 'tc-brl' }, $('b', { text: `🚌 ${x.dep} ` }), x.op,
          $('small', { text: m != null ? `${m} min to ${s.name.startsWith('between') ? 'you' : s.name}` : `passed ${s?.name || 'your stop'}` })),
        $('span', { class: 'tc-mbadge ' + (x.late > 2 ? 'red' : 'green'), text: x.late > 2 ? `+${x.late} min` : 'on time' })); })
      : [$('p', { class: 'pt-3 text-sm text-gray-600', text: 'No bus is sending its position right now.' }), $('button', { class: 'tc-mact mt-2', 'data-k': 'simbus-side', onclick: simBuses, text: 'Demo: put 3 real trips on the road' })],
    $('button', { class: 'tc-mact main mt-3 w-full', 'data-k': 'onroad-full', onclick: openAll, text: 'Open the full map' }));
  const slot = id => document.getElementById(id);
  if (PAGE === 'rider' && slot('tc-list')) {   // rider.html is the real results page: our parts go into its slots
    const bk = slot('reservable-filter');
    if (bk && !bk.tc) { bk.tc = 1; bk.addEventListener('click', () => { onlyBk = !onlyBk; bk.setAttribute('aria-checked', onlyBk); bk.dataset.state = onlyBk ? 'checked' : 'unchecked'; repaint(); }); }
    slot('tc-search').replaceChildren(search); slot('tc-allmap').replaceChildren(allPill); slot('tc-list').replaceChildren(...left.flat(9).filter(Boolean)); slot('tc-onroad').replaceChildren(onroad);
    return [modal || allMap, confirmBox];
  }
  return [...siteTop(), search,
    $('div', { class: 'mx-4 flex flex-col lg:container lg:mx-auto lg:flex-row' },
      $('div', { class: 'flex-grow lg:mr-4 lg:max-w-[686px]' },
        $('div', { class: 'mt-4 md:mt-0' }, $('div', { class: 'mb-6 tc-daytabs text-center' }, $('ul', { class: 'flex flex-grow items-center justify-between gap-3 rounded-xl' },
          tabsD('Saturday', '12 December'), tabsD('Sunday', '13 December', true), tabsD('Monday', '14 December')), allPill)), left),
      $('div', { class: 'lg:mt-0 mt-6 lg:w-[350px] lg:flex-none' }, $('div', { class: 'tc-right mb-4' }, onroad))),
    modal || allMap, confirmBox];
}

// the route drawn as a map: north up, equirectangular. o.items(h) gives what sits right of the line (buses, report pins, "You"), pushed apart so labels never overlap
const MC = { ink: '#2c2c2c', muted: '#6E6E6E', faint: '#CACACA', info: '#F15B2D', warn: '#FFAB00', bad: '#E34850', 'warn-ink': '#996700', 'bad-ink': '#B63A40' };
function mapSvg(o) {
  const g = S.geo, pts = [...g.stops, ...g.places], c = Math.cos(42.43 * Math.PI / 180), { W, H, pad } = o;
  const xs = pts.map(p => p.lon * c), ys = pts.map(p => -p.lat), x0 = Math.min(...xs), y0 = Math.min(...ys), sx = Math.max(...xs) - x0, sy = Math.max(...ys) - y0;
  const k = Math.min((W - 2 * pad) / sx, (H - 2 * pad) / sy), ox = (W - k * sx) / 2, oy = (H - k * sy) / 2;
  const P = p => [ox + (p.lon * c - x0) * k, oy + (-p.lat - y0) * k], SP = g.stops.map(P);
  const dir = j => { const dx = SP[j + 1][0] - SP[j][0], dy = SP[j + 1][1] - SP[j][1], l = Math.hypot(dx, dy); return [dx / l, dy / l]; };
  const left = (...js) => { const d = js.map(dir).reduce((a, b) => [a[0] + b[0], a[1] + b[1]]), l = Math.hypot(...d); return [d[1] / l, -d[0] / l]; };   // left of the travel direction
  const sec = share => Math.min(Math.max(S.cum.findIndex(x => x > share) - 1, 0), 3);
  const on = share => { const j = share >= 1 ? 3 : sec(share), f = (share - S.cum[j]) / (S.cum[j + 1] - S.cum[j]);
    return [SP[j][0] + f * (SP[j + 1][0] - SP[j][0]), SP[j][1] + f * (SP[j + 1][1] - SP[j][1]), j]; };
  const anchor = n => n[0] < -.3 ? 'end' : n[0] > .3 ? 'start' : 'middle';
  const lvl = x => !o.slow || x.extra < 3 ? '' : x.extra >= 15 ? 'bad' : 'warn', col = x => lvl(x) ? MC[lvl(x)] : MC.faint;
  const right = o.items({ P, on, left, sec }).filter(Boolean).sort((a, b) => a.y - b.y);
  right.forEach((it, i) => { it.ly = it.y - it.n[1] * 22; if (i && it.ly - right[i - 1].ly < 22) it.ly = right[i - 1].ly + 22; });
  const PIN = { jam: ['≈', 'warn'], accident: ['!', 'bad'], detour: ['↪', 'warn'], nostop: ['»', 'warn'] };
  const busIco = (x, y) => sv('g', { transform: `translate(${x - 7} ${y - 7}) scale(.5833)`, style: 'fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round' }, ICON.bus.map(d => sv('path', { d })));
  return sv('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': o.label, class: 'tc-map', style: 'font-family:inherit' },
    S.sections.map((x, j) => sv('line', { x1: SP[j][0], y1: SP[j][1], x2: SP[j + 1][0], y2: SP[j + 1][1], style: `stroke:${col(x)}`, 'stroke-width': 5, 'stroke-linecap': 'round' })),
    o.slow ? S.sections.filter(x => x.extra >= 3).map(x => { const j = S.sections.indexOf(x), n = left(j), mx = SP[j][0] * .4 + SP[j + 1][0] * .6 + n[0] * 24, my = SP[j][1] * .4 + SP[j + 1][1] * .6 + n[1] * 24;   // 60% along: clear of the place labels
      return sv('text', { x: mx, y: my, 'text-anchor': anchor(n), style: `fill:${MC[lvl(x) + '-ink']}`, 'font-size': 14, 'font-weight': 600 }, `+${x.extra} min`, sv('tspan', { x: mx, dy: 15, 'font-size': 12, 'font-weight': 400, style: `fill:${MC.muted}` }, SRC[x.source])); }) : null,
    g.stops.map((st, i) => { const n = left(...[i - 1, i].filter(j => j >= 0 && j < 4)), [x, y] = SP[i];
      return [sv('circle', { cx: x, cy: y, r: 6, style: `fill:#fff;stroke:${MC.ink}`, 'stroke-width': 2.5 }),
        sv('text', { x: x + n[0] * 18, y: y + n[1] * 16 + 5, 'text-anchor': anchor(n), 'font-size': 13, 'font-weight': 600, style: `fill:${MC.ink}` }, st.name)]; }),
    o.places ? g.places.map(pl => { const [x, y, j] = on(pl.share), n = left(j);
      return [sv('rect', { x: x - 5, y: y - 5, width: 10, height: 10, transform: `rotate(45 ${x} ${y})`, style: `fill:#fff;stroke:${MC.ink}`, 'stroke-width': 2 }),
        sv('text', { x: x + n[0] * 14, y: y + n[1] * 14 + 4, 'text-anchor': anchor(n), 'font-size': 12, style: `fill:${MC.ink}` }, pl.name, sv('tspan', { 'font-size': 11, style: `fill:${MC.muted}` }, ' (not a listed stop)'))]; }) : null,
    right.map(it => { const lx = it.x - it.n[0] * 22, ly = it.ly;
      return [sv('line', { x1: it.x, y1: it.y, x2: lx, y2: ly, style: `stroke:${MC.faint}`, 'stroke-width': 1 }),
        it.kind === 'bus' ? [sv('path', { d: `M${it.x - 5} ${it.y - 7}L${it.x} ${it.y}L${it.x + 5} ${it.y - 7}z`, style: 'fill:#F15B2D' }),
          sv('rect', { x: it.x - 22, y: it.y - 26, width: 44, height: 20, rx: 8, style: `fill:${it.offRoute ? '#fff' : '#F15B2D'};stroke:${it.offRoute ? '#F15B2D' : '#fff'}`, 'stroke-width': 2 }),
          sv('text', { x: it.x, y: it.y - 12, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, style: `fill:${it.offRoute ? '#F15B2D' : '#fff'}` }, it.text.slice(0, 5)),
          sv('text', { x: lx + 4, y: ly + 4, 'font-size': 12, style: `fill:${MC.ink}` }, it.text.slice(6))]
        : it.kind === 'you' ? [sv('circle', { cx: it.x, cy: it.y, r: 6, style: `fill:${MC.ink};stroke:#fff`, 'stroke-width': 2 }), sv('text', { x: lx + 4, y: ly + 4, 'font-size': 12, 'font-weight': 600, style: `fill:${MC.ink}` }, it.text)]
        : [sv('circle', { cx: lx + 10, cy: ly, r: 10, style: `fill:${MC[PIN[it.rep.kind][1]]}` }), sv('text', { x: lx + 10, y: ly + 4.5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, style: 'fill:#fff' }, PIN[it.rep.kind][0]),
          sv('text', { x: lx + 24, y: ly + 4, 'font-size': 12, style: `fill:${MC.ink}` }, `${it.rep.riders} rider${it.rep.riders > 1 ? 's' : ''}`)]]; }));
}

// the rider's map: only this bus, the stops and the rider's waiting point; under it the Google Maps link
function miniMap(t) {
  const pos = t.pos?.live && !t.ended ? t.pos : null, ago = n => n < 60 ? `${n} s ago` : `${Math.round(n / 60)} min ago`;
  return $('div', { class: 'relative' }, liveMap({ mode: 'trip', trip: t.id, h: 260 }),
    $('button', { class: 'tc-mbtn tc-mfs', 'aria-label': 'Full screen', title: 'Full screen', 'data-k': 'trip-full', onclick: () => { openTrip = null; mapOpen = false; openAll(); if (pos) mapSel = t.id; render(); } }, ico('expand', 18)),
    $('p', { class: 'px-4 py-2 text-xs text-gray-700', 'aria-live': 'polite', text: !pos ? 'No live position. Timetable only.' : pos.by === 'device' ? `Position from the bus, ${ago(pos.ageS ?? 0)}` : `Position from a rider's phone on board, ${ago(pos.ageS ?? 0)}` }));
}

// the live map: Leaflet with OpenStreetMap tiles. Without Leaflet, a sized box or tiles, the route drawing (mapSvg) instead.
// Each map's box is kept across re-renders and its markers move in place, so the bus moves and the reader's zoom stays.
const LM = {}, OSM = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const atShare = sh => { const g = S.geo.stops, j = Math.min(Math.max(S.cum.findIndex(c => c > sh) - 1, 0), g.length - 2), f = Math.min(Math.max((sh - S.cum[j]) / (S.cum[j + 1] - S.cum[j]), 0), 1);
  return [g[j].lat + f * (g[j + 1].lat - g[j].lat), g[j].lon + f * (g[j + 1].lon - g[j].lon)]; };
// the real road between stops (server geo.road, one polyline per pair of stops); positions keep the share along the route, drawn on the road
const ROAD = () => S.geo.road?.length === S.geo.stops.length - 1 ? S.geo.road : null;
const segAt = sh => { const n = S.geo.stops.length, j = Math.min(Math.max(S.cum.findIndex(c => c > sh) - 1, 0), n - 2); return [j, Math.min(Math.max((sh - S.cum[j]) / (S.cum[j + 1] - S.cum[j]), 0), 1)]; };
const kmLL = (a, b) => Math.hypot((a[0] - b[0]) * 111.3, (a[1] - b[1]) * 111.3 * Math.cos(a[0] * Math.PI / 180));
function roadCut(seg, f) {   // the part of one road segment up to fraction f of its length, ending on the exact point
  const L = seg.slice(1).map((q, i) => kmLL(seg[i], q)), tot = L.reduce((a, b) => a + b, 0); let d = f * tot; const out = [seg[0]];
  for (let i = 0; i < L.length; i++) { if (d <= L[i]) { const r = L[i] ? d / L[i] : 0; out.push([seg[i][0] + (seg[i + 1][0] - seg[i][0]) * r, seg[i][1] + (seg[i + 1][1] - seg[i][1]) * r]); return out; } d -= L[i]; out.push(seg[i + 1]); }
  return out; }
const roadPt = sh => { const R = ROAD(); if (!R) return atShare(sh); const [j, f] = segAt(sh); return roadCut(R[j], f).at(-1); };
const roadUpTo = sh => { const R = ROAD(); if (!R) return null; const [j, f] = segAt(sh); return [...R.slice(0, j).flat(), ...roadCut(R[j], f)]; };
const kmB = (a, b) => Math.hypot((a.lat - b.lat) * 111.3, (a.lon - b.lon) * 111.3 * Math.cos(a.lat * Math.PI / 180));
// the bus that reaches my stop next (not yet past it, nearest along the route); if all passed me, the nearest one; km along the route
function closestBus() {
  const live = S.trips.filter(x => x.pos?.live && !x.ended && !x.hidden); if (!live.length) return null;
  const g = S.geo.stops, total = g.reduce((a, p, i) => i ? a + kmB(g[i - 1], p) : 0, 0), sh = wShare(myWhere) ?? S.trips[0].here?.share ?? 0, pt = wPt(myWhere);
  const ahead = live.filter(x => (x.p ?? 0) <= sh + .002).sort((a, b) => (b.p ?? 0) - (a.p ?? 0));
  if (ahead.length) return { t: ahead[0], km: (sh - (ahead[0].p ?? 0)) * total };
  const t = [...live].sort((a, b) => kmB(a.pos, pt) - kmB(b.pos, pt))[0]; return { t, km: Math.abs((t.p ?? 0) - sh) * total };
}
const busState = t => t?.pos?.by === 'rider-gps' ? "from a rider's phone" : t?.late == null ? '' : t.late > 2 ? `${t.late} min late` : 'on time';
const mapBuses = m => m.mode === 'road'
  ? S.devices.filter(d => d.lastSeenMin != null && d.lastSeenMin <= 3 && d.lat != null).map(d => { const tr = S.trips.find(t => t.id === (d.trip || d.waitTrip));
      return { id: 'd' + d.id, ll: [d.lat, d.lon], dep: tr?.dep || 'bus', tip: `${tr ? tr.dep + ' ' : ''}${d.op}` + (tr && d.trip ? ' · ' + busState(tr) : ''), late: d.trip ? tr?.late : null }; })
  : S.trips.filter(t => t.pos?.live && !t.ended && (m.mode === 'all' || t.id === m.trip)).map(t => ({ id: 't' + t.id, trip: t.id, ll: t.p != null ? roadPt(Math.min(t.p, 1)) : [t.pos.lat, t.pos.lon], dep: t.dep, tip: `${t.dep} ${t.op} · ${busState(t)}`, late: t.late, rider: t.pos.by === 'rider-gps' }));
// the bus marker on every map: an orange pill with the departure time, its tip on the position; a dot for on time or late; hollow when a rider's phone gives the position
const busPill = (x, near) => `<span class="tc-mkw"><span class="tc-mk${x.rider ? ' hollow' : ''}${near ? ' near' : ''}"><b class="tc-mbe">🚌</b>${x.dep}${x.late == null ? '' : `<i class="${x.late > 2 ? 'late' : 'ok'}"></i>`}</span></span>`;
const PINS = { jam: ['≈', '#FFAB00'], accident: ['!', '#E34850'], detour: ['↪', '#FFAB00'], nostop: ['»', '#FFAB00'] };
function svgMap(m) {   // the fallback: the same content as the route drawing
  const t = S.trips.find(x => x.id === m.trip), w = myWhere, pt = m.mode !== 'road' && wPt(w), share = isStop(w) ? S.cum[w] : t?.here?.share ?? 0;
  return mapSvg(m.mode === 'road' ? { W: 620, H: 640, pad: 44, slow: true, places: true, label: 'Map of the route from Prizren to Prishtinë',
      items: h => [...S.devices.filter(d => d.lastSeenMin != null && d.lastSeenMin <= 3).map(d => { const [x, y] = h.P(d), st = d.where.kind === 'station', tr = S.trips.find(t => t.id === (d.trip || d.waitTrip));   // parked: beside the station, not on it
          return { x: st ? x + 16 : x, y: st ? y - 16 : y, n: h.left(h.sec(d.share)), kind: 'bus', offRoute: d.offRoute, text: (tr ? tr.dep + ' ' : '') + d.op.split(' ')[0] + (d.offRoute ? ' (off the usual road)' : '') }; }),
        ...S.reports.map(r => { const [x, y, j] = h.on(r.share); return { x, y, n: h.left(j), kind: 'rep', rep: r }; })] }
    : { W: 340, H: 260, pad: 24, slow: m.mode === 'all', places: false, label: m.mode === 'all' ? 'Map: the buses on the road now and where you wait' : `Map: the ${t.dep} bus and where you wait`,
      items: h => [...S.trips.filter(x => x.pos?.live && !x.ended && (m.mode === 'all' || x.id === m.trip)).map(x => (([px, py]) => ({ x: px, y: py, n: h.left(h.sec(x.p ?? 0)), kind: 'bus', text: `${x.dep} ${x.op.split(' ')[0]}` }))(h.P(x.pos))),
        pt && (([x, y]) => ({ x, y, n: h.left(h.sec(share)), kind: 'you', text: 'You' + (isStop(w) ? '' : ' · ' + wName(w)) }))(h.P(pt))] });
}
function liveMap(m) {
  const k = m.key || m.mode + (m.trip || ''), e = LM[k] || (LM[k] = {});
  e.m = m;
  if (!globalThis.L || e.svg) return $('div', { class: 'tc-svgmap' }, svgMap(m), e.svg === 'tiles' ? $('p', { class: 'mt-2 text-xs text-gray-600', text: 'Map tiles need an internet connection. Showing the route drawing.' }) : null);
  if (!e.el) { e.el = document.createElement('div'); e.el.className = 'tc-lmap'; }
  if (m.full) e.el.classList.add('tc-lfull'); else e.el.style.height = m.h + 'px';
  return e.el;
}
let mailOpenB = null, fillMsg = '';
// demo only: three real trips on the road (simulated positions), clock at ×10 so they move during a talk
const simBuses = async () => { await post('/api/clock', { speed: 0, at: '13:38' }); for (const [trip, late] of [[18904, 4], [1066, 0], [517, 9]]) await post('/api/demo', { trip, late }); await post('/api/clock', { speed: 10 }); };
const stopsRow = t => { if (!t?.stops) return null;
  const rows = t.stops.map((s, i) => ({ s, me: !t.here && isStop(myWhere) && i === myWhere }));
  if (t.here) { const k = S.cum.findIndex(c => c > t.here.share); rows.splice(k < 0 ? rows.length : k, 0, { s: t.here, me: true }); }   // the place sits between its two stops
  return $('div', { class: 'tc-mstops' }, rows.map(({ s, me }) => $('span', { class: (s.actual ? 'done' : '') + (me ? ' mine' : '') }, $('b', { text: s.name?.startsWith('between') ? 'Your stop' : s.name }), s.actual ? '✓ ' + s.actual : s.eta ? '~' + s.eta : s.sched, me ? $('i', { text: 'You' }) : null))); };
// demo only: put every kind of case on the board at once (simulated positions and answers, real trips)
async function fillDay() {
  fillMsg = 'Filling the day (simulated), about 20 s…'; repaint();
  const at = '13:38', P = post;
  await P('/api/reset'); await P('/api/clock', { speed: 0, at });
  await P('/api/demo', { trip: 18904, late: 4 });                       // 13:00 Bres Turs: bus GPS, a bit late
  await P('/api/demo', { trip: 517, late: 9 });                         // 13:45 Halimaj: GPS, 9 min late -> new time proposed
  await P('/api/crowd', { trip: 1066, stop: 0, n: 3, a: 'yes' });        // 13:25 Mir Tours: no device, riders on board
  await P('/api/crowd', { trip: 2735, stop: 0, n: 3, a: 'no' });         // 13:00 Arbëria: riders say it never came
  await P('/api/traffic', { section: 2, extra: 12 });                    // Shtime -> Lipjan slower today
  await P('/api/clock', { speed: 120 });
  while ((await fetch('/api/state').then(r => r.json())).now < '14:08') await new Promise(r => setTimeout(r, 500));
  await P('/api/clock', { speed: 0 });
  await P('/api/intent', { rider: 'demo-wait', trip: 1797, stop: 0 }); await P('/api/answer', { rider: 'demo-wait', trip: 1797, stop: 0, a: 'notyet' });   // 14:05 Sharri: not here yet
  await P('/api/crowd', { trip: 18904, kind: 'jam', n: 2 });             // riders on the road report a jam ahead of the 13:00
  fillMsg = ''; repaint(); }
const openAll = () => { allOpen = true; mapSel = null; if (LM.full) LM.full.manual = false; history.pushState?.({ tcMap: 1 }, ''); render(); };
const closeAll = () => { allOpen = false; mapSel = null; if (history.state?.tcMap) history.back(); render(); };
globalThis.addEventListener?.('popstate', () => { if (allOpen) { allOpen = false; render(); } });
const repaint = () => { document.getElementById('main').k = null; render(); };
function syncMaps() {
  const Lf = globalThis.L; if (!Lf) return;
  for (const e of Object.values(LM)) { if (e.svg || !e.el?.isConnected) continue;
    if (!e.map) { if (!e.el.clientWidth || !e.el.clientHeight) { e.svg = 'size'; repaint(); continue; }
      const map = e.map = Lf.map(e.el, e.m.full ? { minZoom: 8, maxZoom: 17 } : { scrollWheelZoom: false }), tiles = Lf.tileLayer(OSM, { maxZoom: 18, attribution: '© OpenStreetMap contributors' }).addTo(map);
      let fails = 0, ok = false;
      tiles.on('tileload', () => { ok = true; });
      tiles.on('tileerror', () => { if (++fails >= 3 && !ok && !e.svg) { e.svg = 'tiles'; map.remove(); e.map = e.el = null; repaint(); } });
      const label = (mk, text) => mk.bindTooltip(text, { permanent: true, direction: 'right', offset: [8, 0], className: 'tc-mlabel' });
      e.R = S.geo.stops.map(p => [p.lat, p.lon]);
      Lf.polyline(ROAD() ? ROAD().flat() : e.R, { color: '#ffffff', weight: 9, opacity: .9 }).addTo(map); Lf.polyline(ROAD() ? ROAD().flat() : e.R, { color: '#7a8594', weight: 5, opacity: .95 }).addTo(map);
      e.slow = Lf.layerGroup().addTo(map); e.driven = Lf.polyline([], { color: '#2D9D78', weight: 5 }).addTo(map);
      S.geo.stops.forEach(p => label(Lf.circleMarker([p.lat, p.lon], { radius: 5, color: '#2c2c2c', weight: 2.5, fillColor: '#fff', fillOpacity: 1 }), p.name).addTo(map));
      S.geo.places.forEach(p => (staff => staff ? label : (mk, t) => mk.bindTooltip(t, { direction: 'right', className: 'tc-mlabel' }))(e.m.mode === 'road')(Lf.marker([p.lat, p.lon], { icon: Lf.divIcon({ className: '', html: '<span class="tc-mdiamond"></span>', iconSize: [12, 12], iconAnchor: [6, 6] }) }), p.name).addTo(map));
      e.bus = {}; e.rep = {}; e.w = e.el.clientWidth;
      if (e.m.full) map.on('movestart', () => { if (!e.auto) e.manual = true; });   // moved or zoomed by hand: updates only move the markers
      if (e.m.mode === 'road') map.on('zoomend', () => e.el.classList.toggle('tc-zlow', map.getZoom() < 12)); }
    else if (e.el.clientWidth !== e.w) { e.w = e.el.clientWidth; e.map.invalidateSize(); }
    drawMap(e, Lf); }
}
function drawMap(e, Lf) {
  const m = e.m, map = e.map, g = S.geo.stops, staff = m.mode === 'road', t = S.trips.find(x => x.id === m.trip);
  e.slow.clearLayers();
  S.sections.forEach((x, j) => x.extra >= 3 && Lf.polyline(ROAD()?.[j] || [[g[j].lat, g[j].lon], [g[j + 1].lat, g[j + 1].lon]], { color: x.extra >= 15 ? '#E34850' : '#FFAB00', weight: 6 }).addTo(e.slow));
  e.driven.setLatLngs(t && t.p != null ? roadUpTo(Math.min(t.p, 1)) || [...g.filter((_, i) => S.cum[i] < t.p).map(p => [p.lat, p.lon]), atShare(Math.min(t.p, 1))] : []);
  const icon = (html, size) => Lf.divIcon({ className: '', html, iconSize: [size, size], iconAnchor: [size / 2, size / 2] });
  const bus = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICON.bus.map(d => `<path d="${d}"/>`).join('')}</svg>`;
  const move = (set, list, make) => { const seen = new Set(list.map(x => x.id));
    list.forEach(x => set[x.id] ? set[x.id].setLatLng(x.ll) : (set[x.id] = make(x).addTo(map)));
    for (const id in set) if (!seen.has(id)) { set[id].remove(); delete set[id]; } };
  const cl = m.mode === 'all' ? closestBus() : null, B = mapBuses(m), near = m.mode === 'all' ? 't' + (mapSel || cl?.t.id) : null;
  const pin = x => Lf.divIcon({ className: '', html: busPill(x, x.id === near), iconSize: [80, 36], iconAnchor: [40, 36] });
  B.forEach(x => { const html = busPill(x, x.id === near), k = e.bus[x.id];
    if (!k) { e.bus[x.id] = Lf.marker(x.ll, { icon: pin(x), zIndexOffset: x.id === near ? 2000 : 1000 }).bindTooltip(x.tip, { direction: 'top', offset: [0, -34], className: 'tc-mtip' + (staff ? ' perm' : ''), permanent: staff }).addTo(map);
      e.bus[x.id].html = html; if (m.full && x.trip) e.bus[x.id].on('click', () => { mapSel = x.trip; render(); }); }
    else { k.setLatLng(x.ll); k.setTooltipContent(x.tip); if (k.html !== html) { k.html = html; k.setIcon(pin(x)); k.setZIndexOffset(x.id === near ? 2000 : 1000); } } });
  for (const id in e.bus) if (!B.some(x => x.id === id)) { e.bus[id].remove(); delete e.bus[id]; }
  move(e.rep, staff ? S.reports.map(r => ({ id: r.id, ll: roadPt(r.share), r })) : [], x => Lf.marker(x.ll, { icon: icon(`<span class="tc-mrep" style="background:${PINS[x.r.kind][1]}">${PINS[x.r.kind][0]}</span><span class="tc-mtag">${x.r.riders} rider${x.r.riders > 1 ? 's' : ''}</span>`, 22) }));
  const pt = !staff && wPt(myWhere), you = pt ? [{ id: 'you', ll: [pt.lat, pt.lon] }] : [];
  if (e.youAt && !sameW(e.youAt, you[0]?.ll)) { e.you?.you?.remove(); e.you = {}; }   // the rider picked another place
  e.youAt = you[0]?.ll; e.you = e.you || {};
  move(e.you, you, x => Lf.marker(x.ll, { zIndexOffset: 900, icon: Lf.divIcon({ className: '', html: '<span class="tc-mpin"></span><span class="tc-mtag">You</span>', iconSize: [20, 26], iconAnchor: [10, 26] }) }));
  if (m.full) { if (!e.manual) { e.auto = true; const c = e.bus['t' + (mapSel || cl?.t.id)];   // me and the chosen bus (first: the one that reaches me next), clear of the card; following until moved by hand
      if (c && pt) map.fitBounds([c.getLatLng(), [pt.lat, pt.lon]], { paddingTopLeft: [70, 90], paddingBottomRight: [120, cardH() + 30], maxZoom: 14, animate: false });
      else map.setView(pt ? [pt.lat, pt.lon] : e.R[0], 13, { animate: false });
      e.auto = false; } return; }
  if (!e.fitted) { e.fitted = true;
    const b = B[0]?.ll, focus = m.mode === 'trip' && b && pt ? [b, [pt.lat, pt.lon]] : e.R;
    map.fitBounds(focus, { padding: [36, 36], maxZoom: 13 }); }
}
const cardH = () => (document.querySelector('.tc-mcard')?.offsetHeight || 300) + 16;   // the bottom card covers this much of the map
const centreOn = id => { mapSel = id; if (LM.full) LM.full.manual = false; render(); };   // me and that bus in view, following it
const mapMe = () => { mapSel = null; if (LM.full) LM.full.manual = false; render(); };
const mapAll = () => { const e = LM.full; if (!e?.map) return; e.manual = true; e.map.fitBounds([...e.R, ...Object.values(e.bus).map(k => k.getLatLng())], { paddingTopLeft: [60, 80], paddingBottomRight: [60, cardH() + 30] }); };
const geo = () => globalThis.navigator?.geolocation;
const startShare = trip => post('/api/share', { rider, trip, on: true }).then(res => { if (!res?.ok) return;
  rgps = { trip, err: geo() ? '' : 'This browser has no location service.' };
  rgps.id = geo()?.watchPosition(p => post('/api/ping', { rider, trip, lat: p.coords.latitude, lon: p.coords.longitude }), e => { if (rgps) { rgps.err = e.message; render(); } }, { enableHighAccuracy: true, maximumAge: 5000 });
  render(); });
const stopShare = trip => { if (rgps) geo()?.clearWatch(rgps.id); rgps = null; post('/api/share', { rider, trip, on: false }); };

// the rider's road report, in the trip details on rider.html ("Report something on the road")
function reportForm() {
  const g = S.geo;
  const sh = wShare(roadWhere), schedAt = (t, x) => { const j = Math.max(0, Math.min(S.cum.findIndex(c => c > x) - 1, 3)); return t.stops[j].schedMin + (x - S.cum[j]) / (S.cum[j + 1] - S.cum[j]) * (t.stops[j + 1].schedMin - t.stops[j].schedMin); };
  const due = S.trips.filter(t => t.live || (sh != null ? Math.abs(schedAt(t, sh) - S.nowMin) <= 45 : t.stops[0].schedMin <= S.nowMin + 15 && t.stops[4].schedMin >= S.nowMin));
  const send = (kind, trip) => post('/api/report', { rider, kind, where: roadWhere, trip }).then(res => { roadAsk = null; roadMsg = res?.ok ? 'Thank you. Others nearby can confirm it.' : res; render(); });
  const KB = [['jam', 'clock', 'Heavy traffic'], ['accident', 'alert', 'Accident or road blocked'], ['detour', 'flag', 'The bus took another road'], ['nostop', 'chevron', 'The bus passed without stopping'],];
  const pick = kind => ['detour', 'nostop'].includes(kind) ? (roadAsk = kind, roadMsg = '', render()) : send(kind);
  const reps = [...S.reports].sort((a, b) => Math.abs(a.share - (sh ?? 0)) - Math.abs(b.share - (sh ?? 0)));
  const h2 = text => $('p', { class: 'tc-h text-base font-semibold', text });
  const report = [
    $('label', { class: 'mb-2 block text-xs font-semibold text-gray-600', text: 'I am at' }),
    $('div', { class: 'flex flex-wrap gap-2', role: 'group', 'aria-label': 'I am at' }, [0, 1, 2, 3, 4, ...g.places.map(p => p.id)].map(w => $('button', { class: 'tc-chip', 'data-k': 'rw' + w, 'aria-pressed': sameW(roadWhere, w), onclick: () => { roadWhere = w; roadAsk = null; roadMsg = ''; render(); } },
      wName(w), isStop(w) ? null : $('small', { text: ' on the way' }))),
      $('button', { class: 'tc-chip', 'aria-pressed': typeof roadWhere === 'object', onclick: () => locate(w => { roadWhere = w; roadAsk = null; }) }, 'Use my location')),
    geoMsg ? $('div', { class: 'tc-note warn mt-3', 'aria-live': 'polite', text: geoMsg }) : null,
    roadAsk ? [h2('Which bus?'), due.length ? $('div', { class: 'flex flex-col gap-2' }, due.map(t => $('button', { class: 'tc-devrow', 'data-k': 'a' + t.id, onclick: () => send(roadAsk, t.id) }, $('b', { class: 'text-sm', text: `${t.dep} ${t.op}` }), badge(t))))
        : $('p', { class: 'text-sm text-gray-600', text: 'No bus is due here around now.' }), $('button', { class: C.pill + ' mt-2', onclick: () => { roadAsk = null; render(); }, text: 'Cancel' })]
    : [h2('What do you see?'), $('div', { class: 'grid grid-cols-2 gap-2' }, KB.map(([k, ic, l]) => $('button', { class: 'tc-kind', 'data-k': 'k' + k, 'aria-pressed': roadAsk === k, onclick: () => pick(k) }, $('span', { class: 'text-neutral' }, ico(ic, 22)), l)))],
    roadMsg ? $('div', { class: 'tc-note mt-3 ' + (roadMsg.startsWith('Thank') ? 'ok' : 'warn'), 'aria-live': 'polite', text: roadMsg }) : null,
    h2('Reported near you'),
    reps.length ? $('div', { class: 'flex flex-col gap-2' }, reps.map(r => $('div', { class: 'rounded-xl border border-gray-300 p-3' }, $('p', { class: 'text-sm font-semibold', text: r.text }), $('p', { class: 'text-xs text-gray-600', text: `${r.ageMin} min ago · ${r.riders} rider${r.riders > 1 ? 's' : ''}` }),
      r.mine ? $('p', { class: 'text-xs text-gray-600', text: 'your report' }) : r.voted ? $('p', { class: 'text-xs text-gray-600', text: 'Thank you for checking' })
      : $('div', { class: 'mt-2 flex gap-1.5' }, ...[[true, 'Still there'], [false, 'Not anymore']].map(([v, l]) => $('button', { class: C.thumb, 'data-k': l + r.id, onclick: () => post('/api/confirm', { rider, id: r.id, still: v }), text: l }))))))
      : $('p', { class: 'text-sm text-gray-600', text: 'Nothing reported in the last 30 minutes.' })];
  return report;
}
function road() {
  const g = S.geo, buses = S.devices.filter(d => d.lastSeenMin != null && d.lastSeenMin <= 3), slow = S.sections.filter(x => x.extra >= 3);
  const map = liveMap({ mode: 'road', h: 520 });

  const kind = (c, t) => abadge(t, c);
  const G = g.stops, RK = { jam: 'Heavy traffic', accident: 'Accident or road blocked', detour: 'The bus took another road', nostop: 'The bus passed without stopping' };
  return shell('The road right now', 'Buses measure the road as they drive it. Riders add what they see.',
    $('div', { class: 'tc-roadwrap' },
      $('section', { class: 'adm-box' }, $('div', { class: 'adm-box-head' }, 'Map', $('small', { text: `${buses.length} bus device${buses.length === 1 ? '' : 's'} reporting` })), map,
        $('div', { class: 'tc-legend' }, kind('gray', '○ stop'), kind('gray', '◇ place, not a stop'), $('span', { class: 'adm-badge gray tc-legbus' }, raw('<span class="tc-mk">13:45</span>'), 'bus'), kind('gray', 'grey line: normal'), kind('orange', '3 to 14 min slower'), kind('red', '15+ min slower'), kind('gray', '≈ jam · ! accident · ↪ » about a bus')),
        $('a', { class: 'adm-btn outline', href: gmaps(G[0], G[G.length - 1], G.slice(1, -1)), target: '_blank', rel: 'noopener' }, ico('pin', 16), 'Open the route in Google Maps')),
      $('section', { class: 'adm-box' }, $('div', { class: 'adm-box-head' }, 'Reports from riders'),
        S.reports.length ? $('ul', { class: 'tc-loglist' }, S.reports.map(r => $('li', { class: 'tc-log' }, $('span', { class: 'tc-mrep', style: `background:${(PINS[r.kind] || ['', '#8E8E8E'])[1]}`, text: (PINS[r.kind] || ['•'])[0] }),
          $('div', {}, $('b', { text: RK[r.kind] || r.text }), $('div', { class: 'adm-note', text: `${r.where} · ${r.riders > 1 ? `confirmed by ${r.riders} riders` : '1 rider, waiting for a second'} · ends in ${Math.max(0, 30 - r.ageMin)} min` })))))
        : $('p', { class: 'adm-note', text: 'No reports in the last 30 minutes.' }),
        $('p', { class: 'adm-note', style: 'margin-top:12px', text: 'A report needs a second rider and ends after 30 minutes.' }))),
    $('section', { class: 'adm-box tc-gap' }, $('div', { class: 'adm-box-head' }, 'Where arrival times come from'),
      $('div', { class: 'adm-table' }, $('table', {}, $('thead', {}, $('tr', {}, ['Source', 'Status', 'How'].map(h => $('th', { text: h })))), $('tbody', {},
        $('tr', {}, $('td', { text: 'Buses ahead' }), $('td', {}, abadge('working', 'green')), $('td', { text: 'Measured from tracked buses: how much longer each section took than the timetable. Used for 45 minutes.' })),
        $('tr', {}, $('td', { text: 'Riders\' reports' }), $('td', {}, abadge('working', 'green')), $('td', { text: 'Counted once two people agree. A report expires after 30 minutes without a "still there", or at once after two "not anymore".' })),
        $('tr', {}, $('td', { text: 'Traffic provider (Google, TomTom, HERE, Mapbox)' }), $('td', {}, abadge('not connected')), $('td', { text: 'None of them publishes live traffic for Kosovo today, so on Kosovo roads the first two sources carry the arrival time. On international routes a provider can fill in where no bus has driven yet. It needs a key and billing, so it is not called yet.' })))))));
}

// driver.html: pick the departure, then this phone sends the bus's position; a device already on that bus (or ?device=) shows the device screen
const drvTop = () => $('header', { class: 'border-b border-gray-200 px-4 py-[10px]' }, $('div', { class: 'mx-auto flex max-w-[480px] items-center' }, $('a', { 'aria-label': 'Home', href: 'rider.html', class: 'flex h-7 w-40 items-center' }, svg('logo'))));
function drive() {
  const two = (sq, e) => [sq, en(e)], big = 'text-center font-semibold flex w-full items-center justify-center rounded-full bg-primary px-6 text-base !font-bold text-white h-14 flex-col leading-5';
  const opBtn = (k, label, on) => $('button', { class: 'tc-devrow mb-2 !text-base font-semibold', 'data-k': k, onclick: on }, label);
  const d = S.devices.find(x => x.id === dDev) || (!dDev && dTrip ? S.devices.find(x => x.trip === dTrip || x.waitTrip === dTrip) : null);
  const blocked = !globalThis.isSecureContext ? 'Open this page over https or on the bus\'s own phone app; location is blocked on plain http.' : !navigator.geolocation ? 'This browser has no location service. Open this page in Chrome or Safari.' : '';
  const wrap = (...k) => [drvTop(), $('div', { class: 'tc-drv' }, k)];
  if (!d && !dTrip && !drvOp) return wrap($('h1', { class: 'mb-4 text-xl font-medium' }, 'Cila kompani është ky autobus?', en('Which company is this bus?')),   // no ?op= link: pick once, remembered
    S.operators.map(op => opBtn('op' + op, op, () => { drvOp = op; localStorage.setItem('tc-op', op); render(); })));
  if (!d) { const tr = dTrip && S.trips.find(t => t.id === dTrip);
    return wrap($('h1', { class: 'mb-6 text-xl font-medium', text: tr ? `${tr.dep} ${tr.op}` : drvOp + (drvBus ? ` · ${drvBus}` : '') }),
      blocked ? $('div', { class: 'tc-note bad mb-4', role: 'alert', text: blocked }) : null,
      $('button', { class: big, 'data-k': 'startshare', disabled: !!blocked, onclick: () => startGps(tr ? { trip: tr.id } : { operator: drvOp, bus: drvBus }) }, 'Nis', $('span', { class: 'text-xs font-normal', text: 'Start' })),
      $('p', { class: 'mt-3 text-sm text-gray-600' }, 'Nis një herë. Faqja e gjen nisjen vetë.', en('Start once. The page finds your departure by itself.'))); }
  const me = gps && gps.dev === d.id, off = d.offKm, tr = S.trips.find(t => t.id === d.trip);
  const pick = id => { notThis = false; post('/api/match', { device: d.id, trip: id }); };
  const ask = d.ask ? $('div', { class: 'tc-stack' }, $('h2', { class: 'text-xl font-semibold' }, 'Ku po shkon ky autobus?', en('Where is this bus going?')),
      d.ask.map(id => S.trips.find(t => t.id === id)).filter(Boolean).map(t => $('button', { class: big + ' !h-16', 'data-k': 'm' + t.id, onclick: () => pick(t.id), text: `${t.stops[t.stops.length - 1].name} · ${t.dep}` })))
    : notThis ? $('div', { class: 'tc-stack' }, $('h2', { class: 'text-xl font-semibold' }, 'Cila nisje?', en('Which departure?')),
      S.trips.filter(t => t.op === d.op && Math.abs(hmMin(t.dep) - S.nowMin) <= 120).slice(0, 4).map(t => opBtn('m' + t.id, `${t.dep} → ${t.stops[t.stops.length - 1].name}`, () => pick(t.id))),
      opBtn('mnone', 'Asnjëra · None of these', () => pick(null)))
    : d.nomatch && !d.trip ? $('div', { class: 'tc-dpanel warn' }, `Asnjë nisje e ${d.op} nga këtu tani.`, en(`No departure of ${d.op} from here right now. Position is still shared.`)) : null;
  const fix = me ? $('p', { class: 'text-sm text-gray-600', 'aria-live': 'polite' }, gps.err ? $('b', { class: 'tc-late', text: gps.err.includes('denied') ? 'Location is blocked for this page. Allow location for this site in the browser settings, then start again.' : gps.err })
      : gps.at ? `Duke ndarë pozitën · Sharing position · ${gps.at}, ±${gps.acc} m` : 'Waiting for the first position…',
    off > 2 ? $('b', { class: 'block tc-late', text: `This phone is not on the route (${off.toFixed(1)} km away)` }) : null,
    gps.lock ? null : $('span', { class: 'block', text: 'Keep this page open.' })) : null;
  return wrap($('h1', { class: 'mb-3 text-xl font-medium', text: d.op + (d.bus ? ` · ${d.bus}` : '') }), fix, ask || driver(),
    me && d.lat != null && off > 2 ? liveMap({ mode: 'road', h: 220, key: 'drv' }) : null,
    $('div', { class: 'mt-4 flex items-center justify-between' }, me ? $('button', { class: 'text-sm font-medium text-gray-700 underline', 'data-k': 'stopshare', onclick: () => { stopGps(); dDev = null; render(); } }, 'Ndalo · Stop sharing') : $('span'),
      tr && !ask ? $('button', { class: 'text-sm text-primary', 'data-k': 'notthis', onclick: () => { notThis = true; render(); } }, 'Jo kjo nisje · Not this trip') : null));
}
const startGps = body => post('/api/device', body).then(res => { if (!res?.device) return;
  dDev = res.device; gps = { dev: res.device, n: 0, err: '', lock: false };
  navigator.wakeLock?.request('screen').then(l => { gps.lock = l; render(); }).catch(() => {});   // keep the screen on: browsers stop location when it sleeps
  gps.id = navigator.geolocation.watchPosition(p => { gps.n++; gps.err = ''; gps.acc = Math.round(p.coords.accuracy); gps.at = new Date().toTimeString().slice(0, 8);
    post('/api/ping', { device: res.device, lat: +p.coords.latitude.toFixed(6), lon: +p.coords.longitude.toFixed(6) }); },
    e => { gps.err = e.message || 'Location not available'; render(); }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
  render(); });
const stopGps = () => { navigator.geolocation?.clearWatch(gps.id); gps.lock?.release?.(); gps = null; };

// demo.html: the presenter's remote control; every demo action lives here
function remote() {
  const sp = S.clock.speed, set = (speed, extra = {}) => post('/api/clock', { speed, ...extra });
  const b = (t, path, body, label) => $('button', { 'data-k': t.id + label, onclick: () => post(path, { trip: t.id, ...body }), text: label });
  return $('div', { class: 'tc-remote' },
    $('p', { class: 'mb-3' }, 'Remote control for the demo. The three pages are ', $('a', { class: 'text-primary', href: 'rider.html', target: '_blank', text: 'rider.html' }), ', ',
      $('a', { class: 'text-primary', href: 'staff.html', target: '_blank', text: 'staff.html' }), ' and ', $('a', { class: 'text-primary', href: 'driver.html', target: '_blank', text: 'driver.html' }), '.'),
    $('h2', { class: 'mt-4 font-semibold', text: 'Demo clock' }),
    $('p', {}, $('b', { class: 'mr-2 text-2xl', text: S.now }), [[0, 'Pause'], [20, '×20'], [60, '×60']].map(([v, l]) => $('button', { 'aria-pressed': sp === v, onclick: () => set(v), text: l })),
      $('button', { onclick: () => post('/api/reset'), text: 'Reset day' })),
    $('h2', { class: 'mt-4 font-semibold', text: 'Departures' }),
    $('table', {}, $('tbody', {}, S.trips.map(t => $('tr', {}, $('td', {}, $('b', { text: t.dep }), ' ' + t.op, $('div', { class: 'text-xs text-gray-600', text: EN[t.status] + (t.text ? ' · ' + t.text : '') })),
      $('td', {}, b(t, '/api/demo', { late: 0 }, 'bus leaves on time'), b(t, '/api/demo', { late: 9 }, 'bus leaves 9 min late'), b(t, '/api/demo', { late: 60 }, 'bus stays at the station'),
        b(t, '/api/demo', { late: 0, stall: 2 }, 'bus stands still on the road'), b(t, '/api/demo', { late: 0, offroute: true }, 'bus leaves the usual road'),
        b(t, '/api/demo', { late: 0, riderGps: true }, 'rider on board shares location'), b(t, '/api/driver', { action: 'off' }, 'operator says not running'),
        $('br'), 'Riders: ', b(t, '/api/crowd', { stop: 0, n: 3, a: 'yes' }, '3 riders get on'), b(t, '/api/crowd', { stop: 0, n: 2, a: 'no' }, '2 riders say no'),
        b(t, '/api/crowd', { stop: 1, n: 1, a: 'yes' }, '1 rider at Suharekë says yes'), b(t, '/api/crowd', { stop: 1, n: 1, a: 'no' }, '1 rider at Suharekë says no'),
        b(t, '/api/answer', { rider: 'demo-late', stop: 0, kind: 'late', minutes: 15 }, '1 rider: came 15 min late'), b(t, '/api/answer', { rider: 'demo-other', stop: 0, kind: 'other_bus', other_trip: null }, '1 rider: another bus came'),
        t.stale ? b(t, '/api/crowd', { stop: 0, n: 1, a: 'yes', time: 'later' }, 'rider says the time is wrong') : null, b(t, '/api/crowd', { kind: 'jam', n: 2 }, '2 riders report a jam ahead')))))),
    $('h2', { class: 'mt-4 font-semibold', text: 'Driver links' }), $('p', {}, S.operators.map(op => $('a', { class: 'mr-3 inline-block text-primary underline', target: '_blank', href: `driver.html?op=${encodeURIComponent(op)}&bus=${encodeURIComponent('Bus 1')}`, text: `Driver link: ${op}` }))),
    $('h2', { class: 'mt-4 font-semibold', text: 'Traffic data' }),
    $('p', {}, $('button', { onclick: () => post('/api/traffic', { section: 2, extra: 12 }), text: '+12 min Shtime → Lipjan' }), $('button', { onclick: () => post('/api/traffic', { section: 3, extra: 25 }), text: 'accident, +25 min Lipjan → Prishtinë' }),
      $('button', { onclick: () => Promise.all([0, 1, 2, 3].map(j => post('/api/traffic', { section: j, extra: 0 }))), text: 'clear' })),
    $('p', { class: 'mt-4 text-xs text-gray-600', text: 'Simulated here: the clock, the demo bus devices, the demo riders and the traffic data. The timetable, stops and operators are real.' }));
}
const TABS = { board: ['Staff', board], ride: ['Rider', ride], road: ['Road', road], driver: ['Bus device', drive], demo: ['Remote', remote] };
// what each view shows: its DOM is replaced only when this changes, so the page can poll every second without losing the reader's place
const SHOWS = { demo: () => [S.trips, S.now, S.clock.speed], board: () => [S.trips, S.inbox, S.autolog, S.feed, S.sections, S.measures, logAll, [...openRows]], driver: () => [dDev, dTrip, conf, drvOp, notThis, gps && [gps.n, gps.acc, gps.err, gps.at, !!gps.lock], S.trips, S.devices, S.now],
  ride: () => [openTrip, myWhere, geoMsg, asked, S.trips, S.me, S.nowMin, S.now, S.whereErr, mapOpen, rgps && [rgps.trip, rgps.err], [...noShare], whereOpen, allOpen, mapSel, confirmT, repOpen, roadWhere, roadAsk, roadMsg, S.reports, [...stripX], prevOpen, onlyBk, Object.values(asked).some(x => Date.now() - (x.real || 0) < 5000)],
  road: () => [roadWhere, roadAsk, roadMsg, geoMsg, S.trips, S.devices, S.sections, S.reports, S.now] };
const paint = (id, key, build) => { const el = document.getElementById(id); if (el.k === key) return false; el.k = key; el.replaceChildren(...build()); return true; };
function render() {
  if (!TABS[tab]) tab = pageTab();
  const fk = document.activeElement?.getAttribute?.('data-k');   // the control that had keyboard focus
  const staff = tab === 'board' || tab === 'road';
  document.body.className = (staff ? 'adm' : 'tc-site-page') + ((Q.get('bare') === '1' || narrow?.matches || tab === 'driver') && !staff ? ' tc-bare' : '');
  document.body.style.overflow = allOpen && tab === 'ride' ? 'hidden' : '';   // the full-screen map locks the page
  if (!S) return;
  const old = scr, y = old?.scrollTop;
  if (paint('main', JSON.stringify([tab, SHOWS[tab]()]), () => { scr = null; return [TABS[tab][1]()].flat(9).filter(Boolean); }) && scr && old?.k === scr.k) scr.scrollTop = y;
  syncMaps();
  if (fk && !document.activeElement?.getAttribute('data-k')) [...document.querySelectorAll('[data-k]')].find(e => e.getAttribute('data-k') === fk)?.focus();
}
const stateUrl = () => '/api/state?rider=' + encodeURIComponent(rider) + '&where=' + encodeURIComponent(wQuery(myWhere));
function poll() { return fetch(stateUrl()).then(r => r.json()).then(j => { S = j;
    if (rgps && !S.me?.sharing?.includes(rgps.trip)) { geo()?.clearWatch(rgps.id); rgps = null; }   // ended by the server at the last stop
    render(); })
  .catch(() => { const m = document.getElementById('main'); m.k = null; m.replaceChildren($('div', { class: 'tc-note bad m-4', text: 'The live server is not running. Start it with: python3 server.py (in the prototype folder), then reload.' })); }); }
try { const x = new XMLHttpRequest(); x.open('GET', stateUrl(), false); x.send(); S = JSON.parse(x.responseText); render(); } catch (e) {}   // first paint with data
document.addEventListener('visibilitychange', () => { if (gps && !document.hidden) navigator.wakeLock?.request('screen').catch(() => {}); });   // the lock is dropped whenever the page is hidden
document.addEventListener('keyup', e => { if (e.key === 'Escape' && (openTrip || whereOpen || allOpen)) { openTrip = null; mapOpen = false; whereOpen = false; allOpen = false; render(); } });   // Esc closes the details, as on the site
document.addEventListener('click', e => { if (whereOpen && !e.target.closest?.('[data-where]')) { whereOpen = false; render(); } });   // a click outside closes the "I am waiting at" menu
globalThis.addEventListener?.('hashchange', () => { tab = pageTab(); render(); });
narrow?.addEventListener?.('change', render);
poll(); setInterval(poll, 1000);
