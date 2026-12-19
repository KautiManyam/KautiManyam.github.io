// Parallel isometric plates and routed traces form the hero's original line illustration.
export function Processor() {
  const ridges = Array.from({length: 12}, (_, index) => index * 10);
  return <svg className="processor" viewBox="0 0 410 300" aria-hidden="true" fill="none">
    <defs>
      <pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#6a8d9b" opacity=".35"/></pattern>
      <linearGradient id="plate" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#1a3241"/><stop offset="1" stopColor="#101a25"/></linearGradient>
    </defs>
    <rect x="18" y="12" width="374" height="276" fill="url(#dots)"/>
    <g stroke="#314452"><path d="M18 28V13h15m344 0h15v15M18 273v15h15m344 0h15v-15"/><path d="m41 211 63 36 33-19m131 19 37 21 65-37M48 174l27 16m218-123 35-19 29 16" strokeDasharray="3 4"/></g>
    <g strokeLinejoin="round">
      {[201,179,151,115].map((y, layer) => <g transform={`translate(205 ${y})`} key={y}>
        <path d="M-110 0 0 61 110 0v8L0 69-110 8Z" fill="#111f2a" stroke="#446478"/>
        <path d="m-110 0 110-61L110 0 0 61Z" fill="url(#plate)" stroke={layer === 3 ? "#72d9f5" : "#587589"}/>
        {layer === 3 ? <><path d="m-87 0 87-48L87 0 0 48Z" stroke="#38596c"/><g transform="matrix(.98 .54 -.98 .54 0 -28)" stroke="#74dafa" strokeWidth="1.6">
          <rect x="0" y="0" width="50" height="50" rx="4" fill="#163344"/><rect x="6" y="6" width="38" height="38" stroke="#3985a2"/>
          <path d="M14 35V15m0 12 12-12m-10 10 11 10m5 0V15l6 9 5-9v20"/>
          {Array.from({length:7}, (_,i)=> <path key={i} d={`M${5+i*6} -2v-5m0 59v6M-2 ${5+i*6}h-5m59 0h6`}/>)}
        </g></> : <path d="m-79 0 79 43 79-43M-69-9 0 29 69-9" stroke="#365b6d"/>}
        {ridges.map((n)=> <path key={n} d={`M${-109+n} ${2+n*.55}v3m${218-2*n} -3v3`} stroke="#3b5b6c"/>)}
      </g>)}
    </g>
    <g stroke="#4a9bb6"><path d="m251 89 39-23h58M125 162l-43-24H53M273 214l30 17h39"/><circle cx="351" cy="66" r="2.5"/><circle cx="50" cy="138" r="2.5"/><circle cx="345" cy="231" r="2.5"/></g>
  </svg>;
}
