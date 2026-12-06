import { apiClient } from "./client";

export async function fetchHealth(warmup = false) {
  const params = warmup ? { warmup: "1" } : undefined;
  const response = await apiClient.get("/api/health/", {
    params,
    timeout: 15000,
  });
  return response.data;
}

export async function classifyImageFile(file) {
  const formData = new FormData();
  formData.append("image", file);
  const response = await apiClient.post("/api/image/classify/", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function classifyVideoFile(file) {
  const formData = new FormData();
  formData.append("video", file);
  const response = await apiClient.post("/api/video/classify/", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function classifyVideoUrl(url) {
  const response = await apiClient.post("/api/video/classify/", { url });
  return response.data;
}

export async function fetchHistory(mediaType = null) {
  const params =
    mediaType && mediaType !== "all" ? { media_type: mediaType } : undefined;
  const response = await apiClient.get("/api/history/", { params });
  return response.data;
}

export async function fetchHistoryDetail(recordId) {
  const response = await apiClient.get(`/api/history/${recordId}/`);
  return response.data;
}

export async function deleteHistoryRecord(recordId) {
  await apiClient.delete(`/api/history/${recordId}/`);
}
