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

// ============================================================================
// ADVANCED AI / ML SERVICES
// ============================================================================

export async function fetchModelPerformance() {
  const { data } = await apiClient.get(ENDPOINTS.aiModelPerformance);
  return data;
}

export async function fetchModelInformation() {
  const { data } = await apiClient.get(ENDPOINTS.aiModelInfo);
  return data;
}

export async function predictCareer(profile, model = "random_forest", compareAll = true) {
  const { data } = await apiClient.post(ENDPOINTS.aiCareerPredict, {
    profile,
    model,
    compare_all_models: compareAll
  });
  return data;
}

export async function fetchPredictionExplanation(profile, model = "random_forest", targetDomainIdx = null) {
  const { data } = await apiClient.post(ENDPOINTS.aiExplainPrediction, {
    profile,
    model,
    target_domain_idx: targetDomainIdx
  });
  return data;
}

export async function fetchHybridRecommendations(profile, model = "random_forest") {
  const { data } = await apiClient.post(ENDPOINTS.aiJobRecommendations, profile, {
    params: { model }
  });
  return data;
}

export async function compareSemanticMatch(matchPayload) {
  const { data } = await apiClient.post(ENDPOINTS.aiSemanticMatch, matchPayload);
  return data;
}

export async function fetchSkillGap(studentSkills, targetRole) {
  const { data } = await apiClient.post(ENDPOINTS.aiSkillGap, {
    student_skills: studentSkills,
    target_role: targetRole
  });
  return data;
}

export async function fetchCareerClusters(profile = null) {
  const { data } = await apiClient.post(ENDPOINTS.aiCareerClusters, profile || {});
  return data;
}

export async function triggerModelRetraining() {
  const { data } = await apiClient.post(ENDPOINTS.aiTrainModels);
  return data;
}
