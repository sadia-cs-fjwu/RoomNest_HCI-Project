const colorHexMap = {
  Sand: { main: '#D4C3AA', light: '#E6D9C5', dark: '#B4A084', accent: '#6B4F3A' },
  Olive: { main: '#6E7A5B', light: '#879473', dark: '#525C43', accent: '#5E4432' },
  Charcoal: { main: '#46494C', light: '#5F6368', dark: '#2F3134', accent: '#6D523E' },
  Emerald: { main: '#255D4B', light: '#357962', dark: '#184033', accent: '#8A633C' },
  Beige: { main: '#D9CBB8', light: '#EAE0D2', dark: '#B8A893', accent: '#6F513B' },
  Teal: { main: '#2C6A70', light: '#3E848B', dark: '#1D494E', accent: '#75553E' },
  Cognac: { main: '#A85C32', light: '#C57549', dark: '#7D401F', accent: '#3F2D21' },
  Black: { main: '#2D2E30', light: '#47494D', dark: '#1A1B1C', accent: '#6C513D' },
  Cream: { main: '#EAE2D3', light: '#F6F1E7', dark: '#CEC2AE', accent: '#7A5B43' },
  Stone: { main: '#BEB8AD', light: '#D6D1C7', dark: '#9B9488', accent: '#5D4433' },
  Navy: { main: '#2C3F59', light: '#3F5675', dark: '#1C293B', accent: '#6B4E38' },
  Moss: { main: '#5D6B54', light: '#75856B', dark: '#434F3C', accent: '#664B37' },
  Ivory: { main: '#EDE6D8', light: '#F8F4EC', dark: '#D2C8B6', accent: '#7B5B43' },
  Terracotta: { main: '#B25B41', light: '#CA755B', dark: '#8A412B', accent: '#593F2D' },
  Honey: { main: '#B67F4B', light: '#CFA06F', dark: '#8E5E31', accent: '#5A3A1E' },
  Walnut: { main: '#6E4A32', light: '#8A6247', dark: '#4D3220', accent: '#362215' },
  Natural: { main: '#C8A579', light: '#DEC19A', dark: '#A38056', accent: '#6B4E33' },
  Oat: { main: '#D4C7B4', light: '#E7DDD0', dark: '#B2A38F', accent: '#6F523C' },
  Smoke: { main: '#7B7D80', light: '#95979A', dark: '#5A5C5F', accent: '#543D2D' },
  Oak: { main: '#C49E6C', light: '#D9B98D', dark: '#9F7B4C', accent: '#6B4E32' },
  Teak: { main: '#9E6B40', light: '#BA8557', dark: '#774D2A', accent: '#4C301A' },
  Espresso: { main: '#4A3427', light: '#664A39', dark: '#2F2017', accent: '#231711' },
  White: { main: '#ECEAE4', light: '#F9F8F5', dark: '#CFCBC2', accent: '#9B7C5C' },
  'Dark walnut': { main: '#4F3424', light: '#6B4A36', dark: '#342116', accent: '#24160E' },
  'White marble': { main: '#ECEAE5', light: '#FAF9F6', dark: '#D1CEC7', accent: '#75543B' },
  'Black marble': { main: '#2B2D2F', light: '#474A4E', dark: '#171819', accent: '#8B6A4A' },
  Rust: { main: '#A65238', light: '#C26D52', dark: '#7D3924', accent: '#5A3E2C' },
  Amber: { main: '#C4842E', light: '#DC9F4B', dark: '#99621B', accent: '#4A3628' },
  Sage: { main: '#82937C', light: '#9CAE96', dark: '#61715C', accent: '#6D513B' },
  Taupe: { main: '#968B7E', light: '#B0A597', dark: '#73695D', accent: '#584231' },
  Brass: { main: '#B7934D', light: '#D2B16B', dark: '#8B6B2E', accent: '#2C2C2E' },
  Cobalt: { main: '#254E8A', light: '#3C6CB0', dark: '#183663', accent: '#C46A34' },
  Multicolor: { main: '#2B5387', light: '#D67B39', dark: '#1A375D', accent: '#9E3D2F' },
  Indigo: { main: '#33466E', light: '#4B6291', dark: '#212E4B', accent: '#B86A42' },
}

export function getColorPalette(colorName) {
  return colorHexMap[colorName] || colorHexMap.Sand
}

export function getColorHex(colorName) {
  return getColorPalette(colorName).main
}

function buildSvgDocument(viewBox, defs, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`
}

function renderFurnitureMarkup(shape, p) {
  const { main, light, dark, accent } = p
  switch (shape) {
    case 'sofa-classic':
      return buildSvgDocument(
        '0 0 560 320',
        `<linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>
         <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${main}"/><stop offset="100%" stop-color="${dark}"/></linearGradient>`,
        `<path d="M98 258l-10 42h18l12-42m324 0l12 42h18l-10-42" fill="${accent}"/>
         <rect x="64" y="88" width="432" height="122" rx="22" fill="url(#g2)"/>
         <rect x="44" y="138" width="48" height="114" rx="16" fill="url(#g1)"/>
         <rect x="468" y="138" width="48" height="114" rx="16" fill="url(#g1)"/>
         <rect x="86" y="102" width="126" height="92" rx="14" fill="url(#g1)" stroke="${dark}" stroke-opacity="0.22" stroke-width="2"/>
         <rect x="217" y="102" width="126" height="92" rx="14" fill="url(#g1)" stroke="${dark}" stroke-opacity="0.22" stroke-width="2"/>
         <rect x="348" y="102" width="126" height="92" rx="14" fill="url(#g1)" stroke="${dark}" stroke-opacity="0.22" stroke-width="2"/>
         <rect x="82" y="182" width="132" height="48" rx="11" fill="${light}" stroke="${dark}" stroke-opacity="0.25" stroke-width="2"/>
         <rect x="214" y="182" width="132" height="48" rx="11" fill="${light}" stroke="${dark}" stroke-opacity="0.25" stroke-width="2"/>
         <rect x="346" y="182" width="132" height="48" rx="11" fill="${light}" stroke="${dark}" stroke-opacity="0.25" stroke-width="2"/>
         <rect x="48" y="226" width="464" height="34" rx="8" fill="url(#g2)"/>
         <rect x="64" y="252" width="432" height="10" rx="4" fill="${accent}"/>`,
      )

    case 'sofa-velvet':
      return buildSvgDocument(
        '0 0 560 320',
        `<linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>
         <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${main}"/><stop offset="100%" stop-color="${dark}"/></linearGradient>`,
        `<path d="M90 258l-8 44h16l10-44m342 0l10 44h16l-8-44" fill="#B6914F"/>
         <rect x="60" y="76" width="440" height="136" rx="28" fill="url(#g2)"/>
         <path d="M126 92v96m78-96v96m76-96v96m76-96v96m78-96v96" stroke="${dark}" stroke-opacity="0.32" stroke-width="3" stroke-linecap="round"/>
         <rect x="40" y="128" width="48" height="122" rx="22" fill="url(#g1)"/>
         <rect x="472" y="128" width="48" height="122" rx="22" fill="url(#g1)"/>
         <rect x="86" y="184" width="192" height="46" rx="12" fill="${light}" stroke="${dark}" stroke-opacity="0.24" stroke-width="2"/>
         <rect x="282" y="184" width="192" height="46" rx="12" fill="${light}" stroke="${dark}" stroke-opacity="0.24" stroke-width="2"/>
         <rect x="52" y="224" width="456" height="36" rx="10" fill="url(#g2)"/>`,
      )

    case 'sofa-leather':
      return buildSvgDocument(
        '0 0 560 320',
        `<linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>
         <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${main}"/><stop offset="100%" stop-color="${dark}"/></linearGradient>`,
        `<path d="M88 260l-6 40h18l8-40m356 0l8 40h18l-6-40" fill="${accent}"/>
         <rect x="58" y="88" width="444" height="124" rx="14" fill="url(#g2)"/>
         <rect x="42" y="132" width="46" height="120" rx="12" fill="url(#g1)"/>
         <rect x="472" y="132" width="46" height="120" rx="12" fill="url(#g1)"/>
         <rect x="88" y="100" width="124" height="88" rx="10" fill="url(#g1)" stroke="${dark}" stroke-opacity="0.3" stroke-width="2"/>
         <rect x="218" y="100" width="124" height="88" rx="10" fill="url(#g1)" stroke="${dark}" stroke-opacity="0.3" stroke-width="2"/>
         <rect x="348" y="100" width="124" height="88" rx="10" fill="url(#g1)" stroke="${dark}" stroke-opacity="0.3" stroke-width="2"/>
         <rect x="86" y="180" width="128" height="46" rx="9" fill="${light}" stroke="${dark}" stroke-opacity="0.32" stroke-width="2"/>
         <rect x="216" y="180" width="128" height="46" rx="9" fill="${light}" stroke="${dark}" stroke-opacity="0.32" stroke-width="2"/>
         <rect x="346" y="180" width="128" height="46" rx="9" fill="${light}" stroke="${dark}" stroke-opacity="0.32" stroke-width="2"/>
         <rect x="44" y="224" width="472" height="38" rx="7" fill="url(#g2)"/>`,
      )

    case 'sofa-sectional':
      return buildSvgDocument(
        '0 0 620 340',
        `<linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>
         <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${main}"/><stop offset="100%" stop-color="${dark}"/></linearGradient>`,
        `<path d="M84 266l-4 40h18l6-40m418 0l6 40h18l-4-40m-170 28l-4 28h16l6-28" fill="${accent}"/>
         <rect x="52" y="88" width="516" height="122" rx="18" fill="url(#g2)"/>
         <rect x="36" y="140" width="44" height="124" rx="14" fill="url(#g1)"/>
         <rect x="540" y="140" width="44" height="124" rx="14" fill="url(#g1)"/>
         <rect x="78" y="102" width="144" height="86" rx="12" fill="url(#g1)" stroke="${dark}" stroke-opacity="0.2" stroke-width="2"/>
         <rect x="228" y="102" width="144" height="86" rx="12" fill="url(#g1)" stroke="${dark}" stroke-opacity="0.2" stroke-width="2"/>
         <rect x="378" y="102" width="160" height="86" rx="12" fill="url(#g1)" stroke="${dark}" stroke-opacity="0.2" stroke-width="2"/>
         <rect x="76" y="182" width="150" height="46" rx="10" fill="${light}"/>
         <rect x="226" y="182" width="150" height="46" rx="10" fill="${light}"/>
         <rect x="376" y="182" width="166" height="114" rx="12" fill="${light}" stroke="${dark}" stroke-opacity="0.2" stroke-width="2"/>
         <rect x="44" y="226" width="336" height="40" rx="8" fill="url(#g2)"/>
         <rect x="376" y="258" width="168" height="38" rx="8" fill="url(#g2)"/>`,
      )

    case 'sofa-loveseat':
      return buildSvgDocument(
        '0 0 480 310',
        `<linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>
         <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${main}"/><stop offset="100%" stop-color="${dark}"/></linearGradient>`,
        `<path d="M84 248l-8 42h18l10-42m276 0l10 42h18l-8-42" fill="${accent}"/>
         <rect x="56" y="76" width="368" height="132" rx="34" fill="url(#g2)"/>
         <rect x="38" y="132" width="44" height="114" rx="18" fill="url(#g1)"/>
         <rect x="398" y="132" width="44" height="114" rx="18" fill="url(#g1)"/>
         <rect x="82" y="176" width="154" height="44" rx="12" fill="${light}" stroke="${dark}" stroke-opacity="0.22" stroke-width="2"/>
         <rect x="242" y="176" width="154" height="44" rx="12" fill="${light}" stroke="${dark}" stroke-opacity="0.22" stroke-width="2"/>
         <rect x="48" y="218" width="384" height="32" rx="10" fill="url(#g2)"/>`,
      )

    case 'bed-tufted':
      return buildSvgDocument(
        '0 0 600 370',
        `<linearGradient id="hb" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>
         <linearGradient id="bed" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F7F4EE"/><stop offset="100%" stop-color="#DED5C6"/></linearGradient>`,
        `<path d="M72 308l-8 38h24l10-38m414 0l10 38h24l-8-38" fill="${accent}"/>
         <path d="M68 92c0-26 20-46 46-46h372c26 0 46 20 46 46v182H68z" fill="url(#hb)" stroke="${dark}" stroke-opacity="0.25" stroke-width="2"/>
         <path d="M136 82v100m82-100v100m82-100v100m82-100v100m82-100v100" stroke="${dark}" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="1 18" stroke-linecap="round"/>
         <rect x="108" y="160" width="180" height="62" rx="14" fill="#FFFFFF" stroke="#D8CFC1" stroke-width="2"/>
         <rect x="312" y="160" width="180" height="62" rx="14" fill="#FFFFFF" stroke="#D8CFC1" stroke-width="2"/>
         <rect x="134" y="174" width="128" height="44" rx="10" fill="${light}" opacity="0.72"/>
         <rect x="338" y="174" width="128" height="44" rx="10" fill="${light}" opacity="0.72"/>
         <rect x="46" y="204" width="508" height="86" rx="22" fill="url(#bed)"/>
         <rect x="46" y="246" width="508" height="44" rx="12" fill="${main}" opacity="0.28"/>
         <rect x="44" y="282" width="512" height="30" rx="8" fill="${dark}"/>`,
      )

    case 'bed-modern':
      return buildSvgDocument(
        '0 0 600 360',
        `<linearGradient id="hb" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>`,
        `<path d="M68 296l-6 36h22l8-36m418 0l8 36h22l-6-36" fill="${accent}"/>
         <rect x="64" y="54" width="472" height="190" rx="14" fill="url(#hb)"/>
         <rect x="80" y="72" width="214" height="114" rx="8" fill="${light}" stroke="${dark}" stroke-opacity="0.2" stroke-width="2"/>
         <rect x="306" y="72" width="214" height="114" rx="8" fill="${light}" stroke="${dark}" stroke-opacity="0.2" stroke-width="2"/>
         <rect x="116" y="168" width="170" height="54" rx="12" fill="#FAF8F4" stroke="#D7CFC2" stroke-width="2"/>
         <rect x="314" y="168" width="170" height="54" rx="12" fill="#FAF8F4" stroke="#D7CFC2" stroke-width="2"/>
         <rect x="48" y="204" width="504" height="82" rx="16" fill="#EFEAE0"/>
         <rect x="48" y="236" width="504" height="50" rx="10" fill="${main}" opacity="0.35"/>
         <rect x="44" y="274" width="512" height="26" rx="6" fill="${dark}"/>`,
      )

    case 'bed-platform':
      return buildSvgDocument(
        '0 0 600 350',
        `<linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${dark}"/><stop offset="50%" stop-color="${main}"/><stop offset="100%" stop-color="${light}"/></linearGradient>`,
        `<rect x="78" y="286" width="24" height="38" rx="4" fill="${dark}"/>
         <rect x="498" y="286" width="24" height="38" rx="4" fill="${dark}"/>
         <rect x="72" y="64" width="456" height="186" rx="10" fill="url(#wood)"/>
         <path d="M72 122h456" stroke="${dark}" stroke-opacity="0.3" stroke-width="2"/>
         <rect x="112" y="162" width="176" height="54" rx="10" fill="#F8F5EF" stroke="#D6CEC1" stroke-width="2"/>
         <rect x="312" y="162" width="176" height="54" rx="10" fill="#F8F5EF" stroke="#D6CEC1" stroke-width="2"/>
         <rect x="52" y="202" width="496" height="72" rx="14" fill="#ECE6DA"/>
         <rect x="42" y="264" width="516" height="28" rx="5" fill="url(#wood)"/>`,
      )

    case 'bed-canopy':
      return buildSvgDocument(
        '0 0 600 370',
        `<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${dark}"/></linearGradient>`,
        `<rect x="64" y="294" width="24" height="46" rx="4" fill="${dark}"/>
         <rect x="512" y="294" width="24" height="46" rx="4" fill="${dark}"/>
         <path d="M68 62c0-18 14-32 32-32h400c18 0 32 14 32 32v204H68z" fill="url(#wood)"/>
         <rect x="92" y="54" width="416" height="136" rx="16" fill="#EDE6DA"/>
         <rect x="112" y="164" width="176" height="54" rx="12" fill="#FFFFFF" stroke="#D8D0C2" stroke-width="2"/>
         <rect x="312" y="164" width="176" height="54" rx="12" fill="#FFFFFF" stroke="#D8D0C2" stroke-width="2"/>
         <rect x="50" y="206" width="500" height="76" rx="16" fill="#F3EFE7"/>
         <rect x="46" y="270" width="508" height="30" rx="6" fill="url(#wood)"/>`,
      )

    case 'bed-minimal':
      return buildSvgDocument(
        '0 0 580 340',
        `<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>`,
        `<path d="M66 280l-6 36h20l8-36m404 0l8 36h20l-6-36" fill="${dark}"/>
         <rect x="64" y="74" width="452" height="164" rx="8" fill="url(#wood)"/>
         <rect x="108" y="156" width="170" height="52" rx="10" fill="#FAF7F1" stroke="#D5CCC0" stroke-width="2"/>
         <rect x="302" y="156" width="170" height="52" rx="10" fill="#FAF7F1" stroke="#D5CCC0" stroke-width="2"/>
         <rect x="50" y="196" width="480" height="68" rx="12" fill="#EFEAE0"/>
         <rect x="50" y="226" width="480" height="38" rx="8" fill="${main}" opacity="0.22"/>
         <rect x="44" y="256" width="492" height="28" rx="5" fill="${dark}"/>`,
      )

    case 'table-marble':
      return buildSvgDocument(
        '0 0 560 320',
        `<linearGradient id="top" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${light}"/><stop offset="50%" stop-color="${main}"/><stop offset="100%" stop-color="${dark}"/></linearGradient>`,
        `<path d="M124 146l-18 148h24l20-144m286-4l18 148h-24l-20-144" fill="${accent}"/>
         <path d="M148 164l264 0" stroke="${accent}" stroke-width="10"/>
         <polygon points="74,98 486,98 524,138 36,138" fill="url(#top)"/>
         <path d="M138 112c38-6 66 12 104 4m72 10c42-10 74 6 112-6" stroke="${dark}" stroke-opacity="0.22" stroke-width="2" fill="none"/>
         <rect x="36" y="138" width="488" height="16" rx="4" fill="${dark}"/>`,
      )

    case 'table-dining':
      return buildSvgDocument(
        '0 0 580 320',
        `<linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${dark}"/><stop offset="45%" stop-color="${main}"/><stop offset="100%" stop-color="${light}"/></linearGradient>`,
        `<rect x="108" y="146" width="26" height="148" rx="4" fill="${dark}"/>
         <rect x="446" y="146" width="26" height="148" rx="4" fill="${dark}"/>
         <rect x="148" y="146" width="18" height="122" rx="3" fill="${accent}" opacity="0.8"/>
         <rect x="414" y="146" width="18" height="122" rx="3" fill="${accent}" opacity="0.8"/>
         <rect x="86" y="146" width="408" height="22" rx="3" fill="${dark}"/>
         <polygon points="62,98 518,98 548,136 32,136" fill="url(#wood)"/>
         <rect x="32" y="136" width="516" height="16" rx="3" fill="${dark}"/>`,
      )

    case 'table-round':
      return buildSvgDocument(
        '0 0 480 320',
        `<linearGradient id="top" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>`,
        `<path d="M174 148l-34 146h22l32-146m112 0l34 146h-22l-32-146" fill="${accent}"/>
         <path d="M168 230h144" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
         <ellipse cx="240" cy="126" rx="188" ry="34" fill="${dark}"/>
         <ellipse cx="240" cy="114" rx="188" ry="32" fill="url(#top)"/>`,
      )

    case 'table-side':
      return buildSvgDocument(
        '0 0 360 320',
        `<linearGradient id="top" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>`,
        `<path d="M126 154l-26 138h20l26-138m88 0l26 138h-20l-26-138m-34 0v144h18V154" fill="${accent}"/>
         <ellipse cx="180" cy="138" rx="116" ry="26" fill="${dark}"/>
         <ellipse cx="180" cy="128" rx="116" ry="24" fill="url(#top)"/>`,
      )

    case 'table-bistro':
      return buildSvgDocument(
        '0 0 420 320',
        `<linearGradient id="top" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>`,
        `<rect x="196" y="136" width="28" height="144" rx="4" fill="${accent}"/>
         <ellipse cx="210" cy="284" rx="88" ry="16" fill="${dark}"/>
         <ellipse cx="210" cy="126" rx="146" ry="28" fill="${dark}"/>
         <ellipse cx="210" cy="116" rx="146" ry="26" fill="url(#top)"/>`,
      )

    case 'chair-tufted':
      return buildSvgDocument(
        '0 0 360 390',
        `<linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>`,
        `<path d="M106 266l-18 98h20l20-98m126 0l18 98h-20l-20-98" fill="${accent}"/>
         <path d="M84 98c0-32 26-58 58-58h76c32 0 58 26 58 58v122H84z" fill="url(#g1)"/>
         <path d="M62 174c0-18 14-32 32-32h18v104H62zm186-32h18c18 0 32 14 32 32v72h-50z" fill="${dark}"/>
         <rect x="86" y="206" width="188" height="44" rx="12" fill="${light}" stroke="${dark}" stroke-opacity="0.22" stroke-width="2"/>
         <rect x="64" y="242" width="232" height="30" rx="8" fill="${main}"/>`,
      )

    case 'chair-wing':
      return buildSvgDocument(
        '0 0 360 390',
        `<linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>`,
        `<path d="M108 272l-16 92h18l18-92m124 0l16 92h-18l-18-92" fill="${accent}"/>
         <path d="M78 66c0-20 16-36 36-36h132c20 0 36 16 36 36v154H78z" fill="url(#g1)"/>
         <rect x="54" y="156" width="44" height="106" rx="16" fill="${main}"/>
         <rect x="262" y="156" width="44" height="106" rx="16" fill="${main}"/>
         <rect x="88" y="204" width="184" height="46" rx="12" fill="${light}" stroke="${dark}" stroke-opacity="0.2" stroke-width="2"/>
         <rect x="66" y="244" width="228" height="32" rx="8" fill="${dark}"/>`,
      )

    case 'chair-dining':
      return buildSvgDocument(
        '0 0 340 400',
        `<linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>`,
        `<path d="M98 250l-14 122h18l16-122m124 0l14 122h-18l-16-122" fill="${accent}"/>
         <rect x="110" y="170" width="14" height="62" fill="${accent}"/>
         <rect x="216" y="170" width="14" height="62" fill="${accent}"/>
         <rect x="86" y="48" width="168" height="128" rx="22" fill="url(#g1)"/>
         <rect x="74" y="220" width="192" height="36" rx="10" fill="${light}" stroke="${dark}" stroke-opacity="0.22" stroke-width="2"/>`,
      )

    case 'chair-swivel':
      return buildSvgDocument(
        '0 0 360 390',
        `<linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>`,
        `<path d="M172 256h16v68h-16z" fill="#9E7C47"/>
         <path d="M180 318l-86 44h22l64-32 64 32h22z" fill="#9E7C47"/>
         <path d="M74 114c0-30 24-54 54-54h104c30 0 54 24 54 54v102H74z" fill="url(#g1)"/>
         <ellipse cx="180" cy="232" rx="116" ry="30" fill="${light}" stroke="${dark}" stroke-opacity="0.22" stroke-width="2"/>`,
      )

    case 'chair-stool':
      return buildSvgDocument(
        '0 0 320 340',
        `<linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${dark}"/><stop offset="100%" stop-color="${light}"/></linearGradient>`,
        `<path d="M104 128l-28 184h24l26-184m112 0l28 184h-24l-26-184" fill="${dark}"/>
         <rect x="94" y="228" width="132" height="14" rx="4" fill="${accent}"/>
         <rect x="70" y="98" width="180" height="30" rx="8" fill="url(#wood)"/>`,
      )

    case 'storage-sideboard':
      return buildSvgDocument(
        '0 0 580 310',
        `<linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${dark}"/><stop offset="45%" stop-color="${main}"/><stop offset="100%" stop-color="${light}"/></linearGradient>`,
        `<path d="M96 226l-10 56h20l14-56m344 0l14 56h20l-10-56" fill="${dark}"/>
         <rect x="54" y="72" width="472" height="156" rx="6" fill="url(#wood)"/>
         <rect x="68" y="86" width="144" height="128" rx="3" fill="${main}" stroke="${dark}" stroke-opacity="0.35" stroke-width="2"/>
         <rect x="218" y="86" width="144" height="128" rx="3" fill="${main}" stroke="${dark}" stroke-opacity="0.35" stroke-width="2"/>
         <rect x="368" y="86" width="144" height="128" rx="3" fill="${main}" stroke="${dark}" stroke-opacity="0.35" stroke-width="2"/>
         <path d="M126 98h28M276 98h28M426 98h28" stroke="${dark}" stroke-width="5" stroke-linecap="round"/>`,
      )

    case 'storage-tv':
      return buildSvgDocument(
        '0 0 600 280',
        `<linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${dark}"/><stop offset="50%" stop-color="${main}"/><stop offset="100%" stop-color="${light}"/></linearGradient>`,
        `<rect x="64" y="218" width="12" height="40" fill="#2A2B2E"/>
         <rect x="524" y="218" width="12" height="40" fill="#2A2B2E"/>
         <rect x="64" y="238" width="472" height="8" fill="#2A2B2E"/>
         <rect x="52" y="88" width="496" height="130" rx="5" fill="url(#wood)" stroke="#2A2B2E" stroke-width="6"/>
         <path d="M90 100v106m24-106v106m24-106v106m24-106v106m24-106v106m24-106v106m24-106v106m24-106v106m24-106v106m24-106v106m24-106v106m24-106v106m24-106v106m24-106v106m24-106v106m24-106v106m24-106v106" stroke="${dark}" stroke-opacity="0.45" stroke-width="3"/>`,
      )

    case 'storage-bookcase':
      return buildSvgDocument(
        '0 0 420 500',
        `<linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${dark}"/><stop offset="100%" stop-color="${main}"/></linearGradient>`,
        `<rect x="68" y="34" width="284" height="432" rx="6" fill="url(#wood)"/>
         <rect x="86" y="54" width="248" height="84" fill="#F2ECE0"/>
         <rect x="86" y="152" width="248" height="84" fill="#F2ECE0"/>
         <rect x="86" y="250" width="248" height="84" fill="#F2ECE0"/>
         <rect x="86" y="348" width="248" height="92" fill="#F2ECE0"/>
         <rect x="104" y="82" width="16" height="56" rx="2" fill="#93432F"/>
         <rect x="124" y="74" width="14" height="64" rx="2" fill="#394236"/>
         <rect x="142" y="88" width="18" height="50" rx="2" fill="#B88E56"/>
         <rect x="242" y="176" width="18" height="60" rx="2" fill="#465A69"/>
         <rect x="264" y="184" width="14" height="52" rx="2" fill="#C49A6C"/>`,
      )

    case 'storage-cabinet':
      return buildSvgDocument(
        '0 0 420 420',
        `<linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>`,
        `<rect x="76" y="352" width="18" height="42" rx="3" fill="${dark}"/>
         <rect x="326" y="352" width="18" height="42" rx="3" fill="${dark}"/>
         <rect x="62" y="54" width="296" height="298" rx="8" fill="url(#wood)"/>
         <rect x="80" y="72" width="124" height="262" rx="4" fill="${light}" stroke="${dark}" stroke-opacity="0.3" stroke-width="2"/>
         <rect x="216" y="72" width="124" height="262" rx="4" fill="${light}" stroke="${dark}" stroke-opacity="0.3" stroke-width="2"/>
         <circle cx="190" cy="204" r="6" fill="${dark}"/>
         <circle cx="230" cy="204" r="6" fill="${dark}"/>`,
      )

    case 'storage-chest':
      return buildSvgDocument(
        '0 0 420 440',
        `<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>`,
        `<rect x="76" y="376" width="22" height="36" rx="4" fill="${dark}"/>
         <rect x="322" y="376" width="22" height="36" rx="4" fill="${dark}"/>
         <rect x="62" y="54" width="296" height="324" rx="8" fill="url(#wood)"/>
         <rect x="80" y="72" width="260" height="52" rx="3" fill="${light}" stroke="${dark}" stroke-opacity="0.25" stroke-width="2"/>
         <rect x="80" y="132" width="260" height="52" rx="3" fill="${light}" stroke="${dark}" stroke-opacity="0.25" stroke-width="2"/>
         <rect x="80" y="192" width="260" height="52" rx="3" fill="${light}" stroke="${dark}" stroke-opacity="0.25" stroke-width="2"/>
         <rect x="80" y="252" width="260" height="52" rx="3" fill="${light}" stroke="${dark}" stroke-opacity="0.25" stroke-width="2"/>
         <rect x="80" y="312" width="260" height="52" rx="3" fill="${light}" stroke="${dark}" stroke-opacity="0.25" stroke-width="2"/>
         <path d="M192 98h36M192 158h36M192 218h36M192 278h36M192 338h36" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>`,
      )

    case 'decor-vase':
      return buildSvgDocument(
        '0 0 260 340',
        `<linearGradient id="vase" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${dark}"/><stop offset="45%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>`,
        `<path d="M96 42h68l-10 42c34 32 46 86 24 156-8 24-16 42-16 58H98c0-16-8-34-16-58-22-70-10-124 24-156z" fill="url(#vase)"/>
         <ellipse cx="130" cy="42" rx="36" ry="8" fill="${dark}"/>
         <path d="M78 158c34 14 70 14 104 0" fill="none" stroke="${accent}" stroke-width="8"/>
         <path d="M75 186c36 14 74 14 110 0" fill="none" stroke="#E4A94D" stroke-width="6"/>`,
      )

    case 'decor-lamp':
      return buildSvgDocument(
        '0 0 260 360',
        `<linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${dark}"/><stop offset="50%" stop-color="${main}"/><stop offset="100%" stop-color="${light}"/></linearGradient>`,
        `<ellipse cx="130" cy="316" rx="64" ry="12" fill="${dark}"/>
         <rect x="122" y="170" width="16" height="142" rx="4" fill="#B5934C"/>
         <polygon points="74,56 186,56 218,176 42,176" fill="url(#shade)"/>
         <ellipse cx="130" cy="176" rx="88" ry="10" fill="#FFF3CF" opacity="0.5"/>`,
      )

    case 'decor-rug':
      return buildSvgDocument(
        '0 0 600 220',
        `<linearGradient id="rug" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${dark}"/><stop offset="50%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>`,
        `<polygon points="94,42 506,42 574,178 26,178" fill="url(#rug)" stroke="${dark}" stroke-width="4"/>
         <polygon points="120,62 480,62 532,158 68,158" fill="none" stroke="${dark}" stroke-opacity="0.35" stroke-width="3" stroke-dasharray="10 6"/>
         <path d="M26 178l-14 6m562-6l14 6" stroke="${dark}" stroke-width="3"/>`,
      )

    case 'decor-pendant':
      return buildSvgDocument(
        '0 0 280 340',
        `<linearGradient id="pendant" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${dark}"/><stop offset="50%" stop-color="${light}"/><stop offset="100%" stop-color="${main}"/></linearGradient>`,
        `<rect x="137" y="0" width="6" height="118" fill="#3A352E"/>
         <path d="M52 246c0-74 39-130 88-130s88 56 88 130z" fill="url(#pendant)"/>
         <ellipse cx="140" cy="246" rx="88" ry="16" fill="#FCE8B2" opacity="0.68"/>
         <path d="M74 176h132M62 210h156" stroke="${dark}" stroke-opacity="0.3" stroke-width="3"/>`,
      )

    case 'decor-mirror':
      return buildSvgDocument(
        '0 0 280 360',
        `<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F2F6F8"/><stop offset="50%" stop-color="#D7E2E8"/><stop offset="100%" stop-color="#EEF2F4"/></linearGradient>`,
        `<path d="M46 154c0-64 42-116 94-116s94 52 94 116v168H46z" fill="${main}"/>
         <path d="M62 154c0-54 35-98 78-98s78 44 78 98v152H62z" fill="url(#glass)" stroke="${dark}" stroke-width="3"/>
         <path d="M88 106l62-40M82 146l98-64" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="8" stroke-linecap="round"/>`,
      )

    default:
      return buildSvgDocument(
        '0 0 400 300',
        '',
        `<rect x="40" y="60" width="320" height="180" rx="18" fill="${main}"/>`,
      )
  }
}

export function getCutoutDataUrl(product, colorName) {
  const activeColor = colorName || product?.colors?.[0] || 'Sand'
  const palette = getColorPalette(activeColor)
  const svg = renderFurnitureMarkup(product?.cutoutShape || 'sofa-classic', palette)
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
