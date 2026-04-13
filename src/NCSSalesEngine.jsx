import { useState, useMemo, useCallback } from "react";
import {
  Factory, Shield, Globe, Circle, Hexagon, Square, Minus,
  Package, Ruler, DollarSign, Scissors, Copy, Check,
  Calculator, Info, Zap, BarChart3, Weight, ChevronDown,
  Sparkles, FileText, AlertTriangle
} from "lucide-react";

// ═══════════════════════════════════════════════════════════════════════════════
// NCS SALES ENGINE — Metal & Polymer Bar Quoting Tool
// Theoretical Weight · Wastage Buffer · Cutting Charges
// ═══════════════════════════════════════════════════════════════════════════════

const MATERIALS = {
  special_steel:   { label: { de: "Spezialstahl", en: "Special Steel" }, densityFactor: 1.0, cuttingRate: 0.10, cuttingMin: 5.00, color: "#f97316" },
  stainless_steel: { label: { de: "Edelstahl", en: "Stainless Steel" }, densityFactor: 1.0, cuttingRate: 0.20, cuttingMin: 0, color: "#94a3b8" },
  bronze_brass:    { label: { de: "Bronze & Messing", en: "Bronze & Brass" }, densityFactor: 1.12, cuttingRate: 0.30, cuttingMin: 0, color: "#d97706" },
  supamide:        { label: { de: "Supamide (Polymer)", en: "Supamide (Polymer)" }, densityFactor: 0.145, cuttingRate: 0.30, cuttingMin: 0, color: "#06b6d4", isPolymer: true },
};

const SHAPES = {
  round:  { label: { de: "Rundstab", en: "Round Bar" }, icon: "round", needsID: false },
  hex:    { label: { de: "Sechskantstab", en: "Hex Bar" }, icon: "hex", needsID: false },
  square: { label: { de: "Vierkantstab", en: "Square Bar" }, icon: "square", needsID: false },
  hollow: { label: { de: "Hohlstab", en: "Hollow Bar" }, icon: "hollow", needsID: true },
};

// Supamide price list (Rod — R/kg by OD in mm, sourced from Pontac standard list)
const SUPAMIDE_PRICES = [
  { od: 10, pricePerKg: 198.50 }, { od: 12, pricePerKg: 192.00 }, { od: 16, pricePerKg: 185.00 },
  { od: 20, pricePerKg: 172.50 }, { od: 25, pricePerKg: 162.00 }, { od: 30, pricePerKg: 148.00 },
  { od: 32, pricePerKg: 145.00 }, { od: 35, pricePerKg: 140.00 }, { od: 40, pricePerKg: 132.50 },
  { od: 45, pricePerKg: 126.00 }, { od: 50, pricePerKg: 118.50 }, { od: 55, pricePerKg: 112.00 },
  { od: 60, pricePerKg: 105.00 }, { od: 65, pricePerKg: 98.50 },  { od: 70, pricePerKg: 94.00 },
  { od: 75, pricePerKg: 89.50 },  { od: 80, pricePerKg: 85.00 },  { od: 90, pricePerKg: 78.00 },
  { od: 100, pricePerKg: 72.50 }, { od: 110, pricePerKg: 68.00 }, { od: 120, pricePerKg: 64.00 },
  { od: 130, pricePerKg: 60.50 }, { od: 150, pricePerKg: 55.00 }, { od: 160, pricePerKg: 52.00 },
  { od: 180, pricePerKg: 48.00 }, { od: 200, pricePerKg: 45.00 }, { od: 250, pricePerKg: 40.00 },
  { od: 300, pricePerKg: 36.50 },
];

// Hollow bar chart reference (common sizes OD x ID, weight kg/m)
const HOLLOW_BAR_DATA = [
  { od: 25, id: 12, wpm: 0.236 }, { od: 30, id: 16, wpm: 0.397 }, { od: 32, id: 16, wpm: 0.471 },
  { od: 35, id: 18, wpm: 0.555 }, { od: 38, id: 20, wpm: 0.642 }, { od: 40, id: 20, wpm: 0.740 },
  { od: 42, id: 22, wpm: 0.787 }, { od: 45, id: 25, wpm: 0.863 }, { od: 48, id: 25, wpm: 1.032 },
  { od: 50, id: 25, wpm: 1.155 }, { od: 50, id: 30, wpm: 0.987 }, { od: 55, id: 30, wpm: 1.309 },
  { od: 60, id: 30, wpm: 1.662 }, { od: 60, id: 35, wpm: 1.470 }, { od: 63, id: 32, wpm: 1.818 },
  { od: 65, id: 35, wpm: 1.827 }, { od: 70, id: 35, wpm: 2.201 }, { od: 70, id: 40, wpm: 2.031 },
  { od: 75, id: 40, wpm: 2.376 }, { od: 80, id: 40, wpm: 2.956 }, { od: 80, id: 45, wpm: 2.711 },
  { od: 85, id: 45, wpm: 3.100 }, { od: 90, id: 50, wpm: 3.080 }, { od: 95, id: 50, wpm: 3.554 },
  { od: 100, id: 50, wpm: 4.620 }, { od: 100, id: 60, wpm: 3.941 }, { od: 110, id: 60, wpm: 4.929 },
  { od: 120, id: 60, wpm: 6.649 }, { od: 120, id: 70, wpm: 5.861 }, { od: 130, id: 70, wpm: 7.109 },
  { od: 140, id: 80, wpm: 7.918 }, { od: 150, id: 80, wpm: 9.479 }, { od: 160, id: 90, wpm: 9.983 },
  { od: 180, id: 100, wpm: 12.945 }, { od: 200, id: 120, wpm: 15.746 },
];

const WASTAGE_BUFFER = 0.08;
const VAT_RATE = 0.15;

const T = {
  title:         { de: "NCS Sales Engine", en: "NCS Sales Engine" },
  subtitle:      { de: "Metall- & Polymer-Stab Kalkulator", en: "Metal & Polymer Bar Calculator" },
  material:      { de: "Material", en: "Material" },
  shape:         { de: "Profil", en: "Shape" },
  dimensions:    { de: "Abmessungen", en: "Dimensions" },
  od:            { de: "AD (mm)", en: "OD (mm)" },
  id:            { de: "ID (mm)", en: "ID (mm)" },
  length:        { de: "Länge (mm)", en: "Length (mm)" },
  pricePerKg:    { de: "VK pro kg (R)", en: "Selling Price/kg (R)" },
  qty:           { de: "Stückzahl", en: "Quantity" },
  cuts:          { de: "Schnitte", en: "Cuts" },
  results:       { de: "Angebot", en: "Quote" },
  baseWeight:    { de: "Grundgewicht", en: "Base Weight" },
  billableWeight:{ de: "Berechnungsgewicht (+8%)", en: "Billable Weight (+8%)" },
  cuttingCharge: { de: "Schnittkosten", en: "Cutting Charge" },
  materialCost:  { de: "Materialkosten", en: "Material Cost" },
  subtotal:      { de: "Zwischensumme (exkl. MwSt.)", en: "Subtotal (Excl. VAT)" },
  vat:           { de: "MwSt. (15%)", en: "VAT (15%)" },
  total:         { de: "Gesamt (inkl. MwSt.)", en: "Total (Incl. VAT)" },
  copyQuote:     { de: "Angebot kopieren", en: "Copy Quote" },
  copied:        { de: "Kopiert!", en: "Copied!" },
  perUnit:       { de: "pro Stück", en: "per unit" },
  lookup:        { de: "Preisliste / Nachschlag", en: "Price List / Lookup" },
  closestMatch:  { de: "Nächste Übereinstimmung", en: "Closest Match" },
  noData:        { de: "Bitte Abmessungen eingeben", en: "Please enter dimensions" },
  weightPerM:    { de: "Gewicht/m", en: "Weight/m" },
  suggestedPrice:{ de: "Vorgeschlagener Preis", en: "Suggested Price" },
  legalFooter:   { de: "Alle Preise in ZAR. Gewicht theoretisch.", en: "All prices in ZAR. Weights are theoretical." },
  hollowLookup:  { de: "Hohlstab-Referenz", en: "Hollow Bar Reference" },
  supamideLookup:{ de: "Supamide Preisliste", en: "Supamide Price List" },
  enterDims:     { de: "Abmessungen eingeben für Kalkulation", en: "Enter dimensions to calculate" },
  formulaRef:    { de: "Formel-Referenz", en: "Formula Reference" },
};

const fmtR = (v) => new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
const fmtNum = (v, d = 3) => Number(v).toFixed(d);

function ShapeIcon({ shape, active, size = 20 }) {
  const color = active ? "#f97316" : "#64748b";
  const sw = active ? 2 : 1.5;
  if (shape === "round") return <Circle size={size} color={color} strokeWidth={sw} />;
  if (shape === "hex") return <Hexagon size={size} color={color} strokeWidth={sw} />;
  if (shape === "square") return <Square size={size} color={color} strokeWidth={sw} />;
  // hollow
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="5" />
    </svg>
  );
}

function lookupSupamide(od) {
  if (!od || od <= 0) return null;
  let closest = SUPAMIDE_PRICES[0];
  let minDiff = Math.abs(od - closest.od);
  for (const row of SUPAMIDE_PRICES) {
    const diff = Math.abs(od - row.od);
    if (diff < minDiff) { closest = row; minDiff = diff; }
  }
  return { ...closest, exact: closest.od === od };
}

function lookupHollow(od, id) {
  if (!od || od <= 0) return null;
  let closest = null;
  let minScore = Infinity;
  for (const row of HOLLOW_BAR_DATA) {
    const score = Math.abs(od - row.od) + (id ? Math.abs(id - row.id) : 0);
    if (score < minScore) { closest = row; minScore = score; }
  }
  return closest ? { ...closest, exact: closest.od === od && closest.id === (id || closest.id) } : null;
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
export default function NCSSalesEngine() {
  const [lang, setLang] = useState("en");
  const [material, setMaterial] = useState("special_steel");
  const [shape, setShape] = useState("round");
  const [od, setOd] = useState("");
  const [id_, setId_] = useState("");
  const [length, setLength] = useState("");
  const [pricePerKg, setPricePerKg] = useState("");
  const [qty, setQty] = useState("1");
  const [cuts, setCuts] = useState("1");
  const [copied, setCopied] = useState(false);

  const t = (key) => T[key]?.[lang] || key;
  const mat = MATERIALS[material];
  const shp = SHAPES[shape];
  const isSupamide = material === "supamide";
  const isHollow = shape === "hollow";

  // Supamide lookup for suggested price
  const supamideLookup = useMemo(() => isSupamide ? lookupSupamide(parseFloat(od)) : null, [isSupamide, od]);
  const hollowLookup = useMemo(() => isHollow ? lookupHollow(parseFloat(od), parseFloat(id_)) : null, [isHollow, od, id_]);

  // Effective price per kg
  const effectivePrice = useMemo(() => {
    if (isSupamide && supamideLookup) return supamideLookup.pricePerKg;
    return parseFloat(pricePerKg) || 0;
  }, [isSupamide, supamideLookup, pricePerKg]);

  const calc = useMemo(() => {
    const OD = parseFloat(od) || 0;
    const ID = parseFloat(id_) || 0;
    const L = parseFloat(length) || 0;
    const Q = parseInt(qty) || 1;
    const C = parseInt(cuts) || 1;
    if (OD <= 0 || L <= 0) return null;

    // Weight per metre (kg/m)
    let wpm = 0;
    switch (shape) {
      case "round":  wpm = OD * OD * 0.006165; break;
      case "square":  wpm = OD * OD * 0.00785; break;
      case "hex":    wpm = OD * OD * 0.006798; break;
      case "hollow":  wpm = (OD * OD - ID * ID) * 0.006165; break;
    }

    // Material density adjustment
    if (material === "bronze_brass") wpm *= 1.12;
    if (isSupamide) {
      // Supamide (Nylon 6): density ~1.14 g/cm³ vs steel 7.85 → factor ≈ 0.145
      wpm *= 0.145;
    }

    const lengthM = L / 1000;
    const baseWeightPerPiece = wpm * lengthM;
    const baseWeightTotal = baseWeightPerPiece * Q;

    // +8% wastage buffer
    const billableWeightPerPiece = baseWeightPerPiece * (1 + WASTAGE_BUFFER);
    const billableWeightTotal = billableWeightPerPiece * Q;

    // Cutting charge
    let cuttingPerCut = OD * mat.cuttingRate;
    if (mat.cuttingMin > 0) cuttingPerCut = Math.max(cuttingPerCut, mat.cuttingMin);
    const totalCuts = C * Q;
    const cuttingChargeTotal = cuttingPerCut * totalCuts;

    // Material cost
    const materialCostTotal = billableWeightTotal * effectivePrice;

    const subtotal = materialCostTotal + cuttingChargeTotal;
    const vat = subtotal * VAT_RATE;
    const total = subtotal + vat;

    return {
      wpm, baseWeightPerPiece, baseWeightTotal,
      billableWeightPerPiece, billableWeightTotal,
      cuttingPerCut, totalCuts, cuttingChargeTotal,
      materialCostTotal, effectivePrice,
      subtotal, vat, total,
      OD, ID, L, Q, C,
    };
  }, [od, id_, length, qty, cuts, shape, material, effectivePrice, mat, isSupamide]);

  const handleCopy = useCallback(() => {
    if (!calc) return;
    const lines = [
      `═══ NCS QUOTE ═══`,
      `Material: ${mat.label[lang]}`,
      `Shape: ${shp.label[lang]}`,
      `OD: ${calc.OD}mm${isHollow ? ` / ID: ${calc.ID}mm` : ""} × ${calc.L}mm`,
      `Qty: ${calc.Q} pcs × ${calc.C} cut(s)`,
      ``,
      `Weight/m: ${fmtNum(calc.wpm)} kg/m`,
      `Base Weight: ${fmtNum(calc.baseWeightTotal)} kg`,
      `Billable (+8%): ${fmtNum(calc.billableWeightTotal)} kg`,
      `Price/kg: ${fmtR(calc.effectivePrice)}`,
      ``,
      `Material Cost: ${fmtR(calc.materialCostTotal)}`,
      `Cutting (${calc.totalCuts}×): ${fmtR(calc.cuttingChargeTotal)}`,
      `───────────────`,
      `Subtotal: ${fmtR(calc.subtotal)}`,
      `VAT (15%): ${fmtR(calc.vat)}`,
      `TOTAL: ${fmtR(calc.total)}`,
      ``,
      `NCS Industrial · ${new Date().toLocaleDateString("en-ZA")}`,
    ];
    navigator.clipboard.writeText(lines.join("\n")).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [calc, mat, shp, lang, isHollow]);

  const inputCls = "w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500/70 focus:ring-1 focus:ring-orange-500/30 transition-all text-sm";
  const labelCls = "text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-400 mb-1.5 flex items-center gap-1.5";

  return (
    <div className="min-h-screen text-slate-100" style={{ background: "linear-gradient(165deg,#0a0f1c 0%,#101829 40%,#0d1520 100%)", fontFamily: "'DM Sans',system-ui,sans-serif" }}>
      <style>{`
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
.font-mono{font-family:'JetBrains Mono',ui-monospace,monospace}
.fade-in{animation:fadeIn .5s ease-out forwards;opacity:0}
@keyframes fadeIn{to{opacity:1}}
.slide-up{animation:slideUp .6s cubic-bezier(.16,1,.3,1) forwards;opacity:0;transform:translateY(20px)}
@keyframes slideUp{to{opacity:1;transform:translateY(0)}}
.glow-line{background:linear-gradient(90deg,transparent,#f97316,transparent);height:1px}
.result-row{transition:background .2s}
.result-row:hover{background:rgba(249,115,22,.04)}
input::-webkit-outer-spin-button,input::-webkit-inner-spin-button{-webkit-appearance:none}
input[type=number]{-moz-appearance:textfield}
.mat-chip{transition:all .2s}
.mat-chip:hover{border-color:rgba(249,115,22,.4)}
      `}</style>

      {/* HEADER */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 80% 50% at 20% 0%,rgba(249,115,22,.08),transparent 70%),radial-gradient(ellipse 60% 40% at 80% 0%,rgba(59,130,246,.06),transparent 60%)" }} />
        <div className="max-w-6xl mx-auto px-6 pt-6 pb-8 relative">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20">
                <Factory size={20} className="text-white" />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-semibold">NCS · Industrial Sales</div>
                <div className="text-[9px] uppercase tracking-[0.15em] text-slate-600 flex items-center gap-1 mt-0.5">
                  <Shield size={9} /> Richards Bay · KwaZulu-Natal
                </div>
              </div>
            </div>
            <button onClick={() => setLang(lang === "de" ? "en" : "de")} className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-700/60 bg-slate-800/40 hover:border-orange-500/40 transition-all text-xs font-medium text-slate-400 hover:text-orange-400">
              <Globe size={13} />{lang === "de" ? "EN" : "DE"}
            </button>
          </div>
          <div className="slide-up">
            <h1 className="text-3xl font-bold tracking-tight text-white mb-1">{t("title")}</h1>
            <p className="text-sm text-slate-400 mb-4">{t("subtitle")}</p>
          </div>
          <div className="glow-line w-full mt-2" />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 pb-12 -mt-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* ═══ LEFT — INPUTS ═══ */}
          <div className="lg:col-span-5 space-y-5 fade-in" style={{ animationDelay: "0.15s" }}>

            {/* Material Select */}
            <div className="rounded-xl border border-slate-700/50 bg-slate-900/50 p-5 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-4">
                <Package size={15} className="text-orange-500" />
                <span className="text-xs font-semibold uppercase tracking-widest text-slate-300">{t("material")}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(MATERIALS).map(([key, m]) => {
                  const active = material === key;
                  return (
                    <button key={key} onClick={() => setMaterial(key)} className={`mat-chip p-3 rounded-lg border text-left transition-all ${active ? "border-orange-500/50 bg-orange-500/10 shadow-lg shadow-orange-500/5" : "border-slate-700/40 bg-slate-800/30"}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-3 h-3 rounded-full" style={{ background: m.color }} />
                        <span className={`text-sm font-semibold ${active ? "text-orange-400" : "text-slate-300"}`}>{m.label[lang]}</span>
                      </div>
                      <div className="text-[10px] font-mono text-slate-500">
                        {lang === "de" ? "Schnitt" : "Cut"}: R{m.cuttingRate.toFixed(2)}/mm
                        {m.densityFactor !== 1.0 && !m.isPolymer && ` · ×${m.densityFactor}`}
                        {m.isPolymer && ` · Polymer`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Shape Select */}
            <div className="rounded-xl border border-slate-700/50 bg-slate-900/50 p-5 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-4">
                <Ruler size={15} className="text-orange-500" />
                <span className="text-xs font-semibold uppercase tracking-widest text-slate-300">{t("shape")}</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {Object.entries(SHAPES).map(([key, s]) => {
                  const active = shape === key;
                  return (
                    <button key={key} onClick={() => setShape(key)} className={`flex flex-col items-center gap-2 p-3 rounded-lg border transition-all ${active ? "border-orange-500/50 bg-orange-500/10" : "border-slate-700/40 bg-slate-800/30 hover:border-slate-600"}`}>
                      <ShapeIcon shape={key} active={active} size={24} />
                      <span className={`text-[10px] font-semibold uppercase tracking-wider ${active ? "text-orange-400" : "text-slate-500"}`}>{s.label[lang].split(" ")[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dimensions */}
            <div className="rounded-xl border border-slate-700/50 bg-slate-900/50 p-5 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-4">
                <Ruler size={15} className="text-orange-500" />
                <span className="text-xs font-semibold uppercase tracking-widest text-slate-300">{t("dimensions")}</span>
              </div>

              <div className={`grid ${isHollow ? "grid-cols-3" : "grid-cols-2"} gap-3 mb-3`}>
                <div>
                  <label className={labelCls}><Circle size={10} /> {t("od")}</label>
                  <input type="number" min="0" placeholder="e.g. 80" value={od} onChange={e => setOd(e.target.value)} className={inputCls} />
                </div>
                {isHollow && (
                  <div>
                    <label className={labelCls}><Minus size={10} /> {t("id")}</label>
                    <input type="number" min="0" placeholder="e.g. 40" value={id_} onChange={e => setId_(e.target.value)} className={inputCls} />
                  </div>
                )}
                <div>
                  <label className={labelCls}><Ruler size={10} /> {t("length")}</label>
                  <input type="number" min="0" placeholder="e.g. 1000" value={length} onChange={e => setLength(e.target.value)} className={inputCls} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {!isSupamide && (
                  <div>
                    <label className={labelCls}><DollarSign size={10} /> {t("pricePerKg")}</label>
                    <input type="number" min="0" step="0.01" placeholder="e.g. 42.50" value={pricePerKg} onChange={e => setPricePerKg(e.target.value)} className={inputCls} />
                  </div>
                )}
                <div>
                  <label className={labelCls}><Package size={10} /> {t("qty")}</label>
                  <input type="number" min="1" value={qty} onChange={e => setQty(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}><Scissors size={10} /> {t("cuts")}</label>
                  <input type="number" min="0" value={cuts} onChange={e => setCuts(e.target.value)} className={inputCls} />
                </div>
              </div>

              {isSupamide && supamideLookup && (
                <div className="mt-3 px-3 py-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center gap-2">
                  <Zap size={12} className="text-cyan-400" />
                  <span className="text-[11px] text-cyan-300">
                    {supamideLookup.exact ? "Exact" : "Closest"} match: ⌀{supamideLookup.od}mm → <span className="font-mono font-semibold">{fmtR(supamideLookup.pricePerKg)}/kg</span>
                  </span>
                </div>
              )}
            </div>

            {/* Formula Reference */}
            <div className="rounded-xl border border-slate-700/50 bg-slate-900/50 p-5 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-3">
                <FileText size={15} className="text-slate-500" />
                <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">{t("formulaRef")}</span>
              </div>
              <div className="space-y-1.5 text-[11px] font-mono text-slate-500">
                <div><span className="text-slate-400">Round:</span> OD² × 0.006165</div>
                <div><span className="text-slate-400">Square:</span> Size² × 0.00785</div>
                <div><span className="text-slate-400">Hex:</span> AF² × 0.006798</div>
                <div><span className="text-slate-400">Hollow:</span> (OD² − ID²) × 0.006165</div>
                <div className="pt-1 border-t border-slate-800 text-slate-600">Bronze ×1.12 · Wastage +8% · kg/m</div>
              </div>
            </div>
          </div>

          {/* ═══ RIGHT — RESULTS ═══ */}
          <div className="lg:col-span-7 space-y-5 fade-in" style={{ animationDelay: "0.3s" }}>
            {!calc ? (
              <div className="rounded-xl border border-slate-700/30 bg-slate-900/30 p-16 flex flex-col items-center justify-center text-center">
                <Calculator size={40} className="text-slate-700 mb-4" />
                <p className="text-slate-500 text-sm">{t("enterDims")}</p>
              </div>
            ) : (
              <>
                {/* Config Banner */}
                <div className="rounded-xl border border-orange-500/30 bg-orange-500/5 px-5 py-3 flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ background: mat.color }} />
                    <span className="text-sm font-semibold text-white">{mat.label[lang]}</span>
                    <span className="text-slate-600">·</span>
                    <ShapeIcon shape={shape} active size={16} />
                    <span className="text-sm text-slate-300">{shp.label[lang]}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700/50 text-[9px] font-mono text-slate-500">
                    ⌀{calc.OD}mm{isHollow ? ` / ID ${calc.ID}mm` : ""} × {calc.L}mm × {calc.Q}pc
                  </span>
                </div>

                {/* Weight Detail */}
                <div className="rounded-xl border border-slate-700/50 bg-slate-900/50 backdrop-blur-sm p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Weight size={15} className="text-orange-500" />
                    <span className="text-xs font-semibold uppercase tracking-widest text-slate-300">{lang === "de" ? "Gewicht" : "Weight"}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="px-3 py-2.5 rounded-lg bg-slate-800/60 border border-slate-700/50">
                      <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-0.5">{t("weightPerM")}</div>
                      <div className="text-lg font-bold font-mono text-slate-200">{fmtNum(calc.wpm)}</div>
                      <div className="text-[10px] text-slate-600">kg/m</div>
                    </div>
                    <div className="px-3 py-2.5 rounded-lg bg-slate-800/60 border border-slate-700/50">
                      <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-0.5">{t("baseWeight")}</div>
                      <div className="text-lg font-bold font-mono text-slate-200">{fmtNum(calc.baseWeightTotal)}</div>
                      <div className="text-[10px] text-slate-600">kg ({calc.Q}pc)</div>
                    </div>
                    <div className="px-3 py-2.5 rounded-lg bg-orange-500/10 border border-orange-500/20">
                      <div className="text-[10px] uppercase tracking-widest text-orange-500/60 mb-0.5">{t("billableWeight")}</div>
                      <div className="text-lg font-bold font-mono text-orange-400">{fmtNum(calc.billableWeightTotal)}</div>
                      <div className="text-[10px] text-orange-400/50">kg (+8%)</div>
                    </div>
                  </div>
                </div>

                {/* Cost Breakdown */}
                <div className="rounded-xl border border-slate-700/50 bg-slate-900/50 backdrop-blur-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-700/40 flex items-center gap-2">
                    <BarChart3 size={15} className="text-orange-500" />
                    <span className="text-xs font-semibold uppercase tracking-widest text-slate-300">{t("results")}</span>
                  </div>
                  <div className="divide-y divide-slate-800/60">
                    <Row icon={<Package size={14} />} label={t("materialCost")} value={calc.materialCostTotal}
                      sub={`${fmtNum(calc.billableWeightTotal)} kg × ${fmtR(calc.effectivePrice)}/kg`} />
                    <Row icon={<Scissors size={14} />} label={t("cuttingCharge")} value={calc.cuttingChargeTotal}
                      sub={`${calc.totalCuts} cuts × ${fmtR(calc.cuttingPerCut)}/cut (⌀${calc.OD}mm × R${mat.cuttingRate.toFixed(2)})`} />
                    <div className="px-5 py-3.5 bg-slate-800/40 result-row">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-white">{t("subtotal")}</span>
                        <span className="text-lg font-bold font-mono text-white">{fmtR(calc.subtotal)}</span>
                      </div>
                      {calc.Q > 1 && <div className="text-[10px] text-slate-600 mt-0.5 font-mono">{fmtR(calc.subtotal / calc.Q)} {t("perUnit")}</div>}
                    </div>
                    <Row icon={<span className="text-[10px] font-bold text-slate-600">%</span>} label={t("vat")} value={calc.vat} sub={`15% × ${fmtR(calc.subtotal)}`} muted />
                    <div className="px-5 py-4 bg-gradient-to-r from-orange-500/10 to-orange-600/5 result-row">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-orange-400">{t("total")}</span>
                        <span className="text-xl font-bold font-mono text-orange-400">{fmtR(calc.total)}</span>
                      </div>
                      {calc.Q > 1 && <div className="text-[10px] text-orange-400/50 mt-0.5 font-mono">{fmtR(calc.total / calc.Q)} {t("perUnit")}</div>}
                    </div>
                  </div>
                </div>

                {/* Copy Quote Button */}
                <button onClick={handleCopy} className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${copied ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-400" : "bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 shadow-lg shadow-orange-500/20 active:scale-[0.98]"}`}>
                  {copied ? <><Check size={16} /> {t("copied")}</> : <><Copy size={16} /> {t("copyQuote")}</>}
                </button>

                {/* Lookup Tables */}
                {isHollow && hollowLookup && (
                  <div className="rounded-xl border border-slate-700/50 bg-slate-900/50 backdrop-blur-sm overflow-hidden">
                    <div className="px-5 py-3 border-b border-slate-700/40 flex items-center gap-2">
                      <Info size={13} className="text-slate-500" />
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">{t("hollowLookup")}</span>
                      {!hollowLookup.exact && <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400">≈ {t("closestMatch")}</span>}
                    </div>
                    <div className="p-4">
                      <div className="overflow-x-auto">
                        <table className="w-full text-[11px]">
                          <thead><tr className="border-b border-slate-800">
                            <th className="text-left px-3 py-2 text-slate-500">OD</th>
                            <th className="text-left px-3 py-2 text-slate-500">ID</th>
                            <th className="text-right px-3 py-2 text-slate-500">kg/m</th>
                          </tr></thead>
                          <tbody>
                            {HOLLOW_BAR_DATA.filter(r => Math.abs(r.od - (parseFloat(od) || 0)) <= 20).map((r, i) => (
                              <tr key={i} className={`border-b border-slate-800/50 ${r.od === hollowLookup.od && r.id === hollowLookup.id ? "bg-orange-500/5" : ""}`}>
                                <td className="px-3 py-1.5 font-mono text-slate-300">{r.od}mm</td>
                                <td className="px-3 py-1.5 font-mono text-slate-400">{r.id}mm</td>
                                <td className="px-3 py-1.5 font-mono text-right text-slate-300">{r.wpm.toFixed(3)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {isSupamide && (
                  <div className="rounded-xl border border-slate-700/50 bg-slate-900/50 backdrop-blur-sm overflow-hidden">
                    <div className="px-5 py-3 border-b border-slate-700/40 flex items-center gap-2">
                      <Sparkles size={13} className="text-cyan-500" />
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">{t("supamideLookup")}</span>
                    </div>
                    <div className="p-4">
                      <div className="overflow-x-auto max-h-60 overflow-y-auto">
                        <table className="w-full text-[11px]">
                          <thead className="sticky top-0 bg-slate-900"><tr className="border-b border-slate-800">
                            <th className="text-left px-3 py-2 text-slate-500">OD (mm)</th>
                            <th className="text-right px-3 py-2 text-slate-500">R/kg</th>
                          </tr></thead>
                          <tbody>
                            {SUPAMIDE_PRICES.map((r, i) => (
                              <tr key={i} className={`border-b border-slate-800/50 ${supamideLookup && r.od === supamideLookup.od ? "bg-cyan-500/10" : ""}`}>
                                <td className="px-3 py-1.5 font-mono text-slate-300">⌀ {r.od}</td>
                                <td className="px-3 py-1.5 font-mono text-right text-slate-300">{fmtR(r.pricePerKg)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      <footer className="max-w-6xl mx-auto px-6 pb-8">
        <div className="glow-line w-full mb-4 opacity-30" />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-[10px] text-slate-600 gap-2">
          <span>© 2026 NCS Sales Engine · Richards Bay, ZA</span>
          <span>{t("legalFooter")}</span>
          <span>BFStrMG §1 · Pontac Reference · +8% Wastage</span>
        </div>
      </footer>
    </div>
  );
}

function Row({ icon, label, value, sub, highlight, muted }) {
  return (
    <div className="px-5 py-3 result-row">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className={muted ? "text-slate-600" : "text-slate-500"}>{icon}</span>
          <span className={`text-sm ${muted ? "text-slate-500" : "text-slate-300"}`}>{label}</span>
        </div>
        <span className={`font-mono font-medium text-sm ${highlight === "green" ? "text-emerald-400" : muted ? "text-slate-500" : "text-slate-200"}`}>{fmtR(value)}</span>
      </div>
      {sub && <div className="text-[10px] text-slate-600 mt-0.5 ml-[26px] font-mono">{sub}</div>}
    </div>
  );
}
