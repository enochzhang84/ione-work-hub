import * as React from "react";
import { UAParser } from "ua-parser-js";
import { LookupTool, KV } from "./LookupTool";
export function UserAgentTool() {
  const [ua, setUa] = React.useState("");
  React.useEffect(()=>setUa(navigator.userAgent),[]);
  const parsed = React.useMemo(() => new UAParser(ua).getResult(), [ua]);

  return (
    <LookupTool
      title="User Agent 解析"
      icon="🧬"
      intro="解析浏览器、操作系统、设备类型与渲染引擎。默认显示当前浏览器的 UA。"
      fields={[{ key: "ua", label: "User Agent", placeholder: "留空使用当前浏览器 UA",  optional: true }]}
      run={async (v) => {
        const value = (v['ua'] || ua).trim();
        setUa(value);
        return new UAParser(value).getResult();
      }}
      actionLabel="解析"
      render={() => (
        <KV items={[
          ["Raw UA", <span className="font-mono text-xs break-all">{ua}</span>],
          ["浏览器", `${parsed.browser.name ?? "-"} ${parsed.browser.version ?? ""}`],
          ["渲染引擎", `${parsed.engine.name ?? "-"} ${parsed.engine.version ?? ""}`],
          ["操作系统", `${parsed.os.name ?? "-"} ${parsed.os.version ?? ""}`],
          ["设备类型", parsed.device.type ?? "desktop"],
          ["设备厂商", parsed.device.vendor],
          ["设备型号", parsed.device.model],
          ["CPU 架构", parsed.cpu.architecture],
        ]} />
      )}
      howto={["User Agent 是浏览器发送给服务器的身份标识字符串。", "可粘贴任意 UA 字符串进行解析（例如后端日志中获取的 UA）。"]}
    />
  );
}

