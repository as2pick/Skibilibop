import json, os, ijson

def arrondir(c):  # 2D, précision d'environ 1 m : fichiers plus légers
    if isinstance(c[0], (int, float)):
        return [round(c[0], 5), round(c[1], 5)]
    return [arrondir(x) for x in c]

def points(c):
    if isinstance(c[0], (int, float)):
        yield c
    else:
        for x in c:
            yield from points(x)

os.makedirs("assets/ski", exist_ok=True)
for source, sortie in (("runs", "runs"), ("lifts", "lifts"), ("ski_areas", "stations")):
    res = []
    with open(f"{source}.geojson", "rb") as f:
        for x in ijson.items(f, "features.item", use_float=True):
            p, g = x["properties"], x["geometry"]
            if not any(l.get("iso3166_1Alpha2") == "FR" for l in p.get("places", [])):
                continue
            if source == "runs" and "downhill" not in p.get("uses", []):
                continue
            if source != "runs" and p.get("status") != "operating":
                continue
            if source == "ski_areas":
                if "downhill" not in p.get("activities", []):
                    continue
                pts = list(points(g["coordinates"]))  # un point par station
                g = {"type": "Point", "coordinates": [sum(v) / len(pts) for v in list(zip(*pts))[:2]]}
            g["coordinates"] = arrondir(g["coordinates"])
            res.append({"type": "Feature", "geometry": g,
                        "properties": {k: p.get(k) for k in ("name", "difficulty", "liftType")}})
    with open(f"assets/ski/{sortie}.geojson", "w", encoding="utf-8") as out:
        json.dump({"type": "FeatureCollection", "features": res}, out, separators=(",", ":"))
    print(sortie, len(res))