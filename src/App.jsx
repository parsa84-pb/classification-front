import React from "react";
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { Badge, ConfigProvider, Layout, Menu, Space, Typography } from "antd";
import {
  DeploymentUnitOutlined,
  HistoryOutlined,
  RadarChartOutlined,
} from "@ant-design/icons";
import ServerStatusBanner from "./components/ServerStatusBanner";
import { useServerHealth } from "./hooks/useServerHealth";
import DetailPage from "./pages/DetailPage";
import GalleryPage from "./pages/GalleryPage";
import HomePage from "./pages/HomePage";

const { Header, Content, Footer } = Layout;
const { Text } = Typography;

const AppShell = () => {
  const location = useLocation();
  const { status, healthData, retryCount, retryNow } = useServerHealth();

  const selectedKey =
    location.pathname.startsWith("/gallery") ||
    location.pathname.startsWith("/analysis") ||
    location.pathname.startsWith("/frame")
      ? "gallery"
      : "home";

  const menuItems = [
    {
      key: "home",
      icon: <RadarChartOutlined />,
      label: <Link to="/">Classifier</Link>,
    },
    {
      key: "gallery",
      icon: <HistoryOutlined />,
      label: <Link to="/gallery">History Gallery</Link>,
    },
  ];

  const badgeStatus =
    status === "ready"
      ? "success"
      : status === "offline"
        ? "error"
        : "processing";
  const statusLabel =
    status === "ready"
      ? healthData?.models_loaded
        ? "Models Ready"
        : "Warming Models"
      : status === "offline"
        ? "Offline"
        : "Waking Space";

  return (
    <Layout style={{ minHeight: "100vh", background: "#f8fafc" }}>
      <Header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 24px",
          background: "#0f172a",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <Space size={24} style={{ flex: 1, minWidth: 0 }}>
          <Link
            to="/"
            style={{
              color: "#fff",
              fontWeight: 700,
              fontSize: 17,
              display: "flex",
              alignItems: "center",
              gap: 8,
              whiteSpace: "nowrap",
            }}
          >
            <DeploymentUnitOutlined
              style={{ color: "#818cf8", fontSize: 20 }}
            />
            <span>VisionEnsemble AI</span>
          </Link>

          <Menu
            theme="dark"
            mode="horizontal"
            selectedKeys={[selectedKey]}
            items={menuItems}
            style={{ background: "transparent", borderBottom: "none", flex: 1 }}
          />
        </Space>

        <Space size={8} style={{ whiteSpace: "nowrap" }}>
          <Badge status={badgeStatus} />
          <Text style={{ color: "#cbd5e1", fontSize: 13 }}>{statusLabel}</Text>
        </Space>
      </Header>

      <Content style={{ padding: "24px 20px" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <ServerStatusBanner
            status={status}
            healthData={healthData}
            retryCount={retryCount}
            onRetry={retryNow}
          />
        </div>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/analysis/:recordId" element={<DetailPage />} />
          <Route path="/frame/:frameId" element={<DetailPage />} />
        </Routes>
      </Content>

      <Footer
        style={{
          textAlign: "center",
          color: "#64748b",
          background: "transparent",
        }}
      >
        Multimodal AI Classifier · PyTorch Ensemble on Hugging Face Spaces +
        Neon Postgres & Object Storage
      </Footer>
    </Layout>
  );
};

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#4f46e5",
          borderRadius: 10,
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
        },
      }}
    >
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;
