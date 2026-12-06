import React from "react";
import { Alert, Button, Space, Spin, Typography } from "antd";
import { ReloadOutlined } from "@ant-design/icons";

const { Text } = Typography;

const ServerStatusBanner = ({ status, healthData, retryCount, onRetry }) => {
  if (status === "ready" && healthData?.models_loaded) {
    return null;
  }

  if (status === "ready" && healthData && !healthData.models_loaded) {
    return (
      <Alert
        type="info"
        showIcon
        icon={<Spin size="small" />}
        message="Warming up PyTorch ensemble models (ResNet50, EfficientNet-B0, MobileNet-V3)..."
        style={{ marginBottom: 20, borderRadius: 10 }}
      />
    );
  }

  if (status === "checking" || status === "waking") {
    return (
      <Alert
        type="warning"
        showIcon
        icon={<Spin size="small" />}
        message={
          <Space wrap>
            <Text strong>
              {status === "waking"
                ? `Waking Hugging Face inference space (attempt ${retryCount})...`
                : "Connecting to inference backend..."}
            </Text>
            <Text type="secondary">
              Free-tier containers spin down when idle and usually respond
              within 15–30 seconds.
            </Text>
          </Space>
        }
        action={
          <Button size="small" icon={<ReloadOutlined />} onClick={onRetry}>
            Retry Now
          </Button>
        }
        style={{ marginBottom: 20, borderRadius: 10 }}
      />
    );
  }

  if (status === "offline") {
    return (
      <Alert
        type="error"
        showIcon
        message="Inference backend did not respond in time"
        description="The Hugging Face Space may still be starting or temporarily unavailable. Click Retry to reconnect."
        action={
          <Button
            size="small"
            type="primary"
            danger
            icon={<ReloadOutlined />}
            onClick={onRetry}
          >
            Retry
          </Button>
        }
        style={{ marginBottom: 20, borderRadius: 10 }}
      />
    );
  }

  return null;
};

export default ServerStatusBanner;
