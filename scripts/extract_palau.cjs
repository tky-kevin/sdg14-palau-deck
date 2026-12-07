// 從 Natural Earth 1:10m 世界國界 GeoJSON 抽出帛琉單一圖層
// 用法：node scripts/extract_palau.cjs <來源 .geojson> <輸出 .json>
const fs = require('fs')

const [src, out] = process.argv.slice(2)
if (!src || !out) {
  console.error('usage: node extract_palau.cjs <in.geojson> <out.json>')
  process.exit(1)
}

const geo = JSON.parse(fs.readFileSync(src, 'utf8'))
const f = geo.features.find(
  (x) => x.properties?.ADM0_A3 === 'PLW' || String(x.properties?.ISO_N3) === '585',
)
if (!f) {
  console.error('Palau feature not found')
  process.exit(1)
}

const polys = f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [f.geometry.coordinates]
const pts = polys.reduce((n, p) => n + p[0].length, 0)
console.error(`polygons: ${polys.length}, points: ${pts}`)

const outFeature = {
  type: 'Feature',
  id: '585',
  properties: { name: 'Palau', source: 'Natural Earth 1:10m admin-0 countries' },
  geometry: f.geometry,
}

fs.writeFileSync(out, JSON.stringify(outFeature))
console.error(`written: ${out}`)
