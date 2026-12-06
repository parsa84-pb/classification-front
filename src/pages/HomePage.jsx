import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Button,
  Card,
  Col,
  Divider,
  Input,
  message,
  Row,
  Space,
  Tabs,
  Typography,
  Upload,
} from "antd";
import {
  ArrowRightOutlined,
  InboxOutlined,
  LinkOutlined,
  PictureOutlined,
  PlayCircleOutlined,
  ThunderboltOutlined,
  VideoCameraOutlined,
} from "@ant-design/icons";
import {
  classifyImageFile,
  classifyVideoFile,
  classifyVideoUrl,
} from "../api/classifier";
import { extractErrorMessage } from "../api/client";
import AnalysisResultCard from "../components/AnalysisResultCard";
import { DEMO_IMAGE_SAMPLES, DEMO_VIDEO_SAMPLE } from "../data/samples";

const { Title, Paragraph, Text } = Typography;
const { Dragger } = Upload;

const MAX_IMAGE_MB = 10;
const MAX_VIDEO_MB = 25;
const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/bmp",
  "image/gif",
]);
const ALLOWED_VIDEO_EXT = /\.(mp4|webm|mov|m4v|avi|mkv)$/i;

const HomePage = () => {
  const [activeTab, setActiveTab] = useState("image");
  const [isProcessing, setIsProcessing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [previewImageUrl, setPreviewImageUrl] = useState(null);
  const [previewVideoUrl, setPreviewVideoUrl] = useState(null);
  const [videoUrlInput, setVideoUrlInput] = useState("");

  useEffect(() => {
    return () => {
      if (previewImageUrl?.startsWith("blob:"))
        URL.revokeObjectURL(previewImageUrl);
      if (previewVideoUrl?.startsWith("blob:"))
        URL.revokeObjectURL(previewVideoUrl);
    };
  }, [previewImageUrl, previewVideoUrl]);

  const setLocalPreview = (type, url) => {
    if (type === "image") {
      if (previewImageUrl?.startsWith("blob:"))
        URL.revokeObjectURL(previewImageUrl);
      setPreviewImageUrl(url);
    } else {
      if (previewVideoUrl?.startsWith("blob:"))
        URL.revokeObjectURL(previewVideoUrl);
      setPreviewVideoUrl(url);
    }
  };

  const runImageClassification = async (file) => {
    if (file.type && !ALLOWED_IMAGE_MIME.has(file.type)) {
      message.error("Unsupported image format. Please use PNG, JPG, or WebP.");
      return;
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      message.error(`Image exceeds the ${MAX_IMAGE_MB} MB limit.`);
      return;
    }

    setLocalPreview("image", URL.createObjectURL(file));
    setAnalysisResult(null);
    setIsProcessing(true);

    try {
      const data = await classifyImageFile(file);
      setAnalysisResult(data);
      message.success(`Classified as ${data.top_class}`);
    } catch (error) {
      message.error(extractErrorMessage(error, "Image classification failed."));
    } finally {
      setIsProcessing(false);
    }
  };

  const runVideoClassification = async (file) => {
    if (!ALLOWED_VIDEO_EXT.test(file.name)) {
      message.error("Unsupported video format. Use MP4, WebM, MOV, or AVI.");
      return;
    }
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
      message.error(`Video exceeds the ${MAX_VIDEO_MB} MB limit.`);
      return;
    }

    setLocalPreview("video", URL.createObjectURL(file));
    setAnalysisResult(null);
    setIsProcessing(true);

    try {
      const data = await classifyVideoFile(file);
      setAnalysisResult(data);
      message.success(
        `Video analyzed (${data.keyframes?.length || 0} keyframes)`,
      );
    } catch (error) {
      message.error(extractErrorMessage(error, "Video classification failed."));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleVideoUrlSubmit = async () => {
    const trimmed = videoUrlInput.trim();
    if (!trimmed) {
      message.warning("Paste a public http(s) video URL first.");
      return;
    }
    setLocalPreview("video", null);
    setAnalysisResult(null);
    setIsProcessing(true);

    try {
      const data = await classifyVideoUrl(trimmed);
      setAnalysisResult(data);
      message.success("Remote video keyframes analyzed.");
    } catch (error) {
      message.error(
        extractErrorMessage(error, "Could not process remote video URL."),
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRunDemoSample = async (sample, mode) => {
    if (isProcessing) return;
    try {
      const response = await fetch(sample.path);
      if (!response.ok) throw new Error("Sample asset not found");
      const blob = await response.blob();
      const file = new File([blob], sample.filename, { type: sample.mimeType });
      if (mode === "image") {
        setActiveTab("image");
        await runImageClassification(file);
      } else {
        setActiveTab("video");
        await runVideoClassification(file);
      }
    } catch {
      message.error("Could not load demo sample asset.");
    }
  };

  const tabItems = [
    {
      key: "image",
      label: (
        <Space size={6}>
          <PictureOutlined />
          <span>Image Classifier</span>
        </Space>
      ),
      children: (
        <Space direction="vertical" size={16} style={{ width: "100%" }}>
          <Dragger
            accept="image/png,image/jpeg,image/webp,image/bmp,image/gif"
            showUploadList={false}
            disabled={isProcessing}
            customRequest={({ file }) => runImageClassification(file)}
          >
            <p className="ant-upload-drag-icon">
              <InboxOutlined style={{ color: "#4f46e5" }} />
            </p>
            <p className="ant-upload-text">
              Drop an image here or click to upload
            </p>
            <p className="ant-upload-hint">
              PNG, JPG, WebP up to {MAX_IMAGE_MB} MB · Compressed WebP thumbnail
              saved to Neon
            </p>
          </Dragger>

          {previewImageUrl && (
            <div style={{ textAlign: "center" }}>
              <img
                src={previewImageUrl}
                alt="Selected input"
                style={{
                  maxWidth: "100%",
                  maxHeight: 240,
                  borderRadius: 10,
                  boxShadow: "0 4px 12px rgba(15, 23, 42, 0.1)",
                }}
              />
            </div>
          )}

          <div>
            <Space size={6} style={{ marginBottom: 10 }}>
              <ThunderboltOutlined style={{ color: "#4f46e5" }} />
              <Text strong>One-Click Demo Samples</Text>
            </Space>
            <Row gutter={[10, 10]}>
              {DEMO_IMAGE_SAMPLES.map((sample) => (
                <Col xs={8} key={sample.id}>
                  <Card
                    hoverable
                    size="small"
                    styles={{ body: { padding: 8 } }}
                    onClick={() => handleRunDemoSample(sample, "image")}
                    style={{ borderRadius: 10, overflow: "hidden" }}
                    cover={
                      <img
                        src={sample.path}
                        alt={sample.label}
                        style={{ height: 74, objectFit: "cover" }}
                      />
                    }
                  >
                    <Text
                      strong
                      style={{ fontSize: 12, display: "block" }}
                      ellipsis
                    >
                      {sample.label}
                    </Text>
                    <Text type="secondary" style={{ fontSize: 11 }}>
                      {sample.hint}
                    </Text>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        </Space>
      ),
    },
    {
      key: "video",
      label: (
        <Space size={6}>
          <VideoCameraOutlined />
          <span>Video Keyframe Classifier</span>
        </Space>
      ),
      children: (
        <Space direction="vertical" size={16} style={{ width: "100%" }}>
          <Dragger
            accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v,.avi"
            showUploadList={false}
            disabled={isProcessing}
            customRequest={({ file }) => runVideoClassification(file)}
          >
            <p className="ant-upload-drag-icon">
              <VideoCameraOutlined style={{ color: "#7c3aed" }} />
            </p>
            <p className="ant-upload-text">
              Drop a short video clip or click to upload
            </p>
            <p className="ant-upload-hint">
              MP4, WebM, MOV up to {MAX_VIDEO_MB} MB · Samples up to 6
              keyframes, raw video discarded
            </p>
          </Dragger>

          {previewVideoUrl && (
            <video
              src={previewVideoUrl}
              controls
              muted
              style={{
                width: "100%",
                maxHeight: 220,
                borderRadius: 10,
                background: "#0f172a",
              }}
            />
          )}

          <Card
            size="small"
            style={{ borderRadius: 10, background: "#f8fafc" }}
          >
            <Space
              style={{ width: "100%", justifyContent: "space-between" }}
              wrap
            >
              <div>
                <Text strong style={{ display: "block" }}>
                  {DEMO_VIDEO_SAMPLE.label}
                </Text>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {DEMO_VIDEO_SAMPLE.hint}
                </Text>
              </div>
              <Button
                type="primary"
                icon={<PlayCircleOutlined />}
                loading={isProcessing}
                onClick={() => handleRunDemoSample(DEMO_VIDEO_SAMPLE, "video")}
              >
                Run Demo Video
              </Button>
            </Space>
          </Card>

          <Divider style={{ margin: "4px 0" }}>
            <Text type="secondary" style={{ fontSize: 12 }}>
              Or classify from public video URL
            </Text>
          </Divider>

          <Space.Compact style={{ width: "100%" }}>
            <Input
              prefix={<LinkOutlined style={{ color: "#94a3b8" }} />}
              placeholder="https://example.com/clip.mp4"
              value={videoUrlInput}
              onChange={(e) => setVideoUrlInput(e.target.value)}
              disabled={isProcessing}
            />
            <Button
              type="default"
              loading={isProcessing}
              onClick={handleVideoUrlSubmit}
            >
              Analyze URL
            </Button>
          </Space.Compact>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ maxWidth: 1180, margin: "0 auto" }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ marginBottom: 6 }}>
          Multimodal Vision Ensemble
        </Title>
        <Paragraph style={{ color: "#475569", marginBottom: 0 }}>
          Soft-voting PyTorch classifier combining <strong>ResNet50</strong>,{" "}
          <strong>EfficientNet-B0</strong>, and <strong>MobileNet-V3</strong>{" "}
          across images and sampled video keyframes, persisted with Neon
          Postgres and Neon Object Storage.
        </Paragraph>
      </div>

      <Row gutter={[24, 24]} align="top">
        <Col xs={24} lg={10}>
          <Card
            style={{
              borderRadius: 14,
              boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
            }}
          >
            <Tabs
              activeKey={activeTab}
              onChange={setActiveTab}
              items={tabItems}
            />
          </Card>
        </Col>

        <Col xs={24} lg={14}>
          <AnalysisResultCard result={analysisResult} loading={isProcessing} />
          {analysisResult?.id && (
            <div style={{ marginTop: 12, textAlign: "right" }}>
              <Link to={`/analysis/${analysisResult.id}`}>
                <Button
                  type="link"
                  icon={<ArrowRightOutlined />}
                  iconPlacement="end"
                >
                  Open Permanent Detail Report
                </Button>
              </Link>
            </div>
          )}
        </Col>
      </Row>
    </div>
  );
};

export default HomePage;
