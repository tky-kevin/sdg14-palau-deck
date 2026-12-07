import json, math, sys

src, dst = sys.argv[1], sys.argv[2]
tol = 0.01  # degrees, ~1.1 km

def rdp(pts, eps):
    if len(pts) < 3:
        return pts
    ax, ay = pts[0]; bx, by = pts[-1]
    dx, dy = bx - ax, by - ay
    norm = math.hypot(dx, dy)
    worst, idx = -1, 0
    for i in range(1, len(pts) - 1):
        px, py = pts[i]
        if norm == 0:
            d = math.hypot(px - ax, py - ay)
        else:
            d = abs(dy * px - dx * py + bx * ay - by * ax) / norm
        if d > worst:
            worst, idx = d, i
    if worst > eps:
        return rdp(pts[: idx + 1], eps)[:-1] + rdp(pts[idx:], eps)
    return [pts[0], pts[-1]]

data = json.load(open(src, encoding="utf-8"))
feat = data["features"][0]
props = feat.get("properties", {})
geom = feat["geometry"]
polys = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
out, n_in, n_out = [], 0, 0
for poly in polys:
    rings = []
    for ring in poly:
        n_in += len(ring)
        simp = rdp([list(p) for p in ring], tol)
        if len(simp) < 4:
            continue
        simp = [[round(x, 4), round(y, 4)] for x, y in simp]
        if simp[0] != simp[-1]:
            simp.append(simp[0])
        n_out += len(simp)
        rings.append(simp)
    if rings:
        out.append(rings)

result = {"type": "Feature", "properties": {k: props.get(k) for k in ("mrgid", "geoname", "pol_type", "area_km2")},
          "geometry": {"type": "MultiPolygon", "coordinates": out}}
json.dump(result, open(dst, "w", encoding="utf-8"), ensure_ascii=False)
xs = [p[0] for r in out for ring in r for p in ring]
ys = [p[1] for r in out for ring in r for p in ring]
print("props:", result["properties"])
print(f"points {n_in} -> {n_out}; bbox lon [{min(xs)}, {max(xs)}] lat [{min(ys)}, {max(ys)}]")