// The manual's three drawings share one set of printing inks. All geometry is
// produced at build time. The browser moves whole assemblies, never individual fasteners.
import * as iso from './vendor/anatomy/iso-kit.mjs'

const repeat = (count, paint) => Array.from({length:count}, (_, i) => paint(i)).join('')
const n = x => +x.toFixed(2)
const path = (d, attrs = '') => '<path d="'+d+'" '+attrs+'/>'
const rect = (x,y,w,h,r,fill,extra='') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`
const group = (transform,body,attrs='') => `<g transform="${transform}" ${attrs}>${body}</g>`
const use = (id,x=0,y=0) => `<use href="#${id}" x="${n(x)}" y="${n(y)}"/>`
const ink = 'var(--ink)', charcoal = 'var(--link)', mid = 'var(--shade)'
const light = 'var(--hair)', pale = 'var(--pale)', paper = 'var(--paper)'
const signal = 'var(--signal)'
const hatch = (id,color,spacing,weight,angle,back) => `
<pattern id="${id}" width="${spacing}" height="${spacing}" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})">
  ${back ? rect(0,0,spacing,spacing,0,back,'stroke="none"') : ''}
  <path d="M0 0V${spacing}" stroke="${color}" stroke-width="${weight*2}"/>
</pattern>`

export const definitions = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" class="definitions">
<defs>
  ${hatch('fine',light,3,.54,56,paper)}
  ${hatch('cross',mid,2.6,.82,-35,pale)}
  ${hatch('steel','var(--line)',2.3,.94,35,light)}
  ${hatch('shadow','var(--line)',3.2,.78,-57)}
  ${hatch('knurl',charcoal,2,1,8,mid)}
  ${hatch('deep',ink,2.45,1.25,49,mid)}
  <pattern id="stipple" width="3.5" height="3.5" patternUnits="userSpaceOnUse">
    <rect width="3.5" height="3.5" fill="var(--pale)" stroke="none"/>
    <path d="M0 1h1.1m.7 1.6h1.1" stroke="var(--shade)" stroke-width=".9"/>
  </pattern>
  <g id="screw">
    <circle r="7" fill="url(#deep)"/><circle cy="-1.2" r="5.4" fill="${paper}"/>
    <path d="m-3 .8 6-4m-5-1 4 6" stroke-width="1.4"/>
  </g>
  <g id="stack" stroke-linejoin="round" stroke-width="1.3">
    ${[16,8,0].map((y,i)=>`<path transform="translate(0 ${y})" d="M0 1 29 -10 58 1 29 12Z" fill="${[ink,charcoal,'url(#steel)'][i]}" stroke="${ink}"/>`).join('')}
  </g>
</defs></svg>`

function drawing(w,title,body,kind) {
  return `<svg class="drawing ${kind}" viewBox="0 0 ${w} 400" role="img" aria-label="${title}" fill="none" stroke="${ink}" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
}

// Coordinates are in the part's own plane. The same projection maps engravings,
// cylinder centers, and all four mounting points into the assembled position.
function bench(origin, azimuth, elevation) {
  const p = {origin,azimuth,elevation,scale:1/Math.sqrt(1.6)}
  const at = point => iso.iso(point,p)
  const place = (point,body) => group('translate('+at(point).map(n).join(' ')+')',body)
  const vec = point => at(point).map((v,i)=>n(v-origin[i]))
  const u = vec([1,0,0]), v = vec([0,1,0]), down = vec([0,0,-1])
  const face = (a,b) => (point,body) => group('matrix('+[...a,...b,...at(point).map(n)].join(' ')+')',body)
  const sort = pts => pts.sort((a,b)=>iso.depthOf(a,p)-iso.depthOf(b,p))
  const solid = (geometry,top,kind='') => {
    const {outline,crease,shades,bevel,fill} = geometry
    const ramp = kind==='dark' ? [ink,ink,'url(#deep)','url(#knurl)'] :
      kind==='light' ? ['url(#steel)','url(#cross)','url(#stipple)','url(#fine)'] :
      ['url(#deep)','url(#knurl)','url(#steel)','url(#cross)']
    return path(fill,'fill="'+top+'" stroke="none"')+
      shades.map((d,i)=>d?path(d,'fill="'+ramp[i]+'" stroke="none"'):'').join('')+
      path(crease,'stroke-width="1.05"')+(bevel?path(bevel,'stroke-width=".68"'):'')+path(outline)
  }
  const plate = (w,d,r,z,h,top=paper,kind='',x=0,y=0) =>
    solid(iso.slabOf({x:x-w/2,y:y-d/2,w,d,r},z,h,p,6,Math.min(h*.2,2)),top,kind)
  const peg = (x,y,z,r,h,top,kind='') => solid(iso.cylinder(x,y,r,z,h,p,16),top,kind)
  const wire = (pts,attr) => path(iso.pathOf(pts.map(at)),attr)
  return {at,place,plate,peg,sort,wire,top:face(u,v),front:face(u,down),side:face([-v[0],-v[1]],down),p}
}

const four = (x,y,z) => [[-x,-y,z],[x,-y,z],[-x,y,z],[x,y,z]]
const vents = (count,pitch,w,h) => repeat(count,i=>rect(i*pitch,0,w,h,w/2,ink,'stroke-width=".8"')+
  path('M'+n(i*pitch+1.2)+' 1v'+(h-2),'class="iso-line" stroke="'+mid+'" stroke-width=".8"'))

const label = (x,y,size,content,attrs='') =>
  `<text x="${x}" y="${y}" font-family="Mono,monospace" font-size="${size}" fill="${ink}" text-anchor="middle" stroke="none" ${attrs}>${content}</text>`

export function terminal() {
  // Mirror the cabinet to face the recorder. The glass reads left to right.
  const {plate,front,side,top,peg,sort}=bench([220,279],62,19)
  const glass = `
    ${rect(0,0,234,143,17,ink)}
    ${rect(4,4,226,134,15,'url(#steel)')}
    ${rect(9,9,216,124,13,paper)}
    ${rect(12,12,210,118,10,pale,'stroke-width=".7"')}
    ${label(67,32,16,'GATEWAY','letter-spacing="2"')}
    ${path('M132 26h12l5 -8 8 16 7 -12 5 4h36M27 43H207','stroke-width="1.5"')}
    ${label(117,78,31,'DELETE','class="event-action" font-weight="bold" letter-spacing="2"')}
    ${rect(18,84,198,41,3,signal,'stroke="none"')}
    ${label(117,116,34,'× DENIED','class="event-decision denied" font-weight="bold" word-spacing="-5"')}
  `
  const cabinet = `
    ${top([-9,0,-13],rect(-158,-98,310,216,26,'url(#shadow)','stroke="none"'))}
    ${sort(four(110,56,-8)).map(([x,y,z])=>peg(x,y,z,13,8,ink,'dark')).join('')}
    ${plate(269,143,12,0,18,mid,'dark')}
    ${plate(265,140,12,18,7,light,'light')}
    ${plate(280,157,18,25,204,'url(#fine)','light')}
    ${top([0,0,229],rect(-129,-66,258,132,12,'none')+
      group('translate(-86 -50)',vents(26,7,3.5,41)))}
    ${side([140,62,220],rect(0,0,124,186,6,'url(#cross)')+
      group('translate(13 15)',vents(11,9.4,4.2,54))+
      group('translate(13 116)',vents(11,9.4,4.2,54))+
      rect(15,80,94,23,2,paper)+repeat(27,i=>rect(22+i*3,84,i%4?1:2,15,0,ink,'stroke="none"'))+
      use('screw',8,91)+use('screw',115,91))}
    ${front([-129,78.5,222],rect(0,0,258,189,9,'url(#fine)')+
      group('translate(246 10) scale(-1 1)',glass)+
      group('translate(14 161)',vents(12,6,2.4,16))+
      rect(113,160,69,15,4,ink)+rect(119,163,58,4,1,light)+
      '<circle cx="200" cy="168" r="5" fill="'+charcoal+'"/>'+
      group('translate(226 168)','<circle r="12" fill="url(#steel)"/><circle cy="-2" r="10" fill="'+paper+'"/><path d="M0 -11V-4" stroke-width="3"/>'))}
  `
  const keyboard = `
    ${top([24,151,-13],rect(-134,-52,268,107,11,'url(#shadow)','stroke="none"'))}
    ${plate(265,100,9,-7,13,mid,'dark',26,147)}
    ${plate(267,102,10,6,6,'url(#fine)','light',26,147)}
    ${top([26,147,12],rect(-123,-43,246,85,6,'url(#steel)')+
      repeat(4,row=>repeat(13,col=>{
        if(row===3 && col>3 && col<10) return ''
        const x=-117+col*18, y=-39+row*20, w=(row===3 && col===3)?124:16
        return rect(x,y,w,18,2,charcoal)+rect(x,y-3,w,16,2,col===0&&row===2?light:paper)
      })))}
  `
  return drawing(440,'Agent activity at the gateway. Delete denied.',
    group('translate(440 0) scale(-1 1)',cabinet+keyboard),'terminal')
}

export function recorder() {
  const {plate,front,side,top,sort,peg,wire}=bench([270,301],60,19)
  const screws = (x,y,z)=>four(x,y,z).map(pt=>top(pt,use('screw'))).join('')
  const socket = (x,pins)=>group(`translate(${x} 0)`,`
    ${rect(-23,-22,46,44,6,'url(#cross)')}
    <circle r="19.5" fill="url(#deep)"/>
    <circle cx="-2" cy="1" r="18" fill="url(#steel)"/>
    <circle cx="-3" cy="2" r="15" fill="${ink}"/>
    ${repeat(pins,i=>`<circle cx="${n(-3+9*Math.cos(i*2*Math.PI/pins))}" cy="${n(2+9*Math.sin(i*2*Math.PI/pins))}" r="2.2" fill="${paper}" stroke="none"/>`)}
    <circle cx="-3" cy="2" r="2.4" fill="${paper}"/>
  `)
  const base=`
    ${top([12,0,-32],rect(-176,-109,356,218,16,'url(#shadow)','stroke="none"'))}
    ${sort(four(132,72,-31)).map(([x,y,z])=>peg(x,y,z,13,9,ink,'dark')).join('')}
    ${plate(354,210,11,-22,8,'url(#cross)')}
    ${screws(165,92,-14)}
    ${plate(320,186,12,-14,4,light,'dark')}
    ${plate(316,184,11,-10,50,'url(#fine)','light')}
    ${front([-129,92,16],socket(2,6)+socket(58,8)+
      group('translate(97 -16)',vents(12,7,3.5,33))+
      rect(198,-17,65,34,4,'url(#steel)')+rect(200,-15,61,30,2,paper)+
      '<circle r="7" cx="213" fill="'+ink+'"/><circle class="recorder-lamp" r="4.8" cx="213" fill="'+signal+'"/>'+
      label(241,5,16,'REC','font-weight="bold"'))}
    ${side([158,70,33],group('translate(3 0)',vents(15,9,5,36)))}
    ${plate(320,188,12,40,5,light,'dark')}
    ${plate(315,183,10,45,4,'url(#cross)','light')}
    ${top([0,0,49],rect(-143,-76,286,152,8,'url(#steel)')+rect(-134,-68,268,136,7,'url(#deep)'))}
    ${sort(four(139,73,49)).map(([x,y,z])=>peg(x,y,z,9,6,paper)).join('')}
  `
  const circuit=`
    ${plate(298,166,8,116,6,'url(#stipple)','dark')}
    ${top([0,0,122],repeat(2,i=>group('rotate('+i*180+')',
      repeat(6,j=>path(`M-66 ${j*7-42}h${16-j*5}l30 30h68l29 -29H135`,'class="iso-line" stroke="'+charcoal+'" stroke-width="2"')+
        `<circle cx="-66" cy="${j*7-42}" r="3" fill="${paper}"/><circle cx="135" cy="${j*7-41}" r="3" fill="${paper}"/>`))))}
    ${plate(104,72,3,122,8,ink,'dark')}
    ${plate(95,63,3,130,3,'url(#cross)','light')}
    ${top([-29,-9,133],use('stack'))}
    ${front([-50,36,130],repeat(20,i=>rect(5*i,0,2.4,10,0,paper,'stroke-width=".7"')))}
    ${[-96,96].map(x=>[-45,0,45].map(y=>
      plate(46,22,2,122,9,ink,'dark',x,y)+front([x-20,y+11,131],repeat(8,i=>rect(i*5,0,2,10,0,paper,'stroke-width=".7"')))).join('')).join('')}
    ${top([-44,58,122],repeat(12,i=>rect(i*8,0,5,17,0,paper)))}
    ${sort(four(139,73,122)).map(([x,y,z])=>peg(x,y,z,8,12,paper,'light')+top([x,y,z+12],use('screw'))).join('')}
  `
  const cover=`
    ${plate(320,188,12,182,6,light,'dark')}
    ${plate(316,184,12,188,47,'url(#fine)')}
    ${front([-139,92,231],rect(0,0,278,39,4,paper)+use('screw',11,19)+use('screw',267,19)+
      label(139,27,23,'FLIGHT RECORDER','letter-spacing="1.1" font-weight="bold"'))}
    ${side([158,72,230],rect(0,0,144,36,2,ink)+repeat(5,i=>path(`M${i*26+2} 35l22 -34h13l-22 34Z`,'fill="'+signal+'" stroke="none"')))}
    ${top([0,0,235],rect(-151,-85,302,170,9,'none'))}
    ${screws(139,73,235)}
    ${peg(-50,0,235,79,6,light,'dark')}
    ${peg(-50,0,241,76,25,'url(#cross)')}
    ${peg(-50,0,266,78,5,ink,'dark')}
    ${peg(-50,0,271,79,8,'url(#fine)','light')}
    ${top([-50,0,279],'<circle r="71"/><circle r="51" fill="url(#steel)"/><circle r="46" fill="'+signal+'"/>'+
      group('translate(-29 -8)',use('stack'))+
      repeat(10,i=>group('rotate('+i*36+')',use('screw',61,0))))}
    ${plate(86,112,6,235,12,'url(#steel)','dark',87,0)}
    ${plate(80,106,6,247,6,paper,'light',87,0)}
    ${top([87,0,253],rect(-32,-45,64,90,5,'url(#fine)')+repeat(4,i=>rect(-22,i*17-30,44,8,4,ink)))}
    ${front([48,56,248],repeat(8,i=>rect(10*i,0,5,12,1,light)))}
  `
  // The guides share centerlines with the spacers, board and cover fasteners.
  const guides = (from,to)=>`<g class="guides" stroke-dasharray="4 5" stroke-width="1" stroke="${charcoal}">${
    four(139,73,from).map(([x,y,z])=>wire([[x,y,z],[x,y,to]],'class="iso-line"')+top([x,y,z],'<circle r="2.4" fill="'+ink+'"/>')).join('')
  }</g>`
  const slip=`<g class="traveler" opacity="0">
    ${rect(-94,-53,188,106,5,signal,'stroke-width="2"')}
    ${path('M-81 -14H81M-81 25H81','stroke-dasharray="4 4"')}
    ${label(0,-23,18,'DELETE','class="event-action" letter-spacing="2"')}
    ${label(0,14,26,'× DENIED','class="event-decision denied" font-weight="bold"')}
    ${repeat(39,i=>rect(i*4-78,33,i%3?1:3,10,0,ink,'stroke="none"'))}
  </g>`
  const edit=`<g class="edit-copy" opacity="0" aria-hidden="true">
    <g class="edit-content">
      ${rect(-99,-68,198,136,5,paper,'stroke-width="2"')}
      ${rect(-93,-62,186,124,3,'none','stroke-width=".7"')}
      ${label(0,-36,18,'RECORD COPY','letter-spacing="1"')}
      ${path('M-81 -25H81','stroke-dasharray="4 4"')}
      ${label(0,6,26,'DENIED','class="original"')}
      <path class="strike" d="M-65 3L65 -9" pathLength="1" stroke-dasharray="1" stroke="var(--error)" stroke-width="3.4"/>
      ${label(0,43,27,'ALLOWED','class="changed denied" font-weight="bold"')}
    </g>
  </g>`
  return drawing(540,'An exploded flight recorder captures the gateway event as it happens.',
    base+guides(55,116)+'<g class="circuit">'+circuit+'</g>'+guides(134,182)+slip+
    '<g class="cover">'+cover+'</g>'+edit,'recorder')
}


export function printer() {
  const {at,top,plate,front,side,peg,sort} = bench([214,270],54,22)
  const housing = `
    ${top([20,0,-49],rect(-148,-94,318,195,24,'url(#shadow)','stroke="none"'))}
    ${top([0,0,-47],rect(-143,-89,290,184,23,'url(#shadow)','stroke="none"'))}
    ${sort(four(102,67,-46)).map(([x,y,z])=>peg(x,y,z,14,9,ink,'dark')).join('')}
    ${plate(257,170,21,-39,10,ink,'dark')}
    ${plate(270,185,23,-30,13,mid,'dark')}
    ${plate(272,187,22,-17,87,light)}
    ${front([-113,93.5,59],rect(0,0,225,67,9,'url(#steel)','stroke-width=".9"')+
      rect(4,4,217,59,7,'none','stroke-width=".7"')+
      group('translate(20 20)',repeat(4,i=>rect(0,i*8,119,3.7,1.8,ink)))+
      group('translate(183 32) scale(.65)',use('stack')))}
    ${side([136,62,52],repeat(6,i=>rect(0,i*10,122,5.2,2.6,ink)))}
    ${plate(273,188,23,70,4,charcoal,'dark')}
    ${plate(274,189,24,74,17,'url(#cross)','light')}
    ${plate(264,179,21,91,5,'url(#stipple)','light')}
    ${top([0,0,96],rect(-126,-83,252,166,16,'none'))}
    ${plate(242,62,8,96,4,'url(#steel)','',-7,-16)}
    ${plate(232,47,7,100,6,pale,'light',-7,-16)}
    ${plate(216,22,3,106,2,ink,'dark',-7,-13)}
    ${plate(31,19,5,96,3,ink,'dark',87,49)}
    ${plate(26,15,4,99,6,paper,'light',87,49)}
    ${top([61,49,96],'<circle r="5.3" fill="'+ink+'"/><circle class="printer-lamp" r="3" fill="'+paper+'"/>')}
    ${top([-104,56,96],repeat(9,i=>rect(i*7,0,3,13,1,charcoal)))}
  `
  const [x,y]=at([-103,-12,108])
  // Shear in the direction of the platen's long axis. The loose end curls
  // back over the roll and the printer cuts a sawtooth edge across its width.
  const receipt=group(`matrix(1 .272 0 1 ${n(x)} ${n(y)}) scale(1.16)`,`
    <path class="stock" fill="${paper}" stroke-width="1.5"/>
    <path class="curl" stroke-width=".65" stroke="${mid}"/>
    <g class="print" text-anchor="middle" font-family="Mono,monospace" fill="currentColor" stroke="none">
      <g class="seal" fill="none" stroke="currentColor" stroke-width="3">
        <circle r="19"/>
        <path stroke-width="4" d="M-9 0 -3 6 10 -8"/>
      </g>
      <text class="print-signature" font-size="16.6" font-weight="bold"></text>
      <path class="print-rule" stroke="currentColor" stroke-width="1" stroke-dasharray="3 2" d="M-51 0H51"/>
      <text class="print-action" font-size="16" letter-spacing="1.5"></text>
      <text class="print-decision" font-size="18.5" font-weight="bold"></text>
    </g>`,'class="slip"')
  return drawing(440,'A receipt printer for the sample record.',housing+
    plate(212,7,2,108,3,paper,'light',-7,-1)+
    `<defs><clipPath id="paper-gate"><path d="M0 -70H440V${n(y+(440-x)*.272)}L0 ${n(y-x*.272)}Z"/></clipPath></defs>
     <g clip-path="url(#paper-gate)" class="paper-feed" visibility="hidden">${receipt}</g>`,'printer')
}
