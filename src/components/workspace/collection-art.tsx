type Collection = "notebook" | "library" | "lab";

const illustrations = {
  notebook: (
    <>
      <g transform="rotate(-8 130 98)">
        <rect x="62" y="23" width="143" height="157" rx="10" fill="currentColor" opacity=".16"/>
        <rect x="70" y="18" width="143" height="157" rx="10" className="ws-paper"/>
        <path d="M90 19v154M104 43h79M104 136h90M104 150h58" opacity=".32"/>
        <path d="M64 44h13m-13 26h13m-13 26h13m-13 26h13m-13 26h13" strokeWidth="3.4"/>
        <path d="M112 116h78l-47-55z" fill="currentColor" fillOpacity=".09"/>
        <circle cx="151" cy="101.75" r="41.55" strokeDasharray="3 5" opacity=".55"/>
        <path d="M143 61l-31 55h78" strokeWidth="3"/>
        <circle cx="143" cy="61" r="4" className="ws-point"/>
        <circle cx="112" cy="116" r="4" className="ws-point"/>
        <circle cx="190" cy="116" r="4" className="ws-point"/>
      </g>
      <g transform="rotate(31 225 112)">
        <path d="M218 58q0-5 5-5h4q5 0 5 5v97l-7 18-7-18z" className="ws-paper"/>
        <path d="M218 68h14v87h-14z" fill="currentColor" fillOpacity=".65"/>
        <path d="M225 68v87m-2 13h4"/>
      </g>
    </>
  ),
  library: (
    <>
      <rect x="72" y="27" width="155" height="129" rx="10" className="ws-paper" transform="rotate(12 149 87)" opacity=".52"/>
      <g transform="rotate(-7 132 105)">
        <rect x="45" y="41" width="167" height="129" rx="10" className="ws-paper"/>
        <path d="M66 62h58M66 149h116" opacity=".35"/>
        <path d="M67 129h76V75Z" fill="currentColor" fillOpacity=".09"/>
        <path d="M133 129v-10h10M90 129a23 23 0 0 0-4-13M114 96l-6-8m-7 17-6-8"/>
        <path d="M159 94h31m-31 12h31m-31 12h17" opacity=".45"/>
        <path d="M169 41h24v42l-12-9-12 9z" fill="currentColor"/>
        <circle cx="143" cy="75" r="4" className="ws-point"/>
      </g>
    </>
  ),
  lab: (
    <>
      <path d="M60 25v150m30-150v150m30-150v150m30-150v150m30-150v150m30-150v150m30-150v150M35 40h230M35 70h230M35 100h230M35 130h230M35 160h230" strokeWidth="1" opacity=".2"/>
      <path d="M30 100h240l-6-5m6 5-6 5M150 180V20l-5 6m5-6 5 6" opacity=".7"/>
      <path d="M60 25Q150 295 240 25" strokeWidth="3.2"/>
      <path d="M42 154 258 46" strokeDasharray="5 5"/>
      <circle cx="150" cy="160" r="5" className="ws-point"/>
      <circle cx="90" cy="100" r="4" className="ws-paper"/>
      <circle cx="210" cy="100" r="4" className="ws-paper"/>
    </>
  ),
};

export function CollectionArt({ kind }: { kind: Collection }) {
  return (
    <svg className="ws-illustration" viewBox="0 0 300 200" aria-hidden="true"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      {illustrations[kind]}
    </svg>
  );
}
