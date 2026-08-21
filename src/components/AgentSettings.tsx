import { useState, useEffect } from "react";
import type { AgentConfig } from "../lib/agent-types";
import { loadConfig, saveConfig, DEFAULT_CONFIG } from "../lib/agent-config";
import { C, mono } from "../lib/theme";

interface AgentSettingsProps {
    isOpen: boolean;
    onClose: () => void;
}

export function AgentSettings({ isOpen, onClose }: AgentSettingsProps) {
    const [config, setConfig] = useState<AgentConfig>(DEFAULT_CONFIG);

    useEffect(() => {
        if (isOpen) {
            setConfig(loadConfig());
        }
    }, [isOpen]);

    if (!isOpen) return null;

    function handleSave() {
        saveConfig(config);
        onClose();
    }

    function handleCancel() {
        onClose();
    }

    function update(field: keyof AgentConfig, value: string | number) {
        setConfig((prev) => ({ ...prev, [field]: value }));
    }

    return (
        <div style={overlayStyle}>
            <div style={panelStyle}>
                <h2 style={titleStyle}>Agent Settings</h2>

                <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} autoComplete="off">
                    <label style={labelStyle}>API Endpoint</label>
                    <input
                        type="text"
                        value={config.apiEndpoint}
                        onChange={(e) => update("apiEndpoint", e.target.value)}
                        style={inputStyle}
                        placeholder="https://api.openai.com/v1/chat/completions"
                    />

                    <label style={labelStyle}>API Key</label>
                    <input
                        type="password"
                        value={config.apiKey}
                        onChange={(e) => update("apiKey", e.target.value)}
                        style={inputStyle}
                        placeholder="sk-..."
                        autoComplete="new-password"
                    />

                    <label style={labelStyle}>Model</label>
                    <input
                        type="text"
                        value={config.model}
                        onChange={(e) => update("model", e.target.value)}
                        style={inputStyle}
                        placeholder="gpt-4o-mini"
                    />

                    <label style={labelStyle}>Max Tokens</label>
                    <input
                        type="number"
                        value={config.maxTokens}
                        onChange={(e) =>
                            update("maxTokens", parseInt(e.target.value, 10) || 0)
                        }
                        style={inputStyle}
                        min={1}
                    />

                    <label style={labelStyle}>Temperature (0–1)</label>
                    <input
                        type="number"
                        value={config.temperature}
                        onChange={(e) =>
                            update(
                                "temperature",
                                parseFloat(e.target.value) || 0
                            )
                        }
                        style={inputStyle}
                        min={0}
                        max={1}
                        step={0.1}
                    />

                    <label style={labelStyle}>Timeout (ms)</label>
                    <input
                        type="number"
                        value={config.timeoutMs}
                        onChange={(e) =>
                            update(
                                "timeoutMs",
                                parseInt(e.target.value, 10) || 0
                            )
                        }
                        style={inputStyle}
                        min={1000}
                        step={1000}
                    />

                    <div style={buttonRowStyle}>
                        <button type="button" onClick={handleCancel} style={cancelBtnStyle}>
                            Cancel
                        </button>
                        <button type="submit" style={saveBtnStyle}>
                            Save
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}


const overlayStyle: React.CSSProperties = {
    position: "fixed",
    inset: 0,
    background: "rgba(0, 0, 0, 0.7)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
};

const panelStyle: React.CSSProperties = {
    background: C.panel,
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    padding: 24,
    width: 400,
    maxWidth: "90vw",
    maxHeight: "80vh",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: 8,
};

const titleStyle: React.CSSProperties = {
    color: C.text,
    fontFamily: mono,
    fontSize: 16,
    margin: "0 0 12px 0",
};

const labelStyle: React.CSSProperties = {
    color: C.muted,
    fontFamily: mono,
    fontSize: 12,
    marginTop: 4,
};

const inputStyle: React.CSSProperties = {
    background: C.panel2,
    border: `1px solid ${C.border}`,
    borderRadius: 4,
    color: C.text,
    fontFamily: mono,
    fontSize: 13,
    padding: "8px 10px",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
};

const buttonRowStyle: React.CSSProperties = {
    display: "flex",
    justifyContent: "flex-end",
    gap: 8,
    marginTop: 16,
};

const cancelBtnStyle: React.CSSProperties = {
    background: "transparent",
    border: `1px solid ${C.border}`,
    borderRadius: 4,
    color: C.muted,
    fontFamily: mono,
    fontSize: 13,
    padding: "8px 16px",
    cursor: "pointer",
};

const saveBtnStyle: React.CSSProperties = {
    background: C.safe,
    border: "none",
    borderRadius: 4,
    color: C.bg,
    fontFamily: mono,
    fontSize: 13,
    fontWeight: 600,
    padding: "8px 16px",
    cursor: "pointer",
};
