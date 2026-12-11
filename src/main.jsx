import React, { useEffect } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Water Rocket app render failed:", error, info);
    window.__showWaterRocketError?.("游戏界面渲染失败", error?.stack || error?.message || String(error));
  }

  render() {
    if (this.state.error) {
      const detail = this.state.error?.stack || this.state.error?.message || String(this.state.error);
      return (
        <main style={{ minHeight: "100vh", padding: "32px", background: "#08172b", color: "#eef6ff", fontFamily: "Arial,sans-serif" }}>
          <h1>游戏界面启动失败</h1>
          <p>错误信息已显示在这里。请把这段内容截图发回项目对话。</p>
          <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", color: "#ffd1b8" }}>{detail}</pre>
        </main>
      );
    }
    return this.props.children;
  }
}

function BootComplete() {
  useEffect(() => {
    document.getElementById("boot-status")?.remove();
  }, []);
  return null;
}

const rootElement = document.getElementById("root");
if (!rootElement) {
  window.__showWaterRocketError?.("页面缺少 root 挂载节点", "index.html 中没有找到 #root。");
} else {
  createRoot(rootElement).render(
    <AppErrorBoundary>
      <>
        <App />
        <BootComplete />
      </>
    </AppErrorBoundary>
  );
}
