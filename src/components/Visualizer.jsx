import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from "lucide-react";

function parse(p, raw, k) {
  if (p.extra.text) return raw.length && raw.length <= 20 ? { a: [...raw] } : { error: "Enter 1 to 20 characters." };
  const parts = raw.split(",").map(x => x.trim()), a = parts.map(Number);
  if (parts.some(x => x === "") || a.some(Number.isNaN) || a.length > 20) return { error: "Enter up to 20 numbers separated by commas." };
  if (p.extra.sorted) a.sort((x, y) => x - y);
  if (p.id === "max-average" && !(Number.isInteger(+k) && +k >= 1 && +k <= a.length)) return { error: "k must be between 1 and the array length." };
  return { a };
}

export default function Visualizer({ p, data, update }) {
  const [raw, setRaw] = useState(p.arr), [k, setK] = useState(p.extra.k ?? 0);
  const [n, setN] = useState(0), [playing, setPlaying] = useState(false), [speed, setSpeed] = useState(1);
  const input = parse(p, raw, k);
  const steps = useMemo(() => input.a ? p.run([...input.a], Number(k)) : [], [raw, k, p]);
  const f = steps[Math.min(n, steps.length - 1)];
  useEffect(() => {
    if (!playing) return;
    if (n >= steps.length - 1) return setPlaying(false);
    const t = setTimeout(() => setN(n + 1), 1200 / speed);
    return () => clearTimeout(t);
  }, [playing, n, speed, steps.length]);
  const change = set => e => { set(e.target.value); setN(0); setPlaying(false); };
  const go = x => { setPlaying(false); setN(Math.max(0, Math.min(x, steps.length - 1))); };

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr_320px]">
      <section className="space-y-3 text-sm">
        <h1 className="text-2xl font-semibold">{p.title}</h1>
        <p className="text-violet-300">{p.pattern}</p>
        <p>{p.given}</p><p><b>Clue:</b> {p.clues}</p>
        <p><b>Example input:</b> {p.arr}{p.extra.k !== undefined && `, k/target = ${p.extra.k}`}</p>
        <div className="flex flex-wrap gap-2">
          {["understood", "revise"].map(s => (
            <button key={s} className={`btn ${data.status[p.id] === s ? "bg-violet-600" : ""}`}
              onClick={() => update("status", p.id, data.status[p.id] === s ? "" : s)}>
              {s === "revise" ? "Needs revision" : "Understood"}
            </button>))}
        </div>
        <textarea className="field h-32" placeholder="Your notes (saved automatically)"
          value={data.notes[p.id] || ""} onChange={e => update("notes", p.id, e.target.value)} />
      </section>

      <section className="min-w-0 space-y-4">
        <div className="flex gap-2">
          <input aria-label="Input" className="field" value={raw} onChange={change(setRaw)} />
          {p.extra.k !== undefined && <input aria-label="k or target" type="number" className="field !w-24" value={k} onChange={change(setK)} />}
        </div>
        {input.error && <p className="text-rose-400">{input.error}</p>}
        {f && <>
          <div className="flex gap-2 overflow-x-auto pb-2 pt-4">
            {f.arr.map((v, i) => (
              <div key={i} className="w-12 shrink-0 text-center">
                <motion.div animate={{ scale: f.on.includes(i) ? 1.1 : 1 }}
                  className={`grid h-12 place-items-center rounded border-2 ${f.on.includes(i) ? "border-violet-400 bg-violet-500/30" : "border-slate-700"}`}>{v}</motion.div>
                <div className="text-xs text-slate-500">{i}</div>
                <div className="h-16">{Object.entries(f.ptr).filter(([, x]) => x === i).map(([name]) => (
                  <motion.div layoutId={p.id + name} key={name} className="text-xs font-bold text-sky-300">↑ {name}</motion.div>))}</div>
              </div>))}
          </div>
          <div aria-live="polite" className="border-l-4 border-violet-500 pl-4">
            <p className="text-lg">{f.msg}</p><p className="text-slate-400">{f.why}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button className="btn" onClick={() => go(n - 1)} disabled={n === 0}><SkipBack size={14} />Previous</button>
            <button className="btn" onClick={() => { if (n >= steps.length - 1) setN(0); setPlaying(!playing); }}>
              {playing ? <><Pause size={14} />Pause</> : <><Play size={14} />Play</>}</button>
            <button className="btn" onClick={() => go(n + 1)} disabled={n >= steps.length - 1}>Next<SkipForward size={14} /></button>
            <button className="btn" onClick={() => go(0)}><RotateCcw size={14} />Reset</button>
            <label className="text-sm">Speed {speed}× <input type="range" min="0.5" max="3" step="0.5" value={speed} onChange={e => setSpeed(+e.target.value)} /></label>
            <span className="text-sm text-slate-400">Step {Math.min(n + 1, steps.length)} of {steps.length}</span>
          </div>
          <pre className="overflow-x-auto rounded-md bg-[#171a23] p-3 text-xs leading-6">
            {p.code.map((c, i) => <div key={i} className={i === f.line ? "bg-violet-600/40" : ""}>{c}</div>)}
          </pre>
        </>}
      </section>

      <section className="space-y-5 text-sm">
        <div><h2 className="font-semibold">Variables</h2>
          {f && Object.entries({ ...f.ptr, ...f.vars }).map(([key, v]) => <p key={key} className="flex justify-between gap-3 border-b border-slate-800 py-1"><span>{key}</span><span className="break-all font-mono">{String(v) || "empty"}</span></p>)}</div>
        <div><h2 className="font-semibold">Approaches</h2>
          <table className="w-full text-left"><thead><tr><th>Approach</th><th>Time</th><th>Space</th></tr></thead>
            <tbody><tr><td>{p.brute[0]}</td><td>{p.brute[1]}</td><td>{p.brute[2]}</td></tr>
              <tr className="text-violet-300"><td>{p.pattern}</td><td>{p.time}</td><td>{p.space}</td></tr></tbody></table></div>
        <div><h2 className="font-semibold">Optimal cases</h2>
          <p>Best {p.cases[0]}, average {p.cases[1]}, worst {p.cases[2]}</p>
          <p className="text-slate-500">Written analysis, not measured from your input. Hash operations are assumed O(1) on average.</p></div>
      </section>
    </div>
  );
}
