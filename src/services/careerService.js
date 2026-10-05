import { apiClient } from "./apiClient";
import { ENDPOINTS } from "../api/endpoints";
import { generateClientCareerResponse } from "./aiChatService";

export async function fetchRecommendations() {
  const { data } = await apiClient.get(ENDPOINTS.recommendations);
  return data;
}

export async function fetchJobs() {
  const { data } = await apiClient.get(ENDPOINTS.jobs);
  return data;
}

export async function fetchReports() {
  const { data } = await apiClient.get(ENDPOINTS.reports);
  return data;
}

export async function generateReport() {
  const { data } = await apiClient.post(ENDPOINTS.generateReport);
  return data;
}

export async function applyJob(jobId) {
  const { data } = await apiClient.post(`/jobs/${jobId}/apply`);
  return data;
}

export async function saveJob(jobId) {
  const { data } = await apiClient.post(`/jobs/${jobId}/save`);
  return data;
}

export async function uploadResume(file) {
  const formData = new FormData();
  formData.append("resume", file);
  const { data } = await apiClient.post(ENDPOINTS.uploadResume, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
}

export async function sendChatMessage(messages, userContext = {}) {
  try {
    const { data } = await apiClient.post(ENDPOINTS.chat, {
      messages,
      userContext
    });
    return data;
  } catch (err) {
    // If backend is not running or network fails, use the contextual client engine
    const content = generateClientCareerResponse(messages, userContext);
    return {
      role: "assistant",
      content,
      provider: "cgs-intelligent-engine",
      model: "cgs-career-reasoner-v1"
    };
  }
}

export async function fetchChatStatus() {
  try {
    const { data } = await apiClient.get(ENDPOINTS.chatStatus);
    return data;
  } catch {
    return {
      online: true,
      provider: "Career Guidance Intelligence Engine",
      model: "cgs-career-reasoner-v1",
      has_api_key: false
    };
  }
}
