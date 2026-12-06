import React, { useState } from "react";
import {
  Card,
  Col,
  Divider,
  Empty,
  Progress,
  Row,
  Space,
  Tag,
  Typography,
} from "antd";
import {
  ClockCircleOutlined,
  DeploymentUnitOutlined,
  ThunderboltOutlined,
  VideoCameraOutlined,
} from "@ant-design/icons";
import { resolveMediaUrl } from "../api/client";

const { Title, Text } = Typography;

const MODEL_COLORS = {
  resnet50: "#4f46e5",
  efficientnet_b0: "#0891b2",
  mobilenet_v3: "#059669",
};

function formatLabel(label) {
  if (!label) return "Unknown";
  return label.replace(/_/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
}

const AnalysisResultCard = ({ result, loading = false }) => {
  const [selectedFrameIndex, setSelectedFrameIndex] = useState(null);

  if (loading) {
    return (
      <Card
        title="Ensemble Analysis"
        style={{ borderRadius: 14, minHeight: 420 }}
      >
        <div style={{ textAlign: "center", padding: "96px 16px" }}>
          <DeploymentUnitOutlined
            spin
            style={{ fontSize: 38, color: "#4f46e5" }}
          />
          <div style={{ marginTop: 16 }}>
            <Text strong>Running 3-model PyTorch soft-voting inference...</Text>
          </div>
          <Text type="secondary" style={{ fontSize: 13 }}>
            ResNet50 + EfficientNet-B0 + MobileNet-V3
          </Text>
        </div>
      </Card>
    );
  }

  if (!result) {
    return (
      <Card
        title="Ensemble Analysis"
        style={{ borderRadius: 14, minHeight: 420 }}
      >
        <Empty
          style={{ padding: "84px 0" }}
          description="Upload an image/video or click a demo sample to view ensemble predictions."
        />
      </Card>
    );
  }

  const predictions = result.predictions || {};
  const keyframes = result.keyframes || [];
  const activeKeyframe =
    selectedFrameIndex !== null ? keyframes[selectedFrameIndex] : null;
  const activeAnalysis = activeKeyframe
    ? activeKeyframe.predictions
    : predictions;
  const topPredictions = activeAnalysis.top_predictions || [];
  const modelBreakdown = activeAnalysis.model_breakdown || {};

  return (
    <Card
      title={
        <Space wrap style={{ width: "100%", justifyContent: "space-between" }}>
          <span>
            <DeploymentUnitOutlined
              style={{ color: "#4f46e5", marginRight: 8 }}
            />
            {activeKeyframe
              ? `Keyframe #${activeKeyframe.frame_index + 1} (${activeKeyframe.timestamp_sec.toFixed(2)}s)`
              : "Soft-Voting Ensemble Result"}
          </span>
          <Space size={6}>
            <Tag color={result.media_type === "video" ? "purple" : "blue"}>
              {result.media_type === "video"
                ? `Video (${keyframes.length} frames)`
                : "Image"}
            </Tag>
            <Tag icon={<ThunderboltOutlined />} color="geekblue">
              {Number(
                activeKeyframe
                  ? activeAnalysis.inference_time_ms
                  : result.inference_time_ms || 0,
              ).toFixed(1)}{" "}
              ms
            </Tag>
          </Space>
        </Space>
      }
      style={{
        borderRadius: 14,
        boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
      }}
    >
      {/* Hero top prediction */}
      <div
        style={{
          background: "linear-gradient(135deg, #eef2ff 0%, #f0fdfa 100%)",
          border: "1px solid #e0e7ff",
          borderRadius: 12,
          padding: "16px 20px",
          marginBottom: 20,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <Text
            type="secondary"
            style={{ fontSize: 12, textTransform: "uppercase" }}
          >
            {activeKeyframe ? "Frame Prediction" : "Final Ensemble Prediction"}
          </Text>
          <Title level={3} style={{ margin: "2px 0 0", color: "#1e1b4b" }}>
            {formatLabel(
              activeKeyframe ? activeKeyframe.top_class : result.top_class,
            )}
          </Title>
        </div>
        <div style={{ textAlign: "right" }}>
          <Text type="secondary" style={{ fontSize: 12, display: "block" }}>
            Confidence
          </Text>
          <Tag
            color="success"
            style={{
              fontSize: 16,
              padding: "4px 12px",
              fontWeight: 600,
              margin: 0,
            }}
          >
            {Number(
              activeKeyframe
                ? activeKeyframe.top_confidence
                : result.top_confidence,
            ).toFixed(2)}
            %
          </Tag>
        </div>
      </div>

      {/* Top 5 Ensemble Bars */}
      <Text strong style={{ display: "block", marginBottom: 10 }}>
        Top-5 Soft-Voting Probabilities
      </Text>
      {topPredictions.map((pred, idx) => (
        <div key={`${pred.class}-${idx}`} style={{ marginBottom: 10 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 2,
              fontSize: 13,
            }}
          >
            <Text strong={idx === 0}>
              {idx + 1}. {formatLabel(pred.class)}
            </Text>
            <Text type={idx === 0 ? "success" : "secondary"} strong={idx === 0}>
              {Number(pred.confidence).toFixed(2)}%
            </Text>
          </div>
          <Progress
            percent={Math.min(100, Number(pred.confidence))}
            showInfo={false}
            size="small"
            strokeColor={
              idx === 0 ? "#16a34a" : idx === 1 ? "#4f46e5" : "#94a3b8"
            }
          />
        </div>
      ))}

      {/* Per-Model Breakdown */}
      {Object.keys(modelBreakdown).length > 0 && (
        <>
          <Divider style={{ margin: "16px 0 12px" }} />
          <Text strong style={{ display: "block", marginBottom: 10 }}>
            Individual Model Breakdown
          </Text>
          <Row gutter={[10, 10]}>
            {Object.entries(modelBreakdown).map(([key, info]) => (
              <Col xs={24} sm={8} key={key}>
                <div
                  style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: 10,
                    padding: "10px 12px",
                    background: "#f8fafc",
                    height: "100%",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: MODEL_COLORS[key] || "#334155",
                      display: "block",
                    }}
                  >
                    {info.label}
                  </Text>
                  <Text
                    strong
                    ellipsis={{ tooltip: formatLabel(info.top_class) }}
                    style={{ display: "block", marginTop: 4, fontSize: 13 }}
                  >
                    {formatLabel(info.top_class)}
                  </Text>
                  <Progress
                    percent={Math.min(100, Number(info.confidence))}
                    size="small"
                    strokeColor={MODEL_COLORS[key] || "#4f46e5"}
                    format={(p) => `${Number(p).toFixed(1)}%`}
                    style={{ marginTop: 4 }}
                  />
                </div>
              </Col>
            ))}
          </Row>
        </>
      )}

      {/* Video Timestamped Keyframe Strip */}
      {keyframes.length > 0 && (
        <>
          <Divider style={{ margin: "18px 0 12px" }} />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <Space size={6}>
              <VideoCameraOutlined style={{ color: "#7c3aed" }} />
              <Text strong>Sampled Keyframe Strip</Text>
            </Space>
            {activeKeyframe && (
              <a
                href="#reset-aggregate"
                onClick={(e) => {
                  e.preventDefault();
                  setSelectedFrameIndex(null);
                }}
                style={{ fontSize: 12 }}
              >
                Back to video aggregate
              </a>
            )}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
              gap: 10,
            }}
          >
            {keyframes.map((kf, idx) => {
              const isSelected = selectedFrameIndex === idx;
              return (
                <div
                  key={kf.id || idx}
                  onClick={() => setSelectedFrameIndex(isSelected ? null : idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      setSelectedFrameIndex(isSelected ? null : idx);
                    }
                  }}
                  style={{
                    cursor: "pointer",
                    borderRadius: 10,
                    overflow: "hidden",
                    border: isSelected
                      ? "2px solid #4f46e5"
                      : "1px solid #e2e8f0",
                    background: isSelected ? "#eef2ff" : "#fff",
                    transition: "transform 0.15s ease",
                  }}
                >
                  <img
                    src={resolveMediaUrl(kf.thumbnail_url)}
                    alt={`Frame ${idx + 1}`}
                    style={{
                      width: "100%",
                      height: 76,
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                  <div style={{ padding: "6px 8px" }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        fontSize: 11,
                        color: "#64748b",
                      }}
                    >
                      <ClockCircleOutlined />
                      <span>{Number(kf.timestamp_sec).toFixed(2)}s</span>
                    </div>
                    <Text
                      strong
                      ellipsis
                      style={{ fontSize: 12, display: "block", marginTop: 2 }}
                    >
                      {formatLabel(kf.top_class)}
                    </Text>
                    <Text type="secondary" style={{ fontSize: 11 }}>
                      {Number(kf.top_confidence).toFixed(1)}%
                    </Text>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </Card>
  );
};

export default AnalysisResultCard;
