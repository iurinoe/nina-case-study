#!/usr/bin/env python3
"""Builds site/data.js from the anonymized workflows and docs/map.json.

Usage (from the repo root):  python3 tools/build_data.py
Only the standard library is used. The output is a single JS file so the site
works by double-clicking site/index.html (no server needed).
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        return json.load(f)


def short_params(node):
    """Readable, compact view of the node parameters (no giant strings)."""
    p = node.get("parameters", {})
    out = {}
    for k, v in p.items():
        if k in ("jsCode",):
            continue
        if k == "options" and isinstance(v, dict) and "systemMessage" in v:
            v = {a: b for a, b in v.items() if a != "systemMessage"}
        if isinstance(v, str) and len(v) > 600:
            v = v[:600] + " ..."
        out[k] = v
    s = json.dumps(out, ensure_ascii=False, indent=1)
    return s if len(s) < 4000 else s[:4000] + "\n..."


def graph(wf, slug_to_title=None):
    nodes, names = [], {}
    for i, n in enumerate(wf["nodes"]):
        t = n["type"].split(".")[-1]
        d = {
            "id": i,
            "name": n["name"],
            "type": t,
            "x": n["position"][0],
            "y": n["position"][1],
            "params": short_params(n),
        }
        p = n.get("parameters", {})
        if t == "code":
            d["code"] = p.get("jsCode", "")
        if t == "agent":
            d["prompt"] = (p.get("options") or {}).get("systemMessage", "")
            d["input"] = p.get("text", "")
        if t == "lmChatOpenAi":
            m = (p.get("model") or {}).get("value", "")
            d["model"] = m
            d["effort"] = (p.get("options") or {}).get("reasoningEffort", "")
        if t in ("toolWorkflow", "executeWorkflow"):
            wid = p.get("workflowId") or {}
            d["tool"] = wid.get("__slug") if isinstance(wid, dict) else None
            d["toolDescription"] = p.get("description", "")
        nodes.append(d)
        names[n["name"]] = i
    edges = []
    for src, conns in wf.get("connections", {}).items():
        for typ, outs in conns.items():
            for idx, group in enumerate(outs):
                for x in group or []:
                    if src in names and x["node"] in names:
                        edges.append([names[src], names[x["node"]], typ, idx])
    return {"nodes": nodes, "edges": edges}


def main():
    m = load("docs/map.json")
    brain_wf = load("workflows/nina-brain.json")
    brain = graph(brain_wf)
    by_name = {n["name"]: n for n in brain["nodes"]}

    # which agents use which tool workflow
    agent_of_tool = {}
    for src, conns in brain_wf["connections"].items():
        for outs in conns.get("ai_tool", []):
            for x in outs or []:
                n = by_name.get(src)
                if n and n.get("tool"):
                    agent_of_tool.setdefault(n["tool"], set()).add(x["node"])
    # tool nodes (as seen by the agent) per tool workflow
    toolnodes = {}
    for n in brain["nodes"]:
        if n.get("tool"):
            toolnodes.setdefault(n["tool"], []).append(n["name"])

    card_of_agent = {}
    for c in m["cards"]:
        if c.get("agentKey"):
            card_of_agent[c["agentKey"]] = c["id"]
        c["tools"] = []
    cards = {c["id"]: c for c in m["cards"]}

    tools = {}
    tool_dir = os.path.join(ROOT, "workflows", "tools")
    for fn in sorted(os.listdir(tool_dir)):
        if not fn.endswith(".json"):
            continue
        slug = fn[:-5]
        wf = load(f"workflows/tools/{fn}")
        meta = m["tools"].get(slug, {"col": 5, "row": 9, "title": slug, "apis": [], "summary": "", "kind": "api"})
        used = sorted(card_of_agent[a] for a in agent_of_tool.get(slug, []) if a in card_of_agent)
        tools[slug] = dict(meta, slug=slug, usedBy=used, toolNodes=toolnodes.get(slug, []), graph=graph(wf))
        for cid in used:
            cards[cid]["tools"].append(slug)

    # which cards call the sub-workflow directly (media / inactivity)
    for c in m["cards"]:
        t = c.get("tool")
        if t and t in tools:
            tools[t]["usedBy"] = sorted(set(tools[t]["usedBy"] + [c["id"]]))

    for c in m["cards"]:
        c["tools"] = sorted(set(c["tools"]))
        # attach raw node ids for the detail panel
        c["nodeIds"] = [by_name[n]["id"] for n in c["nodes"] if n in by_name]
        missing = [n for n in c["nodes"] if n not in by_name]
        if missing:
            print("WARN card", c["id"], "missing nodes:", missing, file=sys.stderr)

    data = {
        "title": m["title"],
        "intro": m["intro"],
        "stages": m["stages"],
        "cards": m["cards"],
        "brain": brain,
        "tools": tools,
    }
    out = os.path.join(ROOT, "site", "data.js")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        f.write("window.NINA_DATA = ")
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    print("wrote", out, os.path.getsize(out) // 1024, "KB;", len(brain["nodes"]), "nodes,", len(tools), "tools")


if __name__ == "__main__":
    main()
