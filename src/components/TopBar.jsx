import Icon from "./Icon.jsx";
import KevinAvatar from "./KevinAvatar.jsx";

const PHASE_LABEL = {
  idle: "Asleep",
  checking: "Waking up…",
  loading: "Waking up…",
  ready: "Ready",
  error: "Couldn't start",
};

export default function TopBar({ title, kevin, hasMessages, onMenu, onHome, onBreathe, onImmediateHelp, onToolkit, onExport, onSettings, onStart }) {
  const { phase, device, tps, load } = kevin;
  const label =
    phase === "ready"
      ? `Ready · ${device === "webgpu" ? "GPU" : "CPU"}${tps ? ` · ${tps.toFixed(0)} tok/s` : ""}`
      : PHASE_LABEL[phase];

  return (
    <header className="topbar">
      <button type="button" className="icon-btn menu-btn" onClick={onMenu} aria-label="Open conversations">
        <Icon name="menu" />
      </button>
      <button
        type="button"
        className="topbar-home-btn"
        onClick={onHome}
        aria-label="Return to cafe sanctuary"
        title="Return to cafe sanctuary"
      >
        <KevinAvatar size={28} alive={phase === "loading" || phase === "checking"} />
        <span className="topbar-title">{title}</span>
      </button>

      <div className="topbar-actions">
        <button type="button" className="immediate-help-topbar" onClick={onImmediateHelp}>
          <Icon name="phone" size={16} /> <span>Immediate help</span>
        </button>
        <button type="button" className="icon-btn toolkit-topbar" onClick={onToolkit} aria-label="Explore coping tools" title="Explore coping tools">
          <Icon name="spark" />
        </button>
        <button
          type="button"
          className={`status status-${phase}`}
          onClick={phase === "idle" || phase === "error" ? (onStart ?? load) : undefined}
          disabled={phase !== "idle" && phase !== "error"}
          title={phase === "idle" || phase === "error" ? "Start Kevin" : undefined}
        >
          <span className="status-dot" />
          {label}
        </button>
        <button type="button" className="icon-btn" onClick={onBreathe} aria-label="Breathing exercise" title="Breathing exercise">
          <Icon name="breath" />
        </button>
        <button type="button" className="icon-btn" onClick={onExport} disabled={!hasMessages} aria-label="Export conversation" title="Export conversation">
          <Icon name="download" />
        </button>
        <button type="button" className="icon-btn" onClick={onSettings} aria-label="Settings" title="Settings">
          <Icon name="sliders" />
        </button>
      </div>
    </header>
  );
}
