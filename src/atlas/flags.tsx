import type { ReactNode } from 'react'

export function Flag({ id }: { id: string }) {
  return (
    <svg className="atlas-flag" viewBox="0 0 60 40" aria-hidden="true">
      {draw(id)}
    </svg>
  )
}

function draw(id: string): ReactNode {
  switch (id) {
    case 'us':
      return <UnitedStates />
    case 'gb':
    case 'au':
    case 'nz':
      return id === 'gb' ? <Union /> : <Oceanic id={id} />
    case 'ca':
      return <Canada />
    case 'br':
      return <Brazil />
    case 'mx':
      return bands(['#006847', '#fff', '#ce1126'], 'v')
    case 'tr':
      return <Turkey />
    case 'jp':
      return (
        <>
          <rect width="60" height="40" fill="#fff" />
          <circle cx="30" cy="20" r="10" fill="#bc002d" />
        </>
      )
    case 'kr':
      return <Korea />
    case 'ph':
      return <Philippines />
    case 'in':
      return <India />
    case 'ch':
      return (
        <>
          <rect width="60" height="40" fill="#d52b1e" />
          <rect x="25" y="8" width="10" height="24" fill="#fff" />
          <rect x="16" y="15" width="28" height="10" fill="#fff" />
        </>
      )
    case 'se':
      return nordic('#006aa7', '#fecc00')
    case 'fi':
      return nordic('#fff', '#003580')
    case 'dk':
      return nordic('#c60c30', '#fff')
    case 'no':
      return nordic('#ba0c2f', '#00205b', '#fff')
    case 'is':
      return nordic('#02529c', '#dc1e35', '#fff')
    case 'gr':
      return <Greece />
    case 'cn':
      return <China />
    case 'za':
      return <SouthAfrica />
    case 'ae':
      return <Emirates />
    case 'il':
      return <Israel />
    case 'sa':
      return (
        <>
          <rect width="60" height="40" fill="#006c35" />
          <rect x="12" y="24" width="36" height="2" fill="#fff" />
        </>
      )
    case 'ke':
      return bands(['#000', '#fff', '#bb0000', '#fff', '#006600'], 'h', [6, 1, 6, 1, 6])
    case 'cl':
      return <Chile />
    case 'cz':
      return <Czechia />
    case 'my':
      return <Malaysia />
    case 'sg':
      return <Singapore />
    case 'ma':
      return (
        <>
          <rect width="60" height="40" fill="#c1272d" />
          <polygon points={star(30, 20, 8)} fill="none" stroke="#006233" strokeWidth="1.4" />
        </>
      )
    case 'eg':
      return (
        <>
          {bands(['#ce1126', '#fff', '#000'], 'h')}
          <circle cx="30" cy="20" r="3" fill="none" stroke="#c09300" strokeWidth="1.2" />
        </>
      )
    case 'es':
      return bands(['#aa151b', '#f1bf00', '#aa151b'], 'h', [1, 2, 1])
    case 'ar':
      return (
        <>
          {bands(['#74acdf', '#fff', '#74acdf'], 'h')}
          <circle cx="30" cy="20" r="3.2" fill="#f6b40e" />
        </>
      )
    case 'co':
      return bands(['#fcd116', '#003893', '#ce1126'], 'h', [2, 1, 1])
    case 'th':
      return bands(['#a51931', '#f4f5f8', '#2d2a4a', '#f4f5f8', '#a51931'], 'h', [1, 1, 2, 1, 1])
    case 'de':
      return bands(['#000', '#dd0000', '#ffce00'], 'h')
    case 'fr':
      return bands(['#0055a4', '#fff', '#ef4135'], 'v')
    case 'it':
      return bands(['#009246', '#fff', '#ce2b37'], 'v')
    case 'be':
      return bands(['#000', '#fdda24', '#ef3340'], 'v')
    case 'ie':
      return bands(['#169b62', '#fff', '#ff883e'], 'v')
    case 'ng':
      return bands(['#008751', '#fff', '#008751'], 'v')
    case 'ro':
      return bands(['#002b7f', '#fcd116', '#ce1126'], 'v')
    case 'pe':
      return bands(['#d91023', '#fff', '#d91023'], 'v')
    case 'at':
      return bands(['#ed2939', '#fff', '#ed2939'], 'h')
    case 'id':
      return bands(['#ce1126', '#fff'], 'h')
    case 'pl':
      return bands(['#fff', '#dc143c'], 'h')
    case 'ua':
      return bands(['#005bbb', '#ffd500'], 'h')
    case 'nl':
      return bands(['#ae1c28', '#fff', '#21468b'], 'h')
    case 'pt':
      return (
        <>
          <rect width="60" height="40" fill="#ff0000" />
          <rect width="22" height="40" fill="#006600" />
          <circle cx="22" cy="20" r="6" fill="#ffcc00" />
        </>
      )
    case 'vn':
      return (
        <>
          <rect width="60" height="40" fill="#da251d" />
          <polygon points={star(30, 20, 8)} fill="#ff0" />
        </>
      )
    default:
      return <rect width="60" height="40" fill="#1d2740" />
  }
}

function bands(colors: string[], dir: 'h' | 'v', flex?: number[]) {
  const parts = flex ?? colors.map(() => 1)
  const total = parts.reduce((sum, part) => sum + part, 0)
  const span = dir === 'h' ? 40 : 60
  let cursor = 0
  return colors.map((color, index) => {
    const size = (span * parts[index]) / total
    const props = dir === 'h' ? { x: 0, y: cursor, width: 60, height: size + 0.25 } : { x: cursor, y: 0, width: size + 0.25, height: 40 }
    cursor += size
    return <rect key={`${color}-${index}`} {...props} fill={color} />
  })
}

function nordic(bg: string, cross: string, outline?: string) {
  return (
    <>
      <rect width="60" height="40" fill={bg} />
      {outline ? <rect x="13" width="14" height="40" fill={outline} /> : null}
      {outline ? <rect y="13" width="60" height="14" fill={outline} /> : null}
      <rect x="16" width="8" height="40" fill={cross} />
      <rect y="16" width="60" height="8" fill={cross} />
    </>
  )
}

function star(cx: number, cy: number, radius: number, turn = -Math.PI / 2): string {
  const points: string[] = []
  for (let i = 0; i < 10; i += 1) {
    const dist = i % 2 === 0 ? radius : radius * 0.4
    const angle = turn + (i * Math.PI) / 5
    points.push(`${cx + Math.cos(angle) * dist},${cy + Math.sin(angle) * dist}`)
  }
  return points.join(' ')
}

function Union() {
  return (
    <>
      <rect width="60" height="40" fill="#012169" />
      <path d="M0 0 L60 40 M60 0 L0 40" stroke="#fff" strokeWidth="8" />
      <path d="M0 0 L60 40" stroke="#c8102e" strokeWidth="3" />
      <path d="M60 0 L0 40" stroke="#c8102e" strokeWidth="3" />
      <path d="M30 0 V40 M0 20 H60" stroke="#fff" strokeWidth="13" />
      <path d="M30 0 V40 M0 20 H60" stroke="#c8102e" strokeWidth="7" />
    </>
  )
}

function UnitedStates() {
  const stripes = Array.from({ length: 13 }, (_, index) => (
    <rect key={index} y={(index * 40) / 13} width="60" height={40 / 13 + 0.2} fill={index % 2 ? '#fff' : '#b22234'} />
  ))
  const stars = [
    [4, 3], [10, 3], [16, 3], [22, 3],
    [7, 7], [13, 7], [19, 7],
    [4, 11], [10, 11], [16, 11], [22, 11],
    [7, 15], [13, 15], [19, 15],
  ]
  return (
    <>
      {stripes}
      <rect width="26" height="21.5" fill="#3c3b6e" />
      {stars.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="0.9" fill="#fff" />
      ))}
    </>
  )
}

function Canada() {
  return (
    <>
      <rect width="60" height="40" fill="#fff" />
      <rect width="15" height="40" fill="#d52b1e" />
      <rect x="45" width="15" height="40" fill="#d52b1e" />
      <path d="M30 7 L33.2 16 L41 15 L35.4 21 L39.5 28 L32.2 25 L33.4 34 L30 28.5 L26.6 34 L27.8 25 L20.5 28 L24.6 21 L19 15 L26.8 16 Z" fill="#d52b1e" />
    </>
  )
}

function Brazil() {
  return (
    <>
      <rect width="60" height="40" fill="#009c3b" />
      <polygon points="30,4 54,20 30,36 6,20" fill="#ffdf00" />
      <circle cx="30" cy="20" r="8" fill="#002776" />
    </>
  )
}

function Turkey() {
  return (
    <>
      <rect width="60" height="40" fill="#e30a17" />
      <circle cx="24" cy="20" r="8" fill="#fff" />
      <circle cx="27" cy="20" r="6.4" fill="#e30a17" />
      <polygon points={star(36, 20, 4.2)} fill="#fff" />
    </>
  )
}

function Korea() {
  return (
    <>
      <rect width="60" height="40" fill="#fff" />
      <path d="M22 20 a8 8 0 0 1 16 0 a4 4 0 0 1 -8 0 a4 4 0 0 0 -8 0" fill="#cd2e3a" />
      <path d="M38 20 a8 8 0 0 1 -16 0 a4 4 0 0 1 8 0 a4 4 0 0 0 8 0" fill="#0047a0" />
      <rect x="8" y="8" width="8" height="2" fill="#000" />
      <rect x="44" y="8" width="8" height="2" fill="#000" />
      <rect x="8" y="30" width="8" height="2" fill="#000" />
      <rect x="44" y="30" width="8" height="2" fill="#000" />
    </>
  )
}

function Philippines() {
  return (
    <>
      <rect width="60" height="20" fill="#0038a8" />
      <rect y="20" width="60" height="20" fill="#ce1126" />
      <polygon points="0,0 28,20 0,40" fill="#fff" />
      <circle cx="11" cy="20" r="4" fill="#fcd116" />
    </>
  )
}

function India() {
  return (
    <>
      {bands(['#ff9933', '#fff', '#138808'], 'h')}
      <circle cx="30" cy="20" r="4" fill="none" stroke="#000080" strokeWidth="1" />
    </>
  )
}

function Greece() {
  const stripes = Array.from({ length: 9 }, (_, index) => (
    <rect key={index} y={(index * 40) / 9} width="60" height={40 / 9 + 0.15} fill={index % 2 ? '#fff' : '#0d5eaf'} />
  ))
  return (
    <>
      {stripes}
      <rect width="22" height={40 / 9 * 5} fill="#0d5eaf" />
      <rect x="9" width="4" height={40 / 9 * 5} fill="#fff" />
      <rect y={40 / 9 * 2} width="22" height="4" fill="#fff" />
    </>
  )
}

function China() {
  return (
    <>
      <rect width="60" height="40" fill="#de2910" />
      <polygon points={star(14, 12, 5)} fill="#ffde00" />
      <polygon points={star(24, 6, 1.8)} fill="#ffde00" />
      <polygon points={star(28, 10, 1.8)} fill="#ffde00" />
      <polygon points={star(28, 16, 1.8)} fill="#ffde00" />
      <polygon points={star(24, 20, 1.8)} fill="#ffde00" />
    </>
  )
}

function SouthAfrica() {
  return (
    <>
      <rect width="60" height="20" fill="#de3831" />
      <rect y="20" width="60" height="20" fill="#002395" />
      <polygon points="0,0 32,20 0,40" fill="#007a4d" />
      <polygon points="0,0 36,20 0,40" fill="none" stroke="#ffb612" strokeWidth="4" />
      <polygon points="0,6 24,20 0,34" fill="#000" />
    </>
  )
}

function Emirates() {
  return (
    <>
      <rect width="60" height="13.4" fill="#00732f" />
      <rect y="13.3" width="60" height="13.4" fill="#fff" />
      <rect y="26.6" width="60" height="13.4" fill="#000" />
      <rect width="16" height="40" fill="#ff0000" />
    </>
  )
}

function Israel() {
  return (
    <>
      <rect width="60" height="40" fill="#fff" />
      <rect y="6" width="60" height="5" fill="#0038b8" />
      <rect y="29" width="60" height="5" fill="#0038b8" />
      <polygon points={star(30, 20, 6)} fill="none" stroke="#0038b8" strokeWidth="1.3" />
    </>
  )
}

function Chile() {
  return (
    <>
      <rect width="60" height="20" fill="#fff" />
      <rect y="20" width="60" height="20" fill="#d52b1e" />
      <rect width="20" height="20" fill="#0039a6" />
      <polygon points={star(10, 10, 4)} fill="#fff" />
    </>
  )
}

function Czechia() {
  return (
    <>
      {bands(['#fff', '#d7141a'], 'h')}
      <polygon points="0,0 28,20 0,40" fill="#11457e" />
    </>
  )
}

function Malaysia() {
  const stripes = Array.from({ length: 14 }, (_, index) => (
    <rect key={index} y={(index * 40) / 14} width="60" height={40 / 14 + 0.2} fill={index % 2 ? '#fff' : '#cc0001'} />
  ))
  return (
    <>
      {stripes}
      <rect width="28" height="22" fill="#010066" />
      <circle cx="12" cy="11" r="5" fill="#fc0" />
      <circle cx="14" cy="10" r="4" fill="#010066" />
    </>
  )
}

function Singapore() {
  return (
    <>
      {bands(['#ef3340', '#fff'], 'h')}
      <circle cx="16" cy="10" r="5" fill="#fff" />
      <circle cx="18" cy="10" r="4" fill="#ef3340" />
    </>
  )
}

function Oceanic({ id }: { id: 'au' | 'nz' }) {
  return (
    <>
      <rect width="60" height="40" fill="#012169" />
      <g transform="scale(0.42)">{Union()}</g>
      {id === 'au' ? (
        <>
          <circle cx="44" cy="30" r="1.5" fill="#fff" />
          <circle cx="50" cy="16" r="1.3" fill="#fff" />
          <circle cx="32" cy="22" r="1.2" fill="#fff" />
          <circle cx="46" cy="22" r="2" fill="#fff" />
        </>
      ) : (
        <>
          <circle cx="46" cy="12" r="1.6" fill="#fff" />
          <circle cx="50" cy="28" r="1.5" fill="#fff" />
          <circle cx="34" cy="30" r="1.4" fill="#fff" />
        </>
      )}
    </>
  )
}
