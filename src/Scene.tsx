export default function Scene(){
 return <svg className="scene" viewBox="0 0 640 300" aria-hidden="true">
 <defs>
 <linearGradient id="veil"><stop stopColor="white" stopOpacity="0"/><stop offset=".35" stopColor="white"/></linearGradient>
 <mask id="fade"><rect width="640" height="300" fill="url(#veil)"/></mask>
 <linearGradient id="ivory"><stop stopColor="#fffef0"/><stop offset=".55" stopColor="#fff9dc"/><stop offset="1" stopColor="#d7cc9b"/></linearGradient>
 <linearGradient id="stone"><stop stopColor="#37705b"/><stop offset=".6" stopColor="#184e3d"/><stop offset="1" stopColor="#0d3d34"/></linearGradient>
 <path id="pine" d="M0 0L-10 29 -5 27 -17 50 -10 48 -22 73 -4 70 -4 86 4 86 4 70 22 73 10 48 17 50 5 27 10 29Z"/>
 </defs>
 <g mask="url(#fade)">
 <circle cx="414" cy="122" r="95" fill="#ffdb88"/>
 <g fill="#fffdf0" opacity=".8"><path d="M98 90h185q-10-12-43-10-27-34-54 0-48-2-88 10M467 68h146q-14-10-42-9-24-24-40 1-30-3-64 8"/></g>
 <path d="M0 166L125 113 165 136 238 73 340 162 459 137 565 79 640 110V300H0" fill="#b5d1bd"/>
 <path d="M178 125L238 73 284 113 249 98 246 110 226 97Z" fill="#f3f5dc"/>
 <path d="M0 212L94 156 179 190 308 114 410 197 535 131 610 85 640 96V300H0" fill="#85b39a"/>
 <path d="M0 217Q138 138 314 220Q451 240 640 122V300H0" fill="#57947b"/>
 {Array.from({length:42},(_,i)=><use key={i} href="#pine" fill="#407e68" transform={'translate('+i*16+' '+(190+Math.sin(i*.32)*15-i*i*.04)+') scale('+(0.4+i%5*.1)+')'}/>)}
 <path d="M0 232Q201 195 373 232T640 164V300H0" fill="#29634f"/>
 {[ [127,170,.95],[78,143,1.3],[176,196,.8],[590,113,1.8],[631,63,2.4],[552,168,1.1],[206,188,1.1] ].map(([x,y,s])=><use key={x} href="#pine" transform={'translate('+x+' '+y+') scale('+s+')'} fill="#194e40"/>)}
 <g fill="none" stroke="#28594a" strokeWidth="2.6" strokeLinecap="round"><path d="M267 47q10 0 14 7 3-9 12-10M304 29q6 0 10 5 2-6 10-7M507 90q6 0 10 5 2-6 10-7"/></g>
 <g transform="matrix(1 .15 -1 .26 387 191)">{Array.from({length:64},(_,i)=><rect key={i} x={i%8*56-224} y={Math.floor(i/8)*56} width="57" height="57" fill={(i+Math.floor(i/8))%2?'#69977c':'#d6dbb9'}/>)}</g>
 <ellipse cx="437" cy="251" rx="145" ry="14" fill="#143f32" opacity=".32"/>
 <g transform="translate(455 112) scale(.87)" fill="url(#stone)" stroke="#123f34" strokeWidth="3" strokeLinejoin="round">
 <path d="M0 0h22v15h15V0h24v15h15V0h22v32l-16 13q-4 44 12 70l10 13v13H-6v-13l10-13q16-26 12-70L0 32Z"/>
 <path d="M12 40H86v10H12zM3 109h92v11H3zM-5 129h108v12H-5z"/></g>
 <g transform="translate(265 30)" stroke="#123f34" strokeWidth="4" fill="url(#ivory)" strokeLinejoin="round">
 <path d="M41 181Q40 144 87 111Q104 99 100 76L72 94 43 105 27 126 4 113 7 94 48 39 44 13 68 24 83 3 93 23Q162 27 176 126L181 181Z"/>
 <path d="M94 24Q139 49 141 104Q145 148 113 180H181L178 152 188 149 175 122 184 118 168 91 175 86 154 62 159 56Q131 27 94 24Z" fill="#255947"/>
 <path d="M42 181Q43 149 88 114Q110 98 100 76Q123 102 98 128L67 181" fill="#e1d6ac" stroke="none"/>
 <path d="M49 53l17-4-10 10Z" fill="#153d33"/><circle cx="19" cy="102" r="2"/><path d="M24 113l10-6" fill="none"/>
 <rect x="30" y="176" width="157" height="15" rx="7"/><path d="M38 191H178L193 210H23Z"/><rect x="15" y="207" width="186" height="16" rx="6"/>
 </g></g></svg>
}
