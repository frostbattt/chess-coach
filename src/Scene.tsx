export default function Scene(){
 return <svg className="daily-scene" viewBox="0 0 1100 260" preserveAspectRatio="none" aria-hidden="true">
  <defs>
   <linearGradient id="ridge" x2="0" y2="1">
    <stop stopColor="white" stopOpacity=".16"/><stop offset="1" stopColor="white" stopOpacity="0"/>
   </linearGradient>
   <path id="fir" d="M0 0L-9 24 -5 22 -15 41 -9 38 -21 61 -3 57 -3 70 3 70 3 57 21 61 10 39 15 42 5 22 10 25Z"/>
   <path id="glint" d="M0-6Q0 0 5 0Q0 0 0 6Q0 0-5 0Q0 0 0-6" fill="#ffdf9a"/>
  </defs>
  <path fill="url(#ridge)" d="M0 108L47 76 101 114 218 51 325 145 417 132 510 198 642 143 817 187 984 88 1027 120 1100 67V260H0Z"/>
  <path fill="#091824" opacity=".19" d="M0 113Q120 97 288 182T606 230Q736 158 900 180T1100 128V260H0Z"/>
  <g fill="#071b22" opacity=".44">
   {Array.from({length:17},(_,i)=><use key={i} href="#fir" transform={'translate('+(i<10?i*29:1100-(i-10)*24)+' '+(i<10?105+(i*37)%57+i*9:132+i%4*24)+') scale('+(i<10?1.95-i*.13:1.75-(i-10)*.14)+')'}/>)}
  </g>
  <path fill="#071720" opacity=".4" d="M0 217Q145 197 327 238T688 250Q922 214 1100 222V260H0Z"/>
  {[[31,45],[216,30],[242,93],[62,84],[722,40],[1041,41],[1080,99],[678,223]].map(([x,y])=><use key={x} x={x} y={y} href="#glint"/>)}
 </svg>
}
