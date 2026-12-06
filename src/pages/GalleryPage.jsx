import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  Col,
  Empty,
  message,
  Popconfirm,
  Row,
  Segmented,
  Space,
  Spin,
  Tag,
  Typography,
} from "antd";
import {
  CalendarOutlined,
  DeleteOutlined,
  EyeOutlined,
  PictureOutlined,
  ThunderboltOutlined,
  VideoCameraOutlined,
} from "@ant-design/icons";
import { deleteHistoryRecord, fetchHistory } from "../api/classifier";
import { extractErrorMessage, resolveMediaUrl } from "../api/client";

const { Title, Paragraph, Text } = Typography;

function formatLabel(label) {
  if (!label) return "Unknown";
  return label.replace(/_/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
}

const GalleryPage = () => {
  const [records, setRecords] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadHistory = useCallback(async (mediaFilter) => {
    setLoading(true);
    try {
      const data = await fetchHistory(mediaFilter);
      setRecords(data);
    } catch (error) {
      message.error(
        extractErrorMessage(error, "Could not load classification history."),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory(filter);
  }, [filter, loadHistory]);

  const handleDelete = async (id) => {
    try {
      await deleteHistoryRecord(id);
      setRecords((prev) => prev.filter((item) => item.id !== id));
      message.success("Classification removed.");
    } catch (error) {
      message.error(extractErrorMessage(error, "Failed to delete record."));
    }
  };

  return (
    <div style={{ maxWidth: 1180, margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          gap: 16,
          marginBottom: 24,
          paddingBottom: 16,
          borderBottom: "1px solid #e2e8f0",
        }}
      >
        <div>
          <Title level={2} style={{ marginBottom: 4 }}>
            Classification History
          </Title>
          <Paragraph style={{ color: "#475569", marginBottom: 0 }}>
            Persisted predictions in Neon Postgres paired with compressed WebP
            thumbnails in Neon Object Storage.
          </Paragraph>
        </div>

        <Segmented
          value={filter}
          onChange={setFilter}
          options={[
            { label: "All", value: "all" },
            { label: "Images", value: "image", icon: <PictureOutlined /> },
            { label: "Videos", value: "video", icon: <VideoCameraOutlined /> },
          ]}
        />
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "90px 0" }}>
          <Spin size="large" tip="Loading Neon history..." />
        </div>
      ) : records.length === 0 ? (
        <Empty
          style={{ padding: "70px 0" }}
          description="No classifications recorded yet. Run an image or video sample to populate history."
        >
          <Button type="primary" onClick={() => navigate("/")}>
            Open Classifier
          </Button>
        </Empty>
      ) : (
        <Row gutter={[20, 20]}>
          {records.map((item) => (
            <Col xs={24} sm={12} md={8} lg={6} key={item.id}>
              <Card
                hoverable
                style={{ borderRadius: 12, overflow: "hidden" }}
                cover={
                  <div
                    onClick={() => navigate(`/analysis/${item.id}`)}
                    style={{
                      height: 175,
                      background: "#f1f5f9",
                      position: "relative",
                      cursor: "pointer",
                      overflow: "hidden",
                    }}
                  >
                    <img
                      src={resolveMediaUrl(item.thumbnail_url)}
                      alt={item.top_class}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                    <Tag
                      color={item.media_type === "video" ? "purple" : "blue"}
                      style={{
                        position: "absolute",
                        top: 10,
                        left: 10,
                        margin: 0,
                      }}
                    >
                      {item.media_type === "video"
                        ? `Video · ${item.keyframe_count}f`
                        : "Image"}
                    </Tag>
                  </div>
                }
                actions={[
                  <Button
                    key="view"
                    type="text"
                    size="small"
                    icon={<EyeOutlined />}
                    onClick={() => navigate(`/analysis/${item.id}`)}
                  >
                    Inspect
                  </Button>,
                  <Popconfirm
                    key="delete"
                    title="Delete this record and its stored thumbnails?"
                    onConfirm={() => handleDelete(item.id)}
                    okText="Delete"
                    okButtonProps={{ danger: true }}
                  >
                    <Button
                      type="text"
                      size="small"
                      danger
                      icon={<DeleteOutlined />}
                    >
                      Delete
                    </Button>
                  </Popconfirm>,
                ]}
              >
                <Text
                  strong
                  ellipsis={{ tooltip: formatLabel(item.top_class) }}
                  style={{ fontSize: 15, display: "block" }}
                >
                  {formatLabel(item.top_class)}
                </Text>

                <Space size={8} style={{ marginTop: 6 }} wrap>
                  <Tag color="success" style={{ margin: 0 }}>
                    {Number(item.top_confidence).toFixed(1)}%
                  </Tag>
                  <Tag icon={<ThunderboltOutlined />} style={{ margin: 0 }}>
                    {Number(item.inference_time_ms).toFixed(0)} ms
                  </Tag>
                </Space>

                <div
                  style={{
                    marginTop: 10,
                    color: "#64748b",
                    fontSize: 12,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <CalendarOutlined />
                  <span>{new Date(item.created_at).toLocaleString()}</span>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
};

export default GalleryPage;
