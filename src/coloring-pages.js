// Line-art colouring pages. Every element with data-r is a tap-to-fill region.
// class "k" = solid black detail, class "s" = outline-only stroke detail.

export const PAGES = [
  {
    id: 'cat', cat: 'catAnimals', name: { en: 'Cat', ms: 'Kucing' },
    svg: `
<rect data-r="bg" x="0" y="0" width="400" height="400"/>
<path data-r="grass" d="M0 320 Q100 295 200 315 T400 310 L400 400 L0 400Z"/>
<path data-r="tail" d="M285 300 Q370 290 350 200 Q345 178 328 188 Q338 262 278 270Z"/>
<ellipse data-r="body" cx="210" cy="290" rx="88" ry="66"/>
<ellipse data-r="belly" cx="210" cy="305" rx="45" ry="38"/>
<ellipse data-r="pawL" cx="170" cy="350" rx="26" ry="15"/>
<ellipse data-r="pawR" cx="250" cy="350" rx="26" ry="15"/>
<path data-r="earL" d="M132 140 L148 58 L198 108Z"/>
<path data-r="earR" d="M288 140 L272 58 L222 108Z"/>
<path data-r="earInL" d="M148 120 L154 82 L180 108Z"/>
<path data-r="earInR" d="M272 120 L266 82 L240 108Z"/>
<circle data-r="head" cx="210" cy="165" r="82"/>
<ellipse data-r="eyeL" cx="180" cy="152" rx="15" ry="19"/>
<ellipse data-r="eyeR" cx="240" cy="152" rx="15" ry="19"/>
<circle class="k" cx="182" cy="155" r="7"/><circle class="k" cx="242" cy="155" r="7"/>
<path data-r="nose" d="M200 182 L220 182 L210 194Z"/>
<path class="s" d="M210 194 Q200 210 188 204 M210 194 Q220 210 232 204"/>
<path class="s" d="M150 186 L105 178 M150 196 L104 200 M270 186 L315 178 M270 196 L316 200"/>
<circle data-r="ball" cx="70" cy="335" r="34"/>
<path class="s" d="M40 322 Q70 345 100 322 M48 355 Q70 330 94 357"/>`,
  },
  {
    id: 'fish', cat: 'catAnimals', name: { en: 'Fish', ms: 'Ikan' },
    svg: `
<rect data-r="bg" x="0" y="0" width="400" height="400"/>
<path data-r="sand" d="M0 345 Q120 325 220 345 T400 340 L400 400 L0 400Z"/>
<path data-r="weed1" d="M45 350 Q25 300 50 260 Q70 220 50 180 Q80 220 70 265 Q60 305 70 350Z"/>
<path data-r="weed2" d="M345 350 Q330 310 350 280 Q370 250 355 215 Q385 250 375 285 Q365 315 370 350Z"/>
<path data-r="tail" d="M268 200 L345 140 Q330 200 345 262Z"/>
<path data-r="body" d="M70 200 Q130 110 230 130 Q275 145 285 200 Q275 255 230 270 Q130 290 70 200Z"/>
<path data-r="finTop" d="M150 125 Q180 70 235 95 Q230 120 225 133 Q190 122 150 125Z"/>
<path data-r="finBottom" d="M160 275 Q185 315 220 300 L215 268Z"/>
<path data-r="stripe1" d="M165 122 Q150 200 168 280 L190 278 Q172 200 188 125Z"/>
<path data-r="stripe2" d="M222 130 Q210 200 222 270 L240 264 Q230 200 242 136Z"/>
<circle data-r="eye" cx="115" cy="185" r="18"/>
<circle class="k" cx="111" cy="186" r="8"/>
<path class="s" d="M80 220 Q95 232 110 222"/>
<circle data-r="bub1" cx="60" cy="120" r="14"/>
<circle data-r="bub2" cx="40" cy="80" r="10"/>
<circle data-r="bub3" cx="70" cy="45" r="7"/>
<path data-r="shell" d="M260 345 Q280 310 300 345Z"/>`,
  },
  {
    id: 'butterfly', cat: 'catAnimals', name: { en: 'Butterfly', ms: 'Rama-rama' },
    svg: `
<rect data-r="bg" x="0" y="0" width="400" height="400"/>
<path data-r="wingTL" d="M195 190 Q120 60 60 90 Q20 120 60 180 Q100 215 195 200Z"/>
<path data-r="wingTR" d="M205 190 Q280 60 340 90 Q380 120 340 180 Q300 215 205 200Z"/>
<path data-r="wingBL" d="M195 210 Q110 220 85 280 Q85 330 140 320 Q185 300 195 225Z"/>
<path data-r="wingBR" d="M205 210 Q290 220 315 280 Q315 330 260 320 Q215 300 205 225Z"/>
<circle data-r="spot1" cx="110" cy="135" r="22"/>
<circle data-r="spot2" cx="290" cy="135" r="22"/>
<circle data-r="spot3" cx="135" cy="275" r="16"/>
<circle data-r="spot4" cx="265" cy="275" r="16"/>
<ellipse data-r="body" cx="200" cy="215" rx="13" ry="72"/>
<circle data-r="head" cx="200" cy="135" r="20"/>
<path class="s" d="M193 118 Q175 80 160 70 M207 118 Q225 80 240 70"/>
<circle class="k" cx="160" cy="70" r="6"/><circle class="k" cx="240" cy="70" r="6"/>
<circle class="k" cx="193" cy="132" r="3.5"/><circle class="k" cx="207" cy="132" r="3.5"/>
<path class="s" d="M200 360 L200 400"/>
<circle data-r="petal1" cx="200" cy="322" r="15"/><circle data-r="petal2" cx="222" cy="338" r="15"/>
<circle data-r="petal3" cx="214" cy="364" r="15"/><circle data-r="petal4" cx="186" cy="364" r="15"/>
<circle data-r="petal5" cx="178" cy="338" r="15"/>
<circle data-r="flowerMid" cx="200" cy="345" r="11"/>`,
  },
  {
    id: 'car', cat: 'catVehicles', name: { en: 'Car', ms: 'Kereta' },
    svg: `
<rect data-r="bg" x="0" y="0" width="400" height="400"/>
<circle data-r="sun" cx="330" cy="70" r="36"/>
<path data-r="road" d="M0 300 L400 300 L400 400 L0 400Z"/>
<path class="s" d="M30 350 L80 350 M140 350 L190 350 M250 350 L300 350 M350 350 L390 350"/>
<path data-r="body" d="M40 270 Q38 215 80 210 L110 208 L150 150 Q160 140 175 140 L265 140 Q280 140 292 152 L330 205 Q365 210 365 245 L365 270 Q365 280 355 280 L50 280 Q40 280 40 270Z"/>
<path data-r="win1" d="M125 205 L158 160 Q162 155 170 155 L212 155 L212 205Z"/>
<path data-r="win2" d="M226 155 L262 155 Q272 155 278 162 L310 205 L226 205Z"/>
<path class="s" d="M219 150 L219 278"/>
<rect data-r="handle" x="232" y="220" width="24" height="8" rx="4"/>
<circle data-r="light" cx="350" cy="236" r="10"/>
<rect data-r="bumper" x="34" y="258" width="26" height="14" rx="6"/>
<circle data-r="wheelL" cx="110" cy="282" r="36"/>
<circle data-r="wheelR" cx="295" cy="282" r="36"/>
<circle data-r="hubL" cx="110" cy="282" r="14"/>
<circle data-r="hubR" cx="295" cy="282" r="14"/>
<path data-r="cloud" d="M60 90 Q60 60 90 62 Q105 40 130 55 Q160 50 160 80 Q175 95 150 105 L75 105 Q50 100 60 90Z"/>`,
  },
  {
    id: 'rocket', cat: 'catVehicles', name: { en: 'Rocket', ms: 'Roket' },
    svg: `
<rect data-r="bg" x="0" y="0" width="400" height="400"/>
<circle data-r="planet" cx="320" cy="300" r="48"/>
<path data-r="ring" d="M255 315 Q320 275 385 285 Q392 292 385 296 Q320 300 260 325 Q250 322 255 315Z"/>
<path data-r="star1" d="M70 60 l8 16 18 3 -13 12 3 18 -16 -9 -16 9 3 -18 -13 -12 18 -3Z"/>
<path data-r="star2" d="M330 70 l6 12 13 2 -9 9 2 13 -12 -6 -12 6 2 -13 -9 -9 13 -2Z"/>
<path data-r="star3" d="M60 290 l6 12 13 2 -9 9 2 13 -12 -6 -12 6 2 -13 -9 -9 13 -2Z"/>
<path data-r="flameOut" d="M165 300 Q170 360 200 390 Q230 360 235 300Z"/>
<path data-r="flameIn" d="M182 300 Q186 340 200 362 Q214 340 218 300Z"/>
<path data-r="finL" d="M160 220 L110 290 L110 315 L165 290Z"/>
<path data-r="finR" d="M240 220 L290 290 L290 315 L235 290Z"/>
<path data-r="body" d="M200 40 Q260 110 245 300 L155 300 Q140 110 200 40Z"/>
<path data-r="nose" d="M200 40 Q232 75 240 115 Q200 105 160 115 Q168 75 200 40Z"/>
<circle data-r="window" cx="200" cy="175" r="30"/>
<circle data-r="windowIn" cx="200" cy="175" r="18"/>
<rect data-r="band" x="156" y="240" width="88" height="22" rx="6"/>`,
  },
  {
    id: 'boat', cat: 'catVehicles', name: { en: 'Boat', ms: 'Bot' },
    svg: `
<rect data-r="bg" x="0" y="0" width="400" height="400"/>
<circle data-r="sun" cx="70" cy="70" r="34"/>
<path data-r="sea" d="M0 290 Q50 275 100 290 T200 290 T300 290 T400 290 L400 400 L0 400Z"/>
<path data-r="sailL" d="M195 70 L195 250 L95 250Z"/>
<path data-r="sailR" d="M210 100 L210 250 L300 250Z"/>
<rect data-r="mast" x="195" y="55" width="15" height="200" rx="4"/>
<path data-r="flag" d="M210 55 L255 68 L210 82Z"/>
<path data-r="hull" d="M60 260 L340 260 Q325 320 280 325 L120 325 Q75 320 60 260Z"/>
<rect data-r="stripe" x="85" y="275" width="230" height="16" rx="8"/>
<circle data-r="port1" cx="150" cy="305" r="9"/>
<circle data-r="port2" cx="200" cy="305" r="9"/>
<circle data-r="port3" cx="250" cy="305" r="9"/>
<path data-r="bird" d="M300 80 Q312 68 324 80 Q336 68 348 80 Q336 75 324 86 Q312 75 300 80Z"/>
<path class="s" d="M30 350 Q50 340 70 350 M150 370 Q170 360 190 370 M290 355 Q310 345 330 355"/>`,
  },
  {
    id: 'fruits', cat: 'catFood', name: { en: 'Fruits', ms: 'Buah-buahan' },
    svg: `
<rect data-r="bg" x="0" y="0" width="400" height="400"/>
<path data-r="banana" d="M90 200 Q120 300 250 280 Q275 275 270 262 Q150 270 112 190 Q100 180 90 200Z"/>
<circle data-r="grape1" cx="285" cy="130" r="20"/><circle data-r="grape2" cx="320" cy="130" r="20"/>
<circle data-r="grape3" cx="302" cy="162" r="20"/><circle data-r="grape4" cx="268" cy="162" r="20"/>
<circle data-r="grape5" cx="336" cy="162" r="20"/><circle data-r="grape6" cx="285" cy="194" r="20"/>
<circle data-r="grape7" cx="320" cy="194" r="20"/><circle data-r="grape8" cx="302" cy="225" r="20"/>
<path data-r="grapeLeaf" d="M300 110 Q320 80 345 92 Q330 110 300 110Z"/>
<path data-r="apple" d="M150 120 Q110 90 85 120 Q60 160 90 205 Q115 235 150 215 Q185 235 210 205 Q240 160 215 120 Q190 90 150 120Z"/>
<path class="s" d="M150 120 Q150 95 160 80"/>
<path data-r="appleLeaf" d="M158 92 Q185 70 205 85 Q180 100 158 92Z"/>
<path data-r="basket" d="M40 270 L360 270 L330 375 L70 375Z"/>
<rect data-r="rim" x="30" y="255" width="340" height="28" rx="12"/>
<path class="s" d="M80 300 L320 300 M90 335 L310 335 M140 285 L150 372 M200 285 L200 372 M260 285 L250 372"/>`,
  },
  {
    id: 'veggies', cat: 'catFood', name: { en: 'Vegetables', ms: 'Sayur-sayuran' },
    svg: `
<rect data-r="bg" x="0" y="0" width="400" height="400"/>
<path data-r="ground" d="M0 330 L400 330 L400 400 L0 400Z"/>
<path data-r="carrotLeaf" d="M95 110 Q70 60 85 40 Q100 70 105 100 Q110 55 135 45 Q130 85 115 112Z"/>
<path data-r="carrot" d="M80 115 Q110 100 140 115 Q130 220 112 320 Q108 328 104 320 Q86 220 80 115Z"/>
<path class="s" d="M90 160 L108 158 M95 210 L114 208 M100 260 L116 258"/>
<circle data-r="tomato" cx="300" cy="250" r="70"/>
<path data-r="tomatoLeaf" d="M300 182 L285 170 L278 190 L260 186 L276 200 L300 194 L324 200 L340 186 L322 190 L315 170Z"/>
<path class="s" d="M260 230 Q270 215 285 212"/>
<rect data-r="stem" x="190" y="230" width="22" height="100" rx="8"/>
<circle data-r="broc1" cx="175" cy="215" r="32"/>
<circle data-r="broc2" cx="225" cy="210" r="32"/>
<circle data-r="broc3" cx="200" cy="180" r="34"/>
<path data-r="peapod" d="M230 335 Q290 300 360 320 Q300 360 230 335Z"/>`,
  },
  {
    id: 'pip', cat: 'catCharacters', name: { en: 'Pip the Explorer', ms: 'Pip si Penjelajah' },
    svg: `
<rect data-r="bg" x="0" y="0" width="400" height="400"/>
<path data-r="hill" d="M0 330 Q200 290 400 330 L400 400 L0 400Z"/>
<rect data-r="pack" x="125" y="215" width="150" height="110" rx="24"/>
<path data-r="legL" d="M165 320 L165 360 L190 360 L190 320Z"/>
<path data-r="legR" d="M210 320 L210 360 L235 360 L235 320Z"/>
<ellipse data-r="shoeL" cx="172" cy="365" rx="26" ry="13"/>
<ellipse data-r="shoeR" cx="228" cy="365" rx="26" ry="13"/>
<path data-r="armL" d="M140 240 Q105 270 110 300 L130 300 Q130 275 155 260Z"/>
<path data-r="armR" d="M260 240 Q295 210 300 180 L280 175 Q275 205 245 225Z"/>
<circle data-r="handL" cx="120" cy="305" r="14"/>
<circle data-r="handR" cx="292" cy="172" r="14"/>
<ellipse data-r="shirt" cx="200" cy="275" rx="68" ry="62"/>
<path data-r="vest" d="M140 250 Q150 225 175 218 L190 330 Q155 325 140 300Z M260 250 Q250 225 225 218 L210 330 Q245 325 260 300Z"/>
<rect data-r="belt" x="135" y="300" width="130" height="14" rx="6"/>
<circle data-r="head" cx="200" cy="160" r="70"/>
<circle data-r="earL" cx="130" cy="165" r="14"/><circle data-r="earR" cx="270" cy="165" r="14"/>
<ellipse data-r="eyeL" cx="176" cy="160" rx="15" ry="18"/>
<ellipse data-r="eyeR" cx="224" cy="160" rx="15" ry="18"/>
<circle class="k" cx="177" cy="163" r="8"/><circle class="k" cx="225" cy="163" r="8"/>
<circle data-r="cheekL" cx="160" cy="190" r="10"/><circle data-r="cheekR" cx="240" cy="190" r="10"/>
<path class="s" d="M182 196 Q200 214 218 196"/>
<path data-r="brim" d="M105 118 Q200 85 295 118 Q300 132 285 132 Q200 110 115 132 Q100 132 105 118Z"/>
<path data-r="hat" d="M135 118 Q140 50 200 48 Q260 50 265 118 Q200 100 135 118Z"/>
<path data-r="band" d="M137 105 Q200 88 263 105 L265 118 Q200 100 135 118Z"/>`,
  },
  {
    id: 'robot', cat: 'catCharacters', name: { en: 'Robot', ms: 'Robot' },
    svg: `
<rect data-r="bg" x="0" y="0" width="400" height="400"/>
<path data-r="floor" d="M0 345 L400 345 L400 400 L0 400Z"/>
<rect data-r="antenna" x="194" y="40" width="12" height="40" rx="5"/>
<circle data-r="bulb" cx="200" cy="36" r="14"/>
<rect data-r="head" x="130" y="78" width="140" height="100" rx="22"/>
<circle data-r="eyeL" cx="170" cy="122" r="18"/>
<circle data-r="eyeR" cx="230" cy="122" r="18"/>
<circle class="k" cx="170" cy="122" r="7"/><circle class="k" cx="230" cy="122" r="7"/>
<rect data-r="mouth" x="165" y="150" width="70" height="14" rx="7"/>
<rect data-r="earL" x="115" y="108" width="15" height="36" rx="6"/>
<rect data-r="earR" x="270" y="108" width="15" height="36" rx="6"/>
<rect data-r="neck" x="185" y="178" width="30" height="16" rx="4"/>
<rect data-r="body" x="120" y="192" width="160" height="120" rx="20"/>
<rect data-r="panel" x="150" y="215" width="100" height="60" rx="10"/>
<circle data-r="btn1" cx="175" cy="245" r="10"/>
<circle data-r="btn2" cx="200" cy="245" r="10"/>
<circle data-r="btn3" cx="225" cy="245" r="10"/>
<rect data-r="armL" x="80" y="205" width="35" height="85" rx="16"/>
<rect data-r="armR" x="285" y="205" width="35" height="85" rx="16"/>
<circle data-r="handL" cx="97" cy="300" r="18"/>
<circle data-r="handR" cx="303" cy="300" r="18"/>
<rect data-r="legL" x="145" y="312" width="38" height="40" rx="10"/>
<rect data-r="legR" x="217" y="312" width="38" height="40" rx="10"/>
<rect data-r="footL" x="135" y="345" width="58" height="22" rx="10"/>
<rect data-r="footR" x="207" y="345" width="58" height="22" rx="10"/>`,
  },
];

export const PALETTE = [
  '#ff3b3b', '#ff7a1a', '#ffb020', '#ffe14d', '#b5e655', '#3ecf5a', '#1fa36a', '#16c1c8',
  '#7fd3ff', '#3d8bff', '#2a4cc9', '#a45cff', '#e05cff', '#ff7ec4', '#ffc2d9', '#a0662f',
  '#d9a35b', '#ffd9b0', '#9aa0b0', '#3a3a4a', '#ffffff',
];
