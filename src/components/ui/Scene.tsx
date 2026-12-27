import type { Mood } from '@/lib/trips'

/**
 * A small drawn landscape. Pure SVG, so a page full of trips needs no image
 * downloads. Shapes run from x=-400 to 800: cards show the middle, `wide`
 * shows the whole panorama.
 */
const SKY: Record<Mood, string> = {
  mountains: 'linear-gradient(#86b3ff, #ffe1ec 78%)',
  beach: 'linear-gradient(#ff8fb1, #ffd08a 62%)',
  heritage: 'linear-gradient(#ffcf70, #ff9f86 80%)',
  backwaters: 'linear-gradient(#a5e3dc, #fff0c4 70%)',
  city: 'linear-gradient(#41319b, #ff8db4 82%)',
  forest: 'linear-gradient(#c9efcf, #fff3c9 75%)',
  road: 'linear-gradient(#a8ccff, #ffdcea 80%)',
}

const Palm = ({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
    <path d="M-3 0C0-34 3-66 12-96l6 2C10-64 7-32 6 0z" />
    <path d="M14-95c-14-14-33-13-45 1 17-5 31-5 45-1zM14-95c-11-3-30 9-34 27 12-14 23-22 34-27zM14-95c10-17 30-19 44-7-17-2-31 1-44 7zM14-95c15-4 34 7 38 25-12-13-24-20-38-25zM14-95c-3-14 6-27 20-29-6 10-12 19-20 29z" />
  </g>
)

const Pine = ({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} fill={fill} d="M0-70l16 28h-8l14 24h-9L28 4h-56l15-22h-9l14-24h-8z" />
)

const Bird = ({ x, y, stroke }: { x: number; y: number; stroke: string }) => (
  <path d={`M${x} ${y}q6-7 11 0q6-7 11 0`} fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
)

const SHAPES: Record<Mood, React.ReactNode> = {
  mountains: (
    <>
      <circle cx="290" cy="96" r="26" fill="#fff6da" />
      <path fill="#a9afe9" d="M-400 210l90-70 70 44 96-86 88 78 70-50 96 66 84-90 90 82 80-56 96 74 90-60 80 58v140H-400z" />
      <path fill="#5f62b8" d="M-400 250l110-84 80 60 120-104 86 74 54-40 100-92 120 116 70-48 100 80 120-94 140 110v92H-400z" />
      <path fill="#fff" d="M150 64l38 37-16-3-10 12-14-13-14 14-10-10-14 5zM-90 122l27 23-13-1-12 11-10-10-14 6zM560 118l28 22-14-1-12 11-11-9-15 6z" />
      <path fill="#3b3787" d="M-400 268q180-46 380-14t400-10 420 6v100H-400z" />
      {[-360, -300, -210, -120, -60, 18, 62, 330, 372, 440, 540, 610, 720].map((x, i) => (
        <Pine key={x} x={x} y={278 + (i % 3) * 7} s={0.62 + (i % 3) * 0.16} fill="#221d56" />
      ))}
      <path fill="#221d56" d="M-400 284q300-20 600 0t600-4v70H-400z" />
    </>
  ),
  beach: (
    <>
      <circle cx="230" cy="168" r="40" fill="#fff2c9" />
      <path fill="#d9689a" d="M-400 178q90-34 190-6h-190zM520 178q120-42 280-8v10H520z" />
      <path fill="#3a78d8" d="M-400 176H800v90H-400z" />
      <path fill="#ffe3ae" d="M196 184h68v4h-68zM206 196h48v4h-48zM214 208h32v4h-32z" />
      <path fill="#6ba2ee" d="M-280 200h90v3h-90zM-60 214h70v3h-70zM330 196h80v3h-80zM520 212h110v3H520zM80 226h60v3H80z" />
      <path fill="#fff" d="M-400 246q80-14 160 0t160 0 160 0 160 0 160 0 160 0 160 0 80 0v20H-400z" />
      <path fill="#ffd694" d="M-400 254q80-14 160 0t160 0 160 0 160 0 160 0 160 0 160 0 80 0v100H-400z" />
      <Palm x={52} y={282} s={1.5} fill="#43215c" /><Palm x={90} y={290} s={1.05} fill="#5e2c73" />
      <Palm x={-250} y={286} s={1.3} fill="#43215c" /><Palm x={560} y={286} s={1.5} fill="#43215c" /><Palm x={606} y={292} s={1.05} fill="#5e2c73" />
      <Bird x={296} y={104} stroke="#8e3a72" /><Bird x={322} y={92} stroke="#8e3a72" />
    </>
  ),
  heritage: (
    <>
      <circle cx="104" cy="104" r="30" fill="#fff0bf" />
      <path fill="#f3a06a" d="M-400 214q160-50 330-10t330-14 540 10v150H-400z" />
      <g fill="#b93a64">
        <path d="M130 236v-64h170v64z" />
        <path d="M118 236v-86h30v86zM282 236v-86h30v86z" />
        <path d="M114 150h38l-6-10h-26zM278 150h38l-6-10h-26z" />
        <path d="M120 140q0-20 13-26 13 6 13 26zM284 140q0-20 13-26 13 6 13 26z" />
        <path d="M176 172v-22h78v22z" />
        <path d="M184 150q0-36 31-46 31 10 31 46z" />
        <path d="M213 106h4V86h-4zM131 116h4v-14h-4zM295 116h4v-14h-4z" />
      </g>
      <path fill="#ffcf83" d="M198 236v-30q0-16 17-22 17 6 17 22v30zM158 236v-20q0-9 9-13 9 4 9 13v20zM254 236v-20q0-9 9-13 9 4 9 13v20zM127 178q0-7 6-10 6 3 6 10v12h-12zM291 178q0-7 6-10 6 3 6 10v12h-12z" />
      <path fill="#d9604f" d="M-400 244q200-40 420-8t400-8 380 4v120H-400z" />
      <path fill="#8c2752" d="M-400 276q180-34 420-2t380-10 400 8v80H-400z" />
      <path fill="#b93a64" d="M-260 236v-50h22v-14h20v14h40v-14h20v14h22v50zM560 236v-60h18v-16h20v16h60v-16h20v16h18v60z" />
      <Bird x={320} y={86} stroke="#8c2752" /><Bird x={344} y={74} stroke="#8c2752" />
    </>
  ),
  backwaters: (
    <>
      <circle cx="280" cy="112" r="28" fill="#fffbe0" />
      <path fill="#5fb59b" d="M-400 190q140-40 300-12t320-6 580 2v40H-400z" />
      {[-350, -240, -130, -30, 24, 66, 330, 372, 460, 560, 680].map((x, i) => (
        <Palm key={x} x={x} y={200} s={0.62 + (i % 3) * 0.2} fill={i % 2 ? '#1c7566' : '#125a54'} />
      ))}
      <path fill="#6cc9ba" d="M-400 196H800v160H-400z" />
      <path fill="#9ae0d2" d="M-300 220h120v3h-120zM-60 214h80v3h-80zM60 268h110v3H60zM300 224h90v3h-90zM470 258h120v3H470zM260 280h70v3h-70z" />
      <g>
        <path fill="#4c234f" d="M118 232h170q-6 22-30 22H150q-24 0-32-22z" />
        <path fill="#c98238" d="M140 232q2-40 34-42h62q30 2 34 42z" />
        <path fill="#4c234f" d="M160 232v-18q0-8 8-8t8 8v18zM186 232v-18q0-8 8-8t8 8v18zM212 232v-18q0-8 8-8t8 8v18zM238 232v-18q0-8 8-8t8 8v18z" />
        <path fill="#48a899" d="M136 262h136v4H136zM160 272h90v3h-90z" />
      </g>
      <path fill="#0e4a48" d="M-400 300q200-24 420-4t400-6 380 4v60H-400z" />
    </>
  ),
  city: (
    <>
      <circle cx="296" cy="84" r="22" fill="#ffe9b8" />
      <path fill="#8a55b0" d="M-400 300V180h50v-30h44v50h40v-80h40v60h50v-40h50v70h40v-90h46v50h44v-34h40v64h36v-90h50v50h44v-70h36v80h50v-50h40v60h40v-84h48v64h40v-40h50v50h40v-70h50v90h40v-50h52v130z" />
      <path fill="#33246f" d="M-400 320V230h60v-40h50v50h40v-80h54v60h46v-34h56v50h34v-96h56v70h40v-46h30l10-24 10 24h26v60h40v-84h52v60h44v-38h54v70h40v-90h56v60h44v-34h58v60h50v-70h50v133z" />
      <path fill="#ffc759" d="M-230 178h8v10h-8zM-212 178h8v10h-8zM-230 200h8v10h-8zM16 168h8v10h-8zM34 168h8v10h-8zM16 190h8v10h-8zM52 190h8v10h-8zM120 200h8v10h-8zM140 200h8v10h-8zM120 222h8v10h-8zM222 172h8v10h-8zM240 172h8v10h-8zM222 196h8v10h-8zM318 206h8v10h-8zM336 226h8v10h-8zM414 170h8v10h-8zM434 194h8v10h-8zM556 210h8v10h-8zM700 200h8v10h-8z" />
      <path fill="#1f1650" d="M-400 282q300-22 600-4t600-2v80H-400z" />
      <path fill="none" stroke="#ffc759" strokeWidth="3" strokeDasharray="14 12" d="M-400 304q300-20 600-2t600-2" />
    </>
  ),
  forest: (
    <>
      <circle cx="112" cy="100" r="28" fill="#fffce6" />
      <path fill="#a6d9a4" d="M-400 200q120-60 260-20t240-20 260 10 440-10v190H-400z" />
      <path fill="#5fb277" d="M-400 232q160-60 330-14t320-20 550 14v140H-400z" />
      <path fill="#fff" fillOpacity=".75" d="M206 176h12q-4 40 6 84h-26q10-44 8-84z" />
      <path fill="#2f8a5c" d="M-400 262q200-44 420-8t400-10 380 6v100H-400z" />
      {[-370, -310, -260, -170, -110, -40, 20, 58, 92, 316, 352, 392, 470, 530, 600, 690, 750].map((x, i) => (
        <Pine key={x} x={x} y={280 + (i % 3) * 8} s={0.8 + (i % 4) * 0.2} fill={i % 2 ? '#14573f' : '#0e4333'} />
      ))}
      <path fill="#0e4333" d="M-400 288q300-18 600-2t600-2v70H-400z" />
      <Bird x={250} y={86} stroke="#14573f" /><Bird x={276} y={74} stroke="#14573f" />
    </>
  ),
  road: (
    <>
      <circle cx="286" cy="104" r="30" fill="#fff6d8" />
      <path fill="#c4a8e6" d="M-400 206q130-60 280-16t280-20 260 14 380-6v180H-400z" />
      <path fill="#9a6fcd" d="M-400 240q180-54 360-12t360-18 480 10v140H-400z" />
      <path fill="#5c3a9a" d="M-400 268q220-36 440-10t400-8 360 4v100H-400z" />
      <path fill="#33225f" d="M170 300q120-14 60-34t-20-32h5q0 14 52 32t-6 34zM60 340q30-30 110-40h91q-60 12-60 40z" />
      <path fill="none" stroke="#ffbe3d" strokeWidth="2.5" strokeDasharray="8 7" d="M130 338q30-24 86-38 66-16 12-36" />
      <Bird x={92} y={96} stroke="#5c3a9a" /><Bird x={118} y={84} stroke="#5c3a9a" />
    </>
  ),
}

export function Scene({ mood, wide = false, className = '' }: { mood: Mood; wide?: boolean; className?: string }) {
  return (
    <div aria-hidden className={`overflow-hidden ${className}`} style={{ background: SKY[mood] }}>
      <svg
        viewBox={wide ? '-400 60 1200 250' : '0 40 400 270'}
        preserveAspectRatio={wide ? 'xMidYMax slice' : 'xMidYMid slice'}
        className="block h-full w-full"
      >
        {SHAPES[mood]}
      </svg>
    </div>
  )
}
