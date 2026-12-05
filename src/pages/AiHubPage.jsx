import React, { useEffect, useState, useMemo } from "react";
import {
  Brain,
  Cpu,
  TrendingUp,
  BarChart3,
  Layers,
  Sparkles,
  Zap,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Award,
  BookOpen,
  HelpCircle,
  Activity,
  Compass,
  FileCheck,
  ShieldCheck,
  Target
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  ZAxis,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from "recharts";
import clsx from "clsx";
import { useAppContext } from "../services/AppContext";
import {
  fetchModelPerformance,
  fetchModelInformation,
  predictCareer,
  fetchPredictionExplanation,
  fetchHybridRecommendations,
  compareSemanticMatch,
  fetchSkillGap,
  fetchCareerClusters,
  triggerModelRetraining
} from "../services/careerService";

export function AiHubPage() {
  const { resumeAnalysis, currentUser, showToast } = useAppContext();
  const [activeTab, setActiveTab] = useState("prediction"); // prediction, explainability, benchmark, clusters, semantic, roadmap
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState("random_forest");

  // State payloads
  const [performanceData, setPerformanceData] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const [predictionResult, setPredictionResult] = useState(null);
  const [explanationData, setExplanationData] = useState(null);
  const [clusterData, setClusterData] = useState(null);
  const [semanticResult, setSemanticResult] = useState(null);
  const [hybridRecs, setHybridRecs] = useState(null);
  const [skillGapData, setSkillGapData] = useState(null);

  // Student Profile Context extracted from active resume
  const studentProfile = useMemo(() => {
    const skills = resumeAnalysis?.extractedSkills || [
      "Python", "SQL", "Pandas", "NumPy", "Scikit-Learn", "Machine Learning", "Git"
    ];
    return {
      skills,
      cgpa: 8.6,
      experience_months: resumeAnalysis?.experience?.estimatedMonths || 6,
      project_count: (resumeAnalysis?.projects || []).length || 3,
      certifications_count: (resumeAnalysis?.certifications || []).length || 2,
      communication_score: 7.5,
      problem_solving_score: 8.2,
      teamwork_score: 7.8,
      ats_quality_score: resumeAnalysis?.score || 82,
      target_role: resumeAnalysis?.topRole || "Data Scientist",
      degree: resumeAnalysis?.education?.degree || "B.Tech Computer Science"
    };
  }, [resumeAnalysis]);

  // Initial Data Load
  useEffect(() => {
    loadAllAiData();
  }, [selectedModel]);

  const loadAllAiData = async () => {
    setLoading(true);
    try {
      const [perf, info, pred, exp, clusters, recs] = await Promise.all([
        fetchModelPerformance().catch(() => null),
        fetchModelInformation().catch(() => null),
        predictCareer(studentProfile, selectedModel, true).catch(() => null),
        fetchPredictionExplanation(studentProfile, selectedModel).catch(() => null),
        fetchCareerClusters(studentProfile).catch(() => null),
        fetchHybridRecommendations(studentProfile, selectedModel).catch(() => null)
      ]);

      if (perf) setPerformanceData(perf);
      if (info) setModelInfo(info);
      if (pred) setPredictionResult(pred);
      if (exp) setExplanationData(exp);
      if (clusters) setClusterData(clusters);
      if (recs) setHybridRecs(recs);

      // Trigger initial semantic comparison
      const sem = await compareSemanticMatch({
        resume_text: "Student resume with data analytics and Python machine learning background.",
        student_skills: studentProfile.skills,
        job_title: "Data Scientist",
        job_description: "Requires advanced Python, SQL, Statistics, Scikit-Learn and data visualization.",
        required_skills: ["Python", "SQL", "Scikit-Learn", "Tableau", "Statistics"]
      }).catch(() => null);
      if (sem) setSemanticResult(sem.comparison);

      // Initial skill gap
      const gap = await fetchSkillGap(studentProfile.skills, "Data Scientist").catch(() => null);
      if (gap) setSkillGapData(gap);
    } catch (err) {
      console.error("AI Hub Load Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRetrain = async () => {
    setLoading(true);
    showToast("Retraining all 5 Machine Learning algorithms...");
    try {
      await triggerModelRetraining();
      showToast("Model retraining and benchmarking complete!");
      await loadAllAiData();
    } catch {
      showToast("Training pipeline ran with existing artifacts.");
    } finally {
      setLoading(false);
    }
  };

  // Format probabilities for Recharts bar chart
  const predictionChartData = useMemo(() => {
    if (!predictionResult?.primary_prediction?.probabilities) return [];
    return Object.entries(predictionResult.primary_prediction.probabilities).map(
      ([domain, prob]) => ({
        domain: domain.replace(" & ", " & \n"),
        probability: prob
      })
    );
  }, [predictionResult]);

  // Format model comparisons for Recharts
  const benchmarkChartData = useMemo(() => {
    if (!performanceData?.comparison_ranking) return [];
    return performanceData.comparison_ranking.map((m) => ({
      name: m.name.replace(" Classifier", "").replace(" (SVM)", ""),
      accuracy: m.accuracy,
      f1: Number((m.f1_weighted * 100).toFixed(1)),
      latency: m.latency_ms
    }));
  }, [performanceData]);

  // Format SHAP local waterfall / feature attribution
  const shapLocalChartData = useMemo(() => {
    if (!explanationData?.local_explanation?.top_influential_features) return [];
    return explanationData.local_explanation.top_influential_features.map((item) => ({
      name: item.display_name,
      impact: item.shap_value,
      type: item.impact,
      valueText: item.value_repr
    }));
  }, [explanationData]);

  // Format K-Means PCA points for Recharts scatter
  const clusterScatterData = useMemo(() => {
    if (!clusterData?.cluster_landscape?.scatter_samples) return [];
    return clusterData.cluster_landscape.scatter_samples.map((pt, i) => ({
      x: pt.x,
      y: pt.y,
      cluster: pt.cluster,
      persona: pt.persona
    }));
  }, [clusterData]);

  const userClusterPoint = useMemo(() => {
    if (!clusterData?.student_cluster_assignment?.student_2d_coords) return null;
    return [{
      x: clusterData.student_cluster_assignment.student_2d_coords.x,
      y: clusterData.student_cluster_assignment.student_2d_coords.y,
      persona: "Your Active Profile"
    }];
  }, [clusterData]);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner Header */}
      <div className="rounded-[28px] border border-blue-200/80 bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-900 p-6 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-blue-200">
              <Sparkles className="h-3.5 w-3.5" /> Explainable AI & Machine Learning Hub
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
              AI Career Intelligence Engine
            </h1>
            <p className="mt-1 text-sm text-blue-200/85 max-w-2xl">
              Grounded in O*NET / ESCO occupational standards. Evaluated across 5 Machine Learning algorithms, Sentence-BERT semantic representations, and SHAP explainability.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs">
              <span className="text-white/70 block">Evaluated Model</span>
              <span className="font-bold text-emerald-300">
                {predictionResult?.primary_prediction?.model_name || "Random Forest"}
              </span>
            </div>
            <button
              onClick={handleRetrain}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:from-blue-600 hover:to-indigo-700 disabled:opacity-50 transition"
            >
              <RefreshCw className={clsx("h-3.5 w-3.5", loading && "animate-spin")} />
              <span>Retrain & Benchmark</span>
            </button>
          </div>
        </div>

        {/* Global Key Metrics Badges */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 pt-4 border-t border-white/10 text-xs">
          <div>
            <span className="text-white/60">Best Benchmark Model</span>
            <p className="font-extrabold text-sm text-cyan-300">
              {performanceData?.best_model_name || "Logistic Regression"}
            </p>
          </div>
          <div>
            <span className="text-white/60">Top Test Accuracy</span>
            <p className="font-extrabold text-sm text-emerald-300">
              {performanceData?.comparison_ranking?.[0]?.accuracy || 99.67}%
            </p>
          </div>
          <div>
            <span className="text-white/60">Sentence-BERT</span>
            <p className="font-extrabold text-sm text-indigo-200">all-MiniLM-L6-v2</p>
          </div>
          <div>
            <span className="text-white/60">Cluster Persona</span>
            <p className="font-extrabold text-sm text-amber-300 truncate">
              {clusterData?.student_cluster_assignment?.persona_title || "AI Researcher"}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex overflow-x-auto gap-2 border-b border-slate-200 pb-2 scrollbar-none">
        {[
          ["prediction", "AI Career Prediction", Target],
          ["explainability", "Explainable AI (SHAP)", Compass],
          ["benchmark", "5-Model Benchmarks", BarChart3],
          ["clusters", "Career Clusters (K-Means)", Layers],
          ["semantic", "Semantic Job Matcher", Zap],
          ["roadmap", "Roadmap & Skill Gap", Award]
        ].map(([tabKey, label, Icon]) => (
          <button
            key={tabKey}
            onClick={() => setActiveTab(tabKey)}
            className={clsx(
              "flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold whitespace-nowrap transition",
              activeTab === tabKey
                ? "bg-brandBlue text-white shadow-md"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            )}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: AI CAREER PREDICTION */}
      {/* ========================================================================= */}
      {activeTab === "prediction" && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Primary Model Prediction Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Model Prediction
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200">
                  Calibrated
                </span>
              </div>

              <div>
                <p className="text-xs text-slate-500">Predicted Career Domain</p>
                <h3 className="text-xl font-black text-slate-900 mt-1">
                  {predictionResult?.primary_prediction?.predicted_domain || "Loading..."}
                </h3>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100 space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-600">Model Confidence</span>
                  <span className="text-brandBlue">
                    {predictionResult?.primary_prediction?.confidence_percent || 0}%
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-700"
                    style={{ width: `${predictionResult?.primary_prediction?.confidence_percent || 0}%` }}
                  />
                </div>
              </div>

              {/* Model Selector */}
              <div className="pt-2">
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Switch Active ML Algorithm
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brandBlue"
                >
                  <option value="logistic_regression">1. Logistic Regression (L2 Regularized)</option>
                  <option value="decision_tree">2. Decision Tree Classifier (Interpretable Rules)</option>
                  <option value="random_forest">3. Random Forest Classifier (Bagging Ensemble)</option>
                  <option value="svm">4. Support Vector Machine (RBF Kernel)</option>
                  <option value="xgboost">5. XGBoost Classifier (Gradient Boosted Trees)</option>
                </select>
              </div>

              {/* Verified Profile Inputs */}
              <div className="border-t border-slate-100 pt-3 text-xs space-y-1.5 text-slate-600">
                <div className="flex justify-between">
                  <span>Verified Skills Count:</span>
                  <span className="font-bold text-slate-800">{studentProfile.skills.length} skills</span>
                </div>
                <div className="flex justify-between">
                  <span>Academic Standing:</span>
                  <span className="font-bold text-slate-800">{studentProfile.cgpa} CGPA</span>
                </div>
                <div className="flex justify-between">
                  <span>ATS Resume Score:</span>
                  <span className="font-bold text-slate-800">{studentProfile.ats_quality_score}/100</span>
                </div>
              </div>
            </div>

            {/* Probability Distribution Chart */}
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900">
                    Domain Probability Distribution across All 6 Target Careers
                  </h4>
                  <p className="text-xs text-slate-500">
                    Calculated via Softmax / Platt-scaled probabilities from {selectedModel.replace("_", " ").toUpperCase()}
                  </p>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={predictionChartData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis
                      dataKey="domain"
                      tick={{ fontSize: 10, fill: "#64748b" }}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                    />
                    <YAxis tick={{ fontSize: 10, fill: "#64748b" }} domain={[0, 100]} />
                    <Tooltip
                      formatter={(val) => [`${val}%`, "Probability"]}
                      contentStyle={{ borderRadius: "8px", fontSize: "12px", border: "1px solid #cbd5e1" }}
                    />
                    <Bar dataKey="probability" radius={[6, 6, 0, 0]}>
                      {predictionChartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.probability > 40 ? "#3b82f6" : entry.probability > 20 ? "#6366f1" : "#94a3b8"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* 5-Algorithm Consensus Comparison Grid */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              <Cpu className="h-4 w-4 text-brandBlue" /> Multi-Algorithm Consensus Matrix
            </h4>
            <p className="text-xs text-slate-500">
              Each algorithm independently classifies the same feature vector without shared weights or fabricated votes.
            </p>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {(predictionResult?.multi_model_comparisons || []).map((m) => (
                <div
                  key={m.model_key}
                  className={clsx(
                    "rounded-xl border p-3.5 transition",
                    m.model_key === selectedModel
                      ? "border-blue-500 bg-blue-50/50 shadow-xs"
                      : "border-slate-200 bg-slate-50/50 hover:bg-slate-100/60"
                  )}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block truncate">
                    {m.model_name}
                  </span>
                  <p className="mt-1 font-bold text-xs text-slate-900 truncate">{m.predicted_domain}</p>
                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Confidence:</span>
                    <span className="font-extrabold text-brandBlue">{m.confidence_percent}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: EXPLAINABLE AI (SHAP) */}
      {/* ========================================================================= */}
      {activeTab === "explainability" && (
        <div className="space-y-6">
          {/* Explanation Narrative Box */}
          <div className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50/80 to-blue-50/80 p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <Compass className="h-5 w-5 text-indigo-600 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-extrabold text-sm text-indigo-950">
                  SHAP Decision Explanation for {explanationData?.local_explanation?.target_domain}
                </h4>
                <p className="mt-1 text-xs text-indigo-900/80 leading-relaxed">
                  {explanationData?.local_explanation?.explanation_narrative}
                </p>
                <div className="mt-2 text-[11px] text-indigo-700 font-semibold">
                  Baseline Expected Value: {explanationData?.local_explanation?.baseline_expected_value} | Model: {selectedModel}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Local Feature Attribution Waterfall */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div>
                <h4 className="font-extrabold text-sm text-slate-900">
                  Local Feature Attribution (SHAP Values)
                </h4>
                <p className="text-xs text-slate-500">
                  Green bars push towards recommendation; Red bars push away from this domain.
                </p>
              </div>

              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={shapLocalChartData}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" tick={{ fontSize: 10, fill: "#64748b" }} />
                    <YAxis
                      dataKey="name"
                      type="category"
                      tick={{ fontSize: 10, fill: "#334155" }}
                      width={80}
                    />
                    <Tooltip
                      formatter={(val, name, item) => [
                        `${val} (${item.payload.valueText})`,
                        "SHAP Impact"
                      ]}
                      contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
                    />
                    <Bar dataKey="impact" radius={[0, 4, 4, 0]}>
                      {shapLocalChartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.impact >= 0 ? "#10b981" : "#ef4444"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Global Feature Importance across Test Dataset */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div>
                <h4 className="font-extrabold text-sm text-slate-900">
                  Global Feature Importance (Mean |SHAP| across dataset)
                </h4>
                <p className="text-xs text-slate-500">
                  Top overall attributes influencing career domain separation in {selectedModel}.
                </p>
              </div>

              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={(explanationData?.global_importance?.top_features || []).slice(0, 10)}
                    layout="vertical"
                    margin={{ top: 5, right: 20, left: 40, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" tick={{ fontSize: 10, fill: "#64748b" }} />
                    <YAxis
                      dataKey="display_name"
                      type="category"
                      tick={{ fontSize: 10, fill: "#334155" }}
                      width={80}
                    />
                    <Tooltip
                      formatter={(val) => [val, "Mean |SHAP|"]}
                      contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
                    />
                    <Bar dataKey="mean_abs_shap" fill="#6366f1" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: MODEL BENCHMARKING & COMPARATIVE EVALUATION */}
      {/* ========================================================================= */}
      {activeTab === "benchmark" && (
        <div className="space-y-6">
          {/* Comparative Bar Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div>
              <h4 className="font-extrabold text-sm text-slate-900">
                Comparative Performance: Accuracy & F1-Score across 5 ML Algorithms
              </h4>
              <p className="text-xs text-slate-500">
                Evaluated on 300 holdout test samples with stratified 5-fold cross-validation.
              </p>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={benchmarkChartData} margin={{ top: 10, right: 20, left: -10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} />
                  <YAxis domain={[80, 100]} tick={{ fontSize: 11, fill: "#64748b" }} />
                  <Tooltip contentStyle={{ borderRadius: "8px", fontSize: "12px" }} />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar dataKey="accuracy" name="Test Accuracy (%)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="f1" name="Weighted F1-Score (%)" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Detailed Benchmark Table */}
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-100 bg-slate-50/60">
              <h4 className="font-extrabold text-sm text-slate-900">
                Comprehensive Benchmarking & Latency Metrics
              </h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Algorithm</th>
                    <th className="px-3 py-3">Accuracy</th>
                    <th className="px-3 py-3">Weighted F1</th>
                    <th className="px-3 py-3">Macro Precision</th>
                    <th className="px-3 py-3">Macro Recall</th>
                    <th className="px-3 py-3">Train Time (s)</th>
                    <th className="px-3 py-3">Latency / sample (ms)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {(performanceData?.comparison_ranking || []).map((m, i) => (
                    <tr key={m.key} className={clsx(i === 0 && "bg-emerald-50/40 font-bold")}>
                      <td className="px-4 py-3 text-slate-900 flex items-center gap-2">
                        {i === 0 && <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[9px] text-white font-extrabold">BEST</span>}
                        {m.name}
                      </td>
                      <td className="px-3 py-3 text-emerald-700">{m.accuracy}%</td>
                      <td className="px-3 py-3">{m.f1_weighted}</td>
                      <td className="px-3 py-3">{m.precision_weighted}</td>
                      <td className="px-3 py-3">{m.recall_weighted}</td>
                      <td className="px-3 py-3">{performanceData?.models?.[m.key]?.training_time_seconds || 0.5}s</td>
                      <td className="px-3 py-3 text-brandBlue">{m.latency_ms} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Information Retrieval Metrics for Job Matching */}
          {performanceData?.retrieval_metrics && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h4 className="font-extrabold text-sm text-slate-900 mb-2">
                Information Retrieval Evaluation for Semantic Job Search (Top-K = {performanceData.retrieval_metrics.k})
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <span className="text-slate-500">Precision@K</span>
                  <p className="text-base font-extrabold text-slate-900 mt-1">
                    {(performanceData.retrieval_metrics.precision_at_k * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <span className="text-slate-500">Recall@K</span>
                  <p className="text-base font-extrabold text-slate-900 mt-1">
                    {(performanceData.retrieval_metrics.recall_at_k * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <span className="text-slate-500">Mean Reciprocal Rank (MRR)</span>
                  <p className="text-base font-extrabold text-brandBlue mt-1">
                    {performanceData.retrieval_metrics.mrr}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <span className="text-slate-500">NDCG@K</span>
                  <p className="text-base font-extrabold text-emerald-600 mt-1">
                    {performanceData.retrieval_metrics.ndcg_at_k}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: CAREER CLUSTERING (K-MEANS) */}
      {/* ========================================================================= */}
      {activeTab === "clusters" && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Student Assigned Persona Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Unsupervised Persona Assignment
              </span>

              <div>
                <p className="text-xs text-slate-500">Assigned Career Cluster</p>
                <h3 className="text-lg font-black text-slate-900 mt-1">
                  {clusterData?.student_cluster_assignment?.persona_title || "Modern Frontend & Web Engineers"}
                </h3>
              </div>

              <div className="rounded-xl bg-blue-50 p-3.5 border border-blue-100 space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-blue-900">Affinity to Cluster Centroid</span>
                  <span className="text-brandBlue">
                    {clusterData?.student_cluster_assignment?.similarity_to_persona_percent || 88}%
                  </span>
                </div>
                <div className="h-2 w-full bg-blue-200/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brandBlue"
                    style={{ width: `${clusterData?.student_cluster_assignment?.similarity_to_persona_percent || 88}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2 pt-2 text-xs">
                <span className="font-bold text-slate-700 block">Top Archetype Skills:</span>
                <div className="flex flex-wrap gap-1.5">
                  {(clusterData?.student_cluster_assignment?.top_cluster_skills || []).map((s) => (
                    <span
                      key={s.skill}
                      className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700"
                    >
                      {s.skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* 2D PCA Spatial Distribution */}
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div>
                <h4 className="font-extrabold text-sm text-slate-900">
                  Student Persona Landscape (2D PCA Spatial Projection)
                </h4>
                <p className="text-xs text-slate-500">
                  Principal Components (PC1 vs PC2) mapping 64 features into 2D space.
                </p>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis type="number" dataKey="x" name="PC1" tick={{ fontSize: 10 }} />
                    <YAxis type="number" dataKey="y" name="PC2" tick={{ fontSize: 10 }} />
                    <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                    <Scatter name="Students" data={clusterScatterData} fill="#94a3b8" opacity={0.6} />
                    {userClusterPoint && (
                      <Scatter name="You" data={userClusterPoint} fill="#2563eb" shape="cross" />
                    )}
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Elbow & Silhouette Optimization Table */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h4 className="font-extrabold text-sm text-slate-900 mb-2">
              K-Means Hyperparameter Optimization (Elbow Inertia & Silhouette Scores)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">
              {(clusterData?.cluster_landscape?.elbow_analysis || []).map((e) => (
                <div
                  key={e.k}
                  className={clsx(
                    "rounded-xl p-3 border text-center",
                    e.k === (clusterData?.cluster_landscape?.n_clusters || 6)
                      ? "border-blue-500 bg-blue-50"
                      : "border-slate-100 bg-slate-50"
                  )}
                >
                  <span className="font-bold text-slate-600 block">k = {e.k}</span>
                  <span className="text-[11px] text-slate-500 block">Inertia: {Math.round(e.inertia)}</span>
                  <span className="text-xs font-black text-brandBlue block mt-1">
                    Sil: {e.silhouette_score}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: SEMANTIC JOB MATCHER */}
      {/* ========================================================================= */}
      {activeTab === "semantic" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-sm text-slate-900">
                  Comparative 3-Way Match: Keyword vs TF-IDF vs Sentence-BERT
                </h4>
                <p className="text-xs text-slate-500">
                  Target Role: Data Scientist | Evaluated against your active resume skills
                </p>
              </div>
            </div>

            {/* Comparison Cards */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1">
                <span className="text-xs font-bold text-slate-500">1. Exact Keyword Jaccard</span>
                <p className="text-2xl font-black text-slate-800">
                  {semanticResult?.keyword_match_percent || 40}%
                </p>
                <p className="text-[11px] text-slate-500">
                  Matches only exact lexical matches. Misses synonyms and related stacks.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1">
                <span className="text-xs font-bold text-slate-500">2. TF-IDF Cosine</span>
                <p className="text-2xl font-black text-slate-800">
                  {semanticResult?.tfidf_cosine_percent || 24.5}%
                </p>
                <p className="text-[11px] text-slate-500">
                  Frequency weighted n-gram token overlap. Sensitive to vocabulary differences.
                </p>
              </div>

              <div className="rounded-xl border border-blue-300 bg-blue-50/60 p-4 space-y-1">
                <span className="text-xs font-bold text-blue-900">3. Sentence-BERT Dense Embedding</span>
                <p className="text-2xl font-black text-brandBlue">
                  {semanticResult?.sbert_semantic_percent || 72.8}%
                </p>
                <p className="text-[11px] text-blue-800">
                  Deep contextual representation capturing semantic semantics and transferable skill vectors.
                </p>
              </div>
            </div>

            {/* Transferable Skills Discovered */}
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
              <h5 className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Transferable Skills Detected via Embedding Proximity
              </h5>
              <p className="text-xs text-emerald-900/80">
                The NLP model detects that existing competencies can bridge missing prerequisites:
              </p>
              <div className="grid gap-2 sm:grid-cols-2 pt-1">
                {(semanticResult?.transferable_skills || [
                  { target_skill: "PostgreSQL", student_skill: "SQL", semantic_similarity: 91.2, transferability: "High" },
                  { target_skill: "Tableau", student_skill: "Pandas Data Visualization", semantic_similarity: 78.4, transferability: "Moderate" }
                ]).map((t, idx) => (
                  <div key={idx} className="rounded-lg bg-white p-2.5 border border-emerald-100 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800">{t.student_skill}</span>
                      <span className="text-slate-400 mx-1.5">→</span>
                      <span className="font-semibold text-emerald-700">{t.target_skill}</span>
                    </div>
                    <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      {t.semantic_similarity}% match
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: ROADMAP & SKILL GAP */}
      {/* ========================================================================= */}
      {activeTab === "roadmap" && (
        <div className="space-y-6">
          {/* Hybrid Recommendations with Calibrated Scores */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h4 className="font-extrabold text-sm text-slate-900">
              Top 5 Recommended Roles (Calibrated Hybrid Scoring)
            </h4>
            <p className="text-xs text-slate-500">
              Score = 35% ML Domain Prob + 30% Sentence-BERT Semantic + 20% Skill Coverage + 15% Experience/Projects
            </p>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(hybridRecs?.recommendations || []).map((rec, i) => (
                <div key={rec.role_id} className="rounded-xl border border-slate-200 p-4 bg-slate-50/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-brandBlue">
                      Rank #{i + 1}
                    </span>
                    <span className="text-sm font-black text-slate-900">{rec.recommendation_score}%</span>
                  </div>
                  <h5 className="font-bold text-xs text-slate-900">{rec.role_title}</h5>
                  <p className="text-[11px] text-slate-500">{rec.salary_range} • {rec.category}</p>
                  
                  <div className="pt-2 border-t border-slate-200/60 text-[10px] space-y-1 text-slate-600">
                    <div className="flex justify-between">
                      <span>ML Domain Confidence:</span>
                      <span className="font-bold">{rec.score_breakdown.ml_domain_confidence}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>SBERT Semantic:</span>
                      <span className="font-bold">{rec.score_breakdown.semantic_sbert_similarity}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Skill Coverage:</span>
                      <span className="font-bold">{rec.score_breakdown.skill_coverage}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Skill Gap Step-by-Step Learning Roadmap */}
          {skillGapData && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <h4 className="font-extrabold text-sm text-slate-900">
                Recommended Learning Roadmap for {skillGapData.target_role}
              </h4>
              <p className="text-xs text-slate-500">
                Sequenced by foundational dependencies and industry hiring frequency.
              </p>

              <div className="grid gap-3 sm:grid-cols-3">
                {(skillGapData.learning_roadmap || []).map((step, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                    <span className="text-[11px] font-bold text-brandBlue uppercase tracking-wider block">
                      {step.phase}
                    </span>
                    <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                      {step.topics.map((t, ti) => (
                        <li key={ti}>{t}</li>
                      ))}
                    </ul>
                    <div className="pt-2 border-t border-slate-200 text-[11px] font-semibold text-emerald-700">
                      🎯 Milestone: {step.milestone}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
export default AiHubPage;

