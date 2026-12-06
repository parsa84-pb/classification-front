import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  message,
  Row,
  Spin,
  Tag,
} from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { fetchHistoryDetail } from "../api/classifier";
import { extractErrorMessage, resolveMediaUrl } from "../api/client";
import AnalysisResultCard from "../components/AnalysisResultCard";

const DetailPage = () => {
  const { recordId, frameId } = useParams();
  const targetId = recordId || frameId;
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadDetail = async () => {
      setLoading(true);
      try {
        const data = await fetchHistoryDetail(targetId);
        if (active) setRecord(data);
      } catch (error) {
        message.error(
          extractErrorMessage(error, "Could not load analysis details."),
        );
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDetail();
    return () => {
      active = false;
    };
  }, [targetId]);

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "110px 0" }}>
        <Spin size="large" tip="Loading analysis details..." />
      </div>
    );
  }

  if (!record) {
    return (
      <Empty
        description="Analysis record not found."
        style={{ padding: "80px 0" }}
      >
        <Button type="primary" onClick={() => navigate("/gallery")}>
          Back to History
        </Button>
      </Empty>
    );
  }

  return (
    <div style={{ maxWidth: 1180, margin: "0 auto" }}>
      <Button
        type="link"
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate("/gallery")}
        style={{ padding: 0, marginBottom: 16 }}
      >
        Back to History Gallery
      </Button>

      <Row gutter={[24, 24]} align="top">
        <Col xs={24} lg={9}>
          <Card style={{ borderRadius: 14 }}>
            <img
              src={resolveMediaUrl(record.thumbnail_url)}
              alt={record.top_class}
              style={{
                width: "100%",
                maxHeight: 360,
                objectFit: "cover",
                borderRadius: 10,
                display: "block",
              }}
            />

            <Descriptions
              title="Record Metadata"
              column={1}
              bordered
              size="small"
              style={{ marginTop: 20 }}
            >
              <Descriptions.Item label="Media Type">
                <Tag color={record.media_type === "video" ? "purple" : "blue"}>
                  {record.media_type === "video" ? "Video Keyframes" : "Image"}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Source">
                {record.source_label || "Upload"}
              </Descriptions.Item>
              <Descriptions.Item label="Latency">
                {Number(record.inference_time_ms).toFixed(1)} ms
              </Descriptions.Item>
              <Descriptions.Item label="Processed">
                {new Date(record.created_at).toLocaleString()}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} lg={15}>
          <AnalysisResultCard result={record} />
        </Col>
      </Row>
    </div>
  );
};

export default DetailPage;
