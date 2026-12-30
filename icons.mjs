const paths={
wave:'M2 10v4m4-8v12m4-16v20m4-15v10m4-12v14m4-10v6',
mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-3 0h6',
book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 4 2.8q-1 .5-1 2.2m0 3h.01',
info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6m0-10h.01',
shield:'M12 2q4 3 9 3v6q0 7-9 11-9-4-9-11V5q5 0 9-3ZM8.5 12l2.5 2.5 5-5',
upload:'M12 16V3M7 8l5-5 5 5M4 14v5q0 2 2 2h12q2 0 2-2v-5',
sliders:'M3 7h4m6 0h8M3 17h9m6 0h3M13 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM18 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
down:'M6 9l6 6 6-6',
sun:'M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',
paw:'M5 18q0-2 4-6a4 4 0 0 1 6 0q4 4 4 6 0 4-5 3l-2-.5-2 .5q-5 1-5-3ZM5 9a1.75 2.25 0 1 1-3.5 0 1.75 2.25 0 1 1 3.5 0ZM22.5 9a1.75 2.25 0 1 1-3.5 0 1.75 2.25 0 1 1 3.5 0ZM11 5a2 2.65 0 1 1-4 0 2 2.65 0 1 1 4 0ZM17 5a2 2.65 0 1 1-4 0 2 2.65 0 1 1 4 0Z',
close:'M6 6l12 12M6 18 18 6',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
play:'M7 5q0-2 2-1l11 7q1.5 1 0 2L9 20q-2 1-2-1Z',pause:'M7 5v14m10-14v14',stop:'M6 5h12q1 0 1 1v12q0 1-1 1H6q-1 0-1-1V6q0-1 1-1Z',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',retry:'M3 11a9 9 0 1 1 2 7M3 5v6h6'
}
export function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['stop','play'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='pause'?4:1.85)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
