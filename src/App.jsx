import { useEffect, useState } from "react";
import problems from "./data/problems";
import Visualizer from "./components/Visualizer";

const empty = { status: {}, notes: {}, recent: [], mine: [] };
const load = () => { try { return { ...empty, ...JSON.parse(localStorage.getItem("dsa-vision")) }; } catch { return empty; } };
const growth = [["O(1)", () => 1], ["O(log n)", n => Math.log2(n)], ["O(n)", n => n], ["O(n log n)", n => n * Math.log2(n)], ["O(n²)", n => n * n], ["O(2ⁿ)", n => 2 ** n]];
const colors = ["#94a3b8", "#38bdf8", "#34d399", "#a78bfa", "#fbbf24", "#fb7185"];

export default function App() {
  const [data, setData] = useState(load), [view, setView] = useState("Dashboard"), [id, setId] = useState("two-sum");
  const [form, setForm] = useState({ t: "", code: "" }), [msg, setMsg] = useState("");
  useEffect(() => { try { localStorage.setItem("dsa-vision", JSON.stringify(data)); } catch {} }, [data]);
  const update = (key, pid, v) => setData(d => ({ ...d, [key]: { ...d[key], [pid]: v } }));
  const open = pid => { setId(pid); setView("Visualize"); setData(d => ({ ...d, recent: [pid, ...d.recent.filter(x => x !== pid)].slice(0, 5) })); };
  const list = items => <div className="divide-y divide-slate-800">{items.map(p => (
    <button key={p.id} onClick={() => open(p.id)} className="flex w-full justify-between gap-4 py-2 text-left hover:text-violet-300">
      <span>{p.title}</span><span className="text-sm text-slate-500">{data.status[p.id] === "revise" ? "Needs revision" : data.status[p.id] ? "Understood" : p.pattern}</span>
    </button>))}</div>;
  const submit = () => {
    const t = form.t.trim(); if (!t) return setMsg("Add a title or paste the problem first.");
    const hit = [...problems].sort((a, b) => b.title.length - a.title.length).find(p => t.split("\n")[0].toLowerCase().includes(p.title.toLowerCase()));
    if (hit) { setMsg(""); return open(hit.id); }
    setData(d => ({ ...d, mine: [{ ...form, key: Date.now() }, ...d.mine] })); setForm({ t: "", code: "" });
    setMsg("Saved to My problems. No trace exists for this one yet.");
  };
  return (
    <div className="min-h-screen md:flex">
      <nav className="flex flex-wrap gap-1 border-slate-800 p-4 md:w-48 md:flex-col md:border-r">
        <b className="mr-3 text-lg text-violet-300 md:mb-4">DSA Vision</b>
        {["Dashboard", "Visualize", "Complexity", "My problems"].map(v => (
          <button key={v} onClick={() => setView(v)} className={`rounded px-3 py-2 text-left text-sm ${view === v ? "bg-violet-600/30" : ""}`}>{v}</button>))}
      </nav>
      <main className="min-w-0 flex-1 p-4 md:p-8">
        {view === "Dashboard" && <div className="max-w-3xl space-y-6">
          <h1 className="text-3xl font-semibold">What do you want to understand?</h1>
          <textarea className="field h-32" placeholder="Problem title on the first line, then the statement and sample input" value={form.t} onChange={e => setForm({ ...form, t: e.target.value })} />
          <textarea className="field h-28 font-mono" placeholder="Your Java solution (optional)" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} />
          <button className="btn bg-violet-600" onClick={submit}>Open or save problem</button>
          <p role="status" className="text-amber-300">{msg}</p>
          <p>{Object.values(data.status).filter(s => s === "understood").length} of {problems.length} examples understood</p>
          {data.recent.length > 0 && <><h2 className="font-semibold">Recently visualized</h2>{list(data.recent.map(r => problems.find(p => p.id === r)).filter(Boolean))}</>}
          <h2 className="font-semibold">All examples</h2>{list(problems)}
        </div>}
        {view === "Visualize" && <><select aria-label="Problem" className="field mb-4 !w-auto" value={id} onChange={e => open(e.target.value)}>
          {problems.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select>
          <Visualizer key={id} p={problems.find(p => p.id === id)} data={data} update={update} /></>}
        {view === "Complexity" && <div className="max-w-2xl space-y-4">
          <h1 className="text-2xl font-semibold">How work grows as n grows</h1>
          <svg viewBox="0 0 400 240" className="w-full border-b border-l border-slate-600">
            {growth.map(([name, g], i) => <polyline key={name} fill="none" stroke={colors[i]} strokeWidth="2"
              points={Array.from({ length: 77 }, (_, j) => 1 + j / 4).map(n => [n, g(n)]).filter(([, y]) => y <= 100).map(([n, y]) => `${n * 20},${238 - y * 2.35}`).join(" ")} />)}
          </svg>
          <p className="flex flex-wrap gap-4">{growth.map(([n], i) => <span key={n} style={{ color: colors[i] }}>{n}</span>)}</p>
          <p>n runs from 1 to 20. O(1): fixed work. O(log n): halve each time. O(n): one pass. O(n log n): efficient sorting. O(n²): every pair. O(2ⁿ): every subset.</p>
        </div>}
        {view === "My problems" && <div className="max-w-3xl space-y-4">
          <h1 className="text-2xl font-semibold">My problems</h1>
          {!data.mine.length && <p>Nothing saved yet. Paste a problem on the dashboard.</p>}
          {data.mine.map(m => <details key={m.key} className="border-b border-slate-800 pb-2"><summary>{m.t.split("\n")[0]}</summary>
            <pre className="whitespace-pre-wrap text-sm">{m.t}{"\n\n"}{m.code}</pre>
            <button className="btn" onClick={() => setData(d => ({ ...d, mine: d.mine.filter(x => x.key !== m.key) }))}>Delete</button></details>)}
        </div>}
      </main>
    </div>
  );
}
