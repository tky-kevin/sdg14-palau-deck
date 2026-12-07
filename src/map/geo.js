import { feature } from 'topojson-client'
import { geoCentroid, geoDistance, geoCircle, geoArea, geoBounds } from 'd3-geo'
import world from './data/countries-50m.json'
import world110 from './data/countries-110m.json'
import eez from './data/palau-eez.json'
import palauLandData from './data/palau-land.json'

export const PALAU = [134.58, 7.5]
const D2R = Math.PI / 180
const R2D = 180 / Math.PI

function bearing(from, to) {
  const [l1, p1] = [from[0] * D2R, from[1] * D2R]
  const [l2, p2] = [to[0] * D2R, to[1] * D2R]
  const dl = l2 - l1
  return Math.atan2(
    Math.sin(dl) * Math.cos(p2),
    Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl),
  )
}

function destination(from, brng, distRad) {
  const [l1, p1] = [from[0] * D2R, from[1] * D2R]
  const p2 = Math.asin(
    Math.sin(p1) * Math.cos(distRad) + Math.cos(p1) * Math.sin(distRad) * Math.cos(brng),
  )
  const l2 =
    l1 +
    Math.atan2(
      Math.sin(brng) * Math.sin(distRad) * Math.cos(p1),
      Math.cos(distRad) - Math.sin(p1) * Math.sin(p2),
    )
  return [l2 * R2D, p2 * R2D]
}

function relocateRing(ring, from, to) {
  return ring.map((pt) => destination(to, bearing(from, pt), geoDistance(from, pt)))
}

function rdp(pts, eps) {
  if (pts.length < 3) return pts
  const [ax, ay] = pts[0]
  const [bx, by] = pts[pts.length - 1]
  const dx = bx - ax
  const dy = by - ay
  const norm = Math.hypot(dx, dy)
  let worst = -1
  let idx = 0
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i]
    const d = norm === 0
      ? Math.hypot(px - ax, py - ay)
      : Math.abs(dy * px - dx * py + bx * ay - by * ax) / norm
    if (d > worst) { worst = d; idx = i }
  }
  if (worst > eps) {
    return [...rdp(pts.slice(0, idx + 1), eps).slice(0, -1), ...rdp(pts.slice(idx), eps)]
  }
  return [pts[0], pts[pts.length - 1]]
}

function decimateFeature(feat, eps = 0.04) {
  const g = feat.geometry
  if (!g) return feat
  const clean = (ring) => {
    const out = rdp(ring, eps)
    return out.length >= 4 ? out : ring
  }
  if (g.type === 'Polygon') g.coordinates = g.coordinates.map(clean)
  else if (g.type === 'MultiPolygon') g.coordinates = g.coordinates.map((poly) => poly.map(clean))
  return feat
}

export async function loadGeo() {
  const countries = feature(world, world.objects.countries)

  // 三級細節：全球用粗模、區域用中模、深縮放只畫鄰近國家，帛琉陸地保留原始精度
  const mkFeature = (f, eps) => {
    const clone = JSON.parse(JSON.stringify(f))
    if (String(clone.id) !== '585') decimateFeature(clone, eps)
    return clone
  }
  const coarse = feature(world110, world110.objects.countries)
  const fine = { type: 'FeatureCollection', features: countries.features.map((f) => mkFeature(f, 0.1)) }
  const nearby = {
    type: 'FeatureCollection',
    features: fine.features.filter((f) => {
      if (String(f.id) === '585') return false // 帛琉陸地另用高解析圖層繪製
      const [[w, s], [e, n]] = geoBounds(f)
      return e > 118 && w < 144 && n > -3 && s < 26
    }),
  }
  // 50m 國界資料裡整個帛琉只有 2 個多邊形，特寫時看不出群島；陸地改用 GADM 的詳細輪廓（161 個島）
  const palauLand = palauLandData
  const taiwanLand = countries.features.find((f) => String(f.id) === '158')

  const franceFeat = countries.features.find((f) => String(f.id) === '250')
  let metro = null
  if (franceFeat) {
    const polys =
      franceFeat.geometry.type === 'MultiPolygon'
        ? franceFeat.geometry.coordinates
        : [franceFeat.geometry.coordinates]
    metro = polys
      .filter((p) => {
        const c = geoCentroid({ type: 'Polygon', coordinates: p })
        return c[0] > -6 && c[0] < 10 && c[1] > 40 && c[1] < 52
      })
      .sort((a, b) => geoArea({ type: 'Polygon', coordinates: b }) - geoArea({ type: 'Polygon', coordinates: a }))[0]
  }
  const eezCenter = geoCentroid(eez)
  let franceRelocated = null
  if (metro) {
    const fc = geoCentroid({ type: 'Polygon', coordinates: metro })
    franceRelocated = {
      type: 'Polygon',
      coordinates: metro.map((ring) => relocateRing(ring, fc, eezCenter)),
    }
  }

  // 示意分區：以島群為圓心、依面積比例換算半徑的球面圓（非精確法定界線）
  const radiusFor = (frac) => Math.sqrt((frac * 629000) / Math.PI) / 111.19
  const circle = (r) => geoCircle().center(PALAU).radius(r).precision(1)()
  const zones = {
    dfz20: circle(radiusFor(0.2)),
    dfz50: circle(radiusFor(0.5)),
    core30: circle(radiusFor(0.3)),
  }

  // 把 FeatureCollection 攤平成逐島多邊形，每個預算一個球面包圍圓，供渲染時逐島剔除畫面外的陸地
  const flattenPolys = (fc) => {
    const out = []
    for (const f of fc.features) {
      if (!f.geometry) continue
      const g = f.geometry
      const ps = g.type === 'MultiPolygon'
        ? g.coordinates.map((c) => ({ type: 'Polygon', coordinates: c }))
        : [g]
      for (const p of ps) {
        const c = geoCentroid(p)
        const [[w, s], [e, n]] = geoBounds(p)
        let r = 0
        for (const q of [[w, s], [w, n], [e, s], [e, n]]) {
          const d = geoDistance(c, q)
          if (d > r) r = d
        }
        out.push({ p, c, r: r + 0.002 })
      }
    }
    return out
  }

  const polys = eez.geometry.coordinates
  let outer = polys[0][0]
  for (const p of polys) if (p[0].length > outer.length) outer = p[0]

  const coarsePolys = flattenPolys(coarse)
  const finePolys = flattenPolys(fine)
  const nearbyPolys = flattenPolys(nearby)

  return {
    coarse, fine, nearby, coarsePolys, finePolys, nearbyPolys,
    palauLand, taiwanLand, eez, eezOuter: outer, eezCenter, franceRelocated, zones,
  }
}