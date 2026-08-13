import QRCode from "qrcode";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useT, type TranslationKey } from "@/i18n";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl bg-surface px-4 py-3">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="font-mono text-sm font-medium">{value}</span>
    </div>
  );
}

async function copy(text: string, message = "Copied to clipboard") {
  await navigator.clipboard.writeText(text);
  toast.success(message);
}

/* ---------------- Unit Converter ---------------- */
const UNITS: Record<string, Record<string, number>> = {
  Length: { Meter: 1, Kilometer: 1000, Centimeter: 0.01, Inch: 0.0254, Foot: 0.3048, Mile: 1609.344 },
  Area: { "Square meter": 1, "Square foot": 0.092903, Hectare: 10000, Acre: 4046.86 },
  Weight: { Kilogram: 1, Gram: 0.001, Pound: 0.453592, Ounce: 0.0283495, Ton: 1000 },
  Volume: { Liter: 1, Milliliter: 0.001, "Cubic meter": 1000, Gallon: 3.78541 },
};

function UnitConverter() {
  const t = useT();
  const [category, setCategory] = useState("Length");
  const [from, setFrom] = useState("Meter");
  const [to, setTo] = useState("Foot");
  const [value, setValue] = useState("1");

  const isTemp = category === "Temperature";
  const unitsFor = (c: string) => UNITS[c] ?? {};
  const keys = isTemp ? ["Celsius", "Fahrenheit", "Kelvin"] : Object.keys(unitsFor(category));

  const result = useMemo(() => {
    const n = Number(value);
    if (!Number.isFinite(n)) return "—";
    if (isTemp) {
      const c = from === "Celsius" ? n : from === "Fahrenheit" ? ((n - 32) * 5) / 9 : n - 273.15;
      const out = to === "Celsius" ? c : to === "Fahrenheit" ? (c * 9) / 5 + 32 : c + 273.15;
      return out.toFixed(4).replace(/\.?0+$/, "");
    }
    const base = n * (unitsFor(category)[from] ?? 1);
    return (base / (unitsFor(category)[to] ?? 1)).toFixed(6).replace(/\.?0+$/, "");
  }, [value, from, to, category, isTemp]);

  const changeCategory = (next: string) => {
    setCategory(next);
    const nextKeys =
      next === "Temperature" ? ["Celsius", "Fahrenheit", "Kelvin"] : Object.keys(unitsFor(next));
    setFrom(nextKeys[0] ?? "");
    setTo(nextKeys[1] ?? nextKeys[0] ?? "");
  };

  return (
    <div className="space-y-6">
      <Field label={t("tool.category")}>
        <Select value={category} onValueChange={changeCategory}>
          <SelectTrigger className="w-full sm:w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[...Object.keys(UNITS), "Temperature"].map((c) => (
              <SelectItem key={c} value={c}>
                {t(`tool.unit.${c}` as TranslationKey)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label={t("tool.value")}>
          <Input value={value} onChange={(e) => setValue(e.target.value)} inputMode="decimal" />
        </Field>
        <Field label={t("tool.from")}>
          <Select value={from} onValueChange={setFrom}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {keys.map((k) => (
                <SelectItem key={k} value={k}>
                  {k}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label={t("tool.to")}>
          <Select value={to} onValueChange={setTo}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {keys.map((k) => (
                <SelectItem key={k} value={k}>
                  {k}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <ResultRow label={t("tool.result")} value={`${result} ${to}`} />
    </div>
  );
}

/* ---------------- Percentage Calculator ---------------- */
function PercentageCalculator() {
  const t = useT();
  const [a, setA] = useState("25");
  const [b, setB] = useState("200");
  const na = Number(a);
  const nb = Number(b);
  const valid = Number.isFinite(na) && Number.isFinite(nb);
  const fmt = (n: number) => (Number.isFinite(n) ? n.toFixed(2).replace(/\.00$/, "") : "—");

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("tool.pct.valueA")}>
          <Input value={a} onChange={(e) => setA(e.target.value)} inputMode="decimal" />
        </Field>
        <Field label={t("tool.pct.valueB")}>
          <Input value={b} onChange={(e) => setB(e.target.value)} inputMode="decimal" />
        </Field>
      </div>
      <div className="space-y-2">
        <ResultRow
          label={t("tool.pct.aOfB", { a, b })}
          value={valid ? fmt((na / 100) * nb) : "—"}
        />
        <ResultRow
          label={t("tool.pct.aPctOfB")}
          value={valid ? `${fmt((na / nb) * 100)}%` : "—"}
        />
        <ResultRow
          label={t("tool.pct.growth")}
          value={valid ? `${fmt(((nb - na) / na) * 100)}%` : "—"}
        />
        <ResultRow
          label={t("tool.pct.discount", { a })}
          value={valid ? fmt(nb * (1 - na / 100)) : "—"}
        />
        <ResultRow
          label={t("tool.pct.margin")}
          value={valid ? `${fmt(((nb - na) / nb) * 100)}%` : "—"}
        />
      </div>
    </div>
  );
}

/* ---------------- QR Code Generator ---------------- */
function QrCodeGenerator() {
  const t = useT();
  const [type, setType] = useState("URL");
  const [value, setValue] = useState("https://ioneapps.com");
  const [dataUrl, setDataUrl] = useState("");

  const payload = useMemo(() => {
    if (!value.trim()) return "";
    if (type === "Phone") return `tel:${value}`;
    if (type === "Email") return `mailto:${value}`;
    return value;
  }, [type, value]);

  useEffect(() => {
    let active = true;
    if (!payload) {
      setDataUrl("");
      return;
    }
    QRCode.toDataURL(payload, { width: 512, margin: 2 })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => setDataUrl(""));
    return () => {
      active = false;
    };
  }, [payload]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_auto]">
      <div className="space-y-5">
        <Field label={t("tool.qr.type")}>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="w-full sm:w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["URL", "Text", "Phone", "Email"].map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label={t("tool.qr.content")}>
          <Textarea value={value} onChange={(e) => setValue(e.target.value)} rows={4} />
        </Field>
        {dataUrl ? (
          <Button asChild>
            <a href={dataUrl} download="qr-code.png">
              {t("tool.qr.download")}
            </a>
          </Button>
        ) : null}
      </div>
      <div className="flex items-center justify-center rounded-2xl border border-border bg-surface p-6">
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={t("tool.qr.alt")}
            className="size-56 rounded-xl bg-white p-2"
          />
        ) : (
          <p className="text-sm text-muted-foreground">{t("tool.qr.placeholder")}</p>
        )}
      </div>
    </div>
  );
}

/* ---------------- Password Generator ---------------- */
function PasswordGenerator() {
  const t = useT();
  const [length, setLength] = useState(16);
  const [opts, setOpts] = useState({ upper: true, lower: true, digits: true, symbols: true });
  const [password, setPassword] = useState("");

  const generate = () => {
    const sets: string[] = [];
    if (opts.upper) sets.push("ABCDEFGHJKLMNPQRSTUVWXYZ");
    if (opts.lower) sets.push("abcdefghijkmnopqrstuvwxyz");
    if (opts.digits) sets.push("23456789");
    if (opts.symbols) sets.push("!@#$%^&*()-_=+[]{}");
    const pool = sets.join("");
    if (!pool) {
      setPassword("");
      return;
    }
    const bytes = new Uint32Array(length);
    crypto.getRandomValues(bytes);
    setPassword(Array.from(bytes, (b) => pool[b % pool.length]).join(""));
  };

  useEffect(generate, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-surface px-4 py-4">
        <span className="flex-1 break-all font-mono text-sm">{password || "—"}</span>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => copy(password, t("common.copied"))}
          disabled={!password}
        >
          {t("common.copy")}
        </Button>
        <Button size="sm" onClick={generate}>
          {t("tool.pw.generate")}
        </Button>
      </div>
      <Field label={t("tool.pw.length", { n: length })}>
        <input
          type="range"
          min={8}
          max={64}
          value={length}
          onChange={(e) => setLength(Number(e.target.value))}
          className="w-full accent-primary"
        />
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        {(
          [
            ["upper", "tool.pw.upper"],
            ["lower", "tool.pw.lower"],
            ["digits", "tool.pw.digits"],
            ["symbols", "tool.pw.symbols"],
          ] as const
        ).map(([key, labelKey]) => (
          <div
            key={key}
            className="flex items-center justify-between rounded-xl border border-border px-4 py-3"
          >
            <span className="text-sm">{t(labelKey)}</span>
            <Switch
              checked={opts[key]}
              onCheckedChange={(v) => setOpts((o) => ({ ...o, [key]: v }))}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- JSON Formatter ---------------- */
function JsonFormatter() {
  const t = useT();
  const [text, setText] = useState('{"hello":"world","items":[1,2,3]}');
  const [status, setStatus] = useState<string | null>(null);

  const run = (mode: "format" | "minify" | "validate") => {
    try {
      const parsed = JSON.parse(text);
      if (mode === "format") setText(JSON.stringify(parsed, null, 2));
      if (mode === "minify") setText(JSON.stringify(parsed));
      setStatus(t("tool.json.valid"));
    } catch (error) {
      setStatus(error instanceof Error ? error.message : t("tool.json.invalid"));
    }
  };

  return (
    <div className="space-y-4">
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={14}
        className="font-mono text-sm"
      />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => run("format")}>
          {t("tool.json.format")}
        </Button>
        <Button size="sm" variant="secondary" onClick={() => run("minify")}>
          {t("tool.json.minify")}
        </Button>
        <Button size="sm" variant="secondary" onClick={() => run("validate")}>
          {t("tool.json.validate")}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => copy(text, t("common.copied"))}>
          {t("common.copy")}
        </Button>
      </div>
      {status ? <p className="text-sm text-muted-foreground">{status}</p> : null}
    </div>
  );
}

/* ---------------- Base64 ---------------- */
function Base64Tool() {
  const t = useT();
  const [text, setText] = useState("");
  const [output, setOutput] = useState("");

  const run = (mode: "encode" | "decode") => {
    try {
      setOutput(mode === "encode" ? btoa(unescape(encodeURIComponent(text))) : decodeURIComponent(escape(atob(text))));
    } catch {
      setOutput(t("tool.b64.invalid"));
    }
  };

  return (
    <div className="space-y-4">
      <Field label={t("tool.b64.input")}>
        <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} className="font-mono text-sm" />
      </Field>
      <div className="flex gap-2">
        <Button size="sm" onClick={() => run("encode")}>
          {t("tool.b64.encode")}
        </Button>
        <Button size="sm" variant="secondary" onClick={() => run("decode")}>
          {t("tool.b64.decode")}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => copy(output, t("common.copied"))}
          disabled={!output}
        >
          {t("common.copy")}
        </Button>
      </div>
      <Field label={t("tool.b64.output")}>
        <Textarea value={output} readOnly rows={6} className="font-mono text-sm" />
      </Field>
    </div>
  );
}

/* ---------------- Text Tools ---------------- */
function TextTools() {
  const t = useT();
  const [text, setText] = useState("");
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-5">
      <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={10} />
      <div className="grid gap-2 sm:grid-cols-3">
        <ResultRow label={t("tool.text.words")} value={String(words)} />
        <ResultRow label={t("tool.text.chars")} value={String(text.length)} />
        <ResultRow
          label={t("tool.text.lines")}
          value={String(text ? text.split("\n").length : 0)}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => setText(text.toUpperCase())}>
          {t("tool.text.upper")}
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setText(text.toLowerCase())}>
          {t("tool.text.lower")}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setText(text.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim())}
        >
          {t("tool.text.trim")}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => copy(text, t("common.copied"))}
          disabled={!text}
        >
          {t("common.copy")}
        </Button>
      </div>
    </div>
  );
}

/* ---------------- Timestamp Converter ---------------- */
function TimestampConverter() {
  const t = useT();
  const [unix, setUnix] = useState(String(Math.floor(Date.now() / 1000)));
  const [iso, setIso] = useState(new Date().toISOString().slice(0, 19));

  const fromUnix = useMemo(() => {
    const n = Number(unix);
    if (!Number.isFinite(n)) return "—";
    const ms = String(Math.abs(n)).length > 10 ? n : n * 1000;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? "—" : d.toISOString().replace("T", " ").slice(0, 19) + " UTC";
  }, [unix]);

  const toUnix = useMemo(() => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? "—" : String(Math.floor(d.getTime() / 1000));
  }, [iso]);

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div className="space-y-3">
        <Field label={t("tool.ts.unix")}>
          <Input value={unix} onChange={(e) => setUnix(e.target.value)} inputMode="numeric" />
        </Field>
        <ResultRow label={t("tool.ts.datetime")} value={fromUnix} />
      </div>
      <div className="space-y-3">
        <Field label={t("tool.ts.isoLabel")}>
          <Input value={iso} onChange={(e) => setIso(e.target.value)} />
        </Field>
        <ResultRow label={t("tool.ts.unix")} value={toUnix} />
      </div>
    </div>
  );
}

/* ---------------- IP / Network Calculator ---------------- */
function ipToInt(ip: string) {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((p) => !Number.isInteger(p) || p < 0 || p > 255)) return null;
  const [a, b, c, d] = parts as [number, number, number, number];
  return ((a << 24) | (b << 16) | (c << 8) | d) >>> 0;
}
const intToIp = (n: number) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join(".");

function IpCalculator() {
  const t = useT();
  const [input, setInput] = useState("192.168.1.10/24");

  const result = useMemo(() => {
    const [ip, cidrRaw] = input.trim().split("/");
    const ipInt = ipToInt(ip ?? "");
    const cidr = Number(cidrRaw ?? 24);
    if (ipInt === null || !Number.isInteger(cidr) || cidr < 0 || cidr > 32) return null;
    const mask = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
    const network = (ipInt & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const hosts = cidr >= 31 ? 0 : 2 ** (32 - cidr) - 2;
    return {
      ip: intToIp(ipInt),
      cidr: `/${cidr}`,
      mask: intToIp(mask),
      network: intToIp(network),
      broadcast: intToIp(broadcast),
      first: hosts ? intToIp(network + 1) : "—",
      last: hosts ? intToIp(broadcast - 1) : "—",
      hosts: String(hosts),
    };
  }, [input]);

  return (
    <div className="space-y-5">
      <Field label={t("tool.ip.input")}>
        <Input value={input} onChange={(e) => setInput(e.target.value)} className="font-mono" />
      </Field>
      {result ? (
        <div className="grid gap-2 sm:grid-cols-2">
          <ResultRow label={t("tool.ip.address")} value={result.ip} />
          <ResultRow label={t("tool.ip.cidr")} value={result.cidr} />
          <ResultRow label={t("tool.ip.mask")} value={result.mask} />
          <ResultRow label={t("tool.ip.network")} value={result.network} />
          <ResultRow label={t("tool.ip.broadcast")} value={result.broadcast} />
          <ResultRow label={t("tool.ip.hosts")} value={result.hosts} />
          <ResultRow label={t("tool.ip.first")} value={result.first} />
          <ResultRow label={t("tool.ip.last")} value={result.last} />
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{t("tool.ip.hint")}</p>
      )}
    </div>
  );
}

/* ---------------- Profit Calculator ---------------- */
function ProfitCalculator() {
  const t = useT();
  const [cost, setCost] = useState("100");
  const [price, setPrice] = useState("150");
  const c = Number(cost);
  const p = Number(price);
  const valid = Number.isFinite(c) && Number.isFinite(p) && c > 0 && p > 0;
  const fmt = (n: number) => n.toFixed(2);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("tool.profit.cost")}>
          <Input value={cost} onChange={(e) => setCost(e.target.value)} inputMode="decimal" />
        </Field>
        <Field label={t("tool.profit.price")}>
          <Input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" />
        </Field>
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <ResultRow label={t("tool.profit.profit")} value={valid ? fmt(p - c) : "—"} />
        <ResultRow
          label={t("tool.profit.margin")}
          value={valid ? `${fmt(((p - c) / p) * 100)}%` : "—"}
        />
        <ResultRow
          label={t("tool.profit.markup")}
          value={valid ? `${fmt(((p - c) / c) * 100)}%` : "—"}
        />
      </div>
    </div>
  );
}

export const TOOL_COMPONENTS: Record<string, () => React.JSX.Element> = {
  "unit-converter": UnitConverter,
  "percentage-calculator": PercentageCalculator,
  "qr-code-generator": QrCodeGenerator,
  "password-generator": PasswordGenerator,
  "json-formatter": JsonFormatter,
  base64: Base64Tool,
  "text-tools": TextTools,
  "timestamp-converter": TimestampConverter,
  "ip-calculator": IpCalculator,
  "profit-calculator": ProfitCalculator,
};