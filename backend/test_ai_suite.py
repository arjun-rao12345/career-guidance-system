"""
Comprehensive Test Suite for Upgraded AI/ML Career Guidance System.
Verifies:
1. Dataset pipeline & reproducible preprocessing
2. All 5 ML algorithms (Logistic Regression, Decision Tree, Random Forest, SVM, XGBoost)
3. SHAP local & global explainability
4. Sentence-BERT semantic matching & transferable skills
5. K-Means unsupervised clustering
6. Hybrid recommendations & Job readiness scoring
7. FastAPI AI endpoints
"""

import unittest
from fastapi.testclient import TestClient

from backend.main import app
from backend.ml.dataset import CareerDataPipeline, get_stratified_train_test_splits
from backend.ml.models import (
    MODEL_CONFIGS,
    load_model,
    predict_career_domain,
    load_evaluation_summary,
)
from backend.ml.explainability import ModelExplainer, compute_global_feature_importance
from backend.ml.semantic_matcher import SemanticMatcher
from backend.ml.clustering import CareerClusterEngine
from backend.ml.recommendation_engine import IntelligentRecommendationEngine


class TestAIMLCareerSystem(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)
        cls.sample_profile = {
            "skills": ["Python", "SQL", "Pandas", "NumPy", "Scikit-Learn", "Machine Learning"],
            "cgpa": 8.7,
            "experience_months": 6,
            "project_count": 3,
            "certifications_count": 2,
            "communication_score": 7.5,
            "problem_solving_score": 8.0,
            "teamwork_score": 7.5,
            "ats_quality_score": 85,
        }

    def test_01_dataset_pipeline(self):
        pipeline, X_tr, X_te, y_tr, y_te, tr_df, te_df = get_stratified_train_test_splits()
        self.assertEqual(X_tr.shape[1], 64)
        self.assertEqual(X_te.shape[1], 64)
        self.assertEqual(len(X_tr) + len(X_te), 1500)
        self.assertEqual(len(y_tr), len(X_tr))

    def test_02_five_ml_algorithms_prediction(self):
        for model_key in MODEL_CONFIGS.keys():
            res = predict_career_domain(self.sample_profile, model_key=model_key)
            self.assertIn("predicted_domain", res)
            self.assertIn("probabilities", res)
            self.assertGreaterEqual(res["confidence_percent"], 0.0)
            self.assertLessEqual(res["confidence_percent"], 100.0)

    def test_03_shap_explainability(self):
        explainer = ModelExplainer(model_key="random_forest")
        explanation = explainer.explain_student_prediction(self.sample_profile)
        self.assertIn("top_positive_factors", explanation)
        self.assertIn("top_negative_factors", explanation)
        self.assertGreater(len(explanation["top_positive_factors"]), 0)
        
        global_imp = compute_global_feature_importance(model_key="random_forest", top_n=10)
        self.assertIn("top_features", global_imp)
        self.assertEqual(len(global_imp["top_features"]), 10)

    def test_04_sentence_bert_semantic_matching(self):
        matcher = SemanticMatcher()
        res = matcher.compare_matching_techniques(
            resume_text="Python and SQL data analyst",
            student_skills=["Python", "SQL", "Pandas"],
            job_title="Data Scientist",
            job_description="Requires Python, SQL, Statistics, and Tableau.",
            required_skills=["Python", "SQL", "Tableau"],
        )
        self.assertIn("sbert_semantic_percent", res)
        self.assertIn("tfidf_cosine_percent", res)
        self.assertIn("keyword_match_percent", res)

    def test_05_kmeans_clustering(self):
        engine = CareerClusterEngine()
        cluster_assignment = engine.assign_student_cluster(self.sample_profile)
        self.assertIn("cluster_id", cluster_assignment)
        self.assertIn("persona_title", cluster_assignment)
        self.assertIn("student_2d_coords", cluster_assignment)

    def test_06_hybrid_recommendations(self):
        engine = IntelligentRecommendationEngine()
        recs = engine.generate_comprehensive_recommendations(self.sample_profile)
        self.assertIn("recommendations", recs)
        self.assertEqual(len(recs["recommendations"]), 5)
        top_rec = recs["recommendations"][0]
        self.assertIn("recommendation_score", top_rec)
        self.assertIn("score_breakdown", top_rec)
        self.assertIn("learning_roadmap", top_rec)
        self.assertIn("certifications", top_rec)

    def test_07_fastapi_endpoints(self):
        # 1. Model Info
        resp = self.client.get("/api/ai/model-information")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["algorithms_count"], 5)

        # 2. Model Performance
        resp = self.client.get("/api/ai/model-performance")
        self.assertEqual(resp.status_code, 200)
        self.assertIn("models", resp.json())

        # 3. Career Predict
        resp = self.client.post("/api/ai/career-predict", json={
            "profile": self.sample_profile,
            "model": "random_forest",
            "compare_all_models": True
        })
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(len(resp.json()["multi_model_comparisons"]), 5)

        # 4. Explain Prediction
        resp = self.client.post("/api/ai/explain-prediction", json={
            "profile": self.sample_profile,
            "model": "random_forest"
        })
        self.assertEqual(resp.status_code, 200)
        self.assertIn("local_explanation", resp.json())

        # 5. Job Recommendations
        resp = self.client.post("/api/ai/job-recommendations", json=self.sample_profile)
        self.assertEqual(resp.status_code, 200)
        self.assertTrue(resp.json()["success"])

        # 6. Skill Gap
        resp = self.client.post("/api/ai/skill-gap", json={
            "student_skills": self.sample_profile["skills"],
            "target_role": "Data Scientist"
        })
        self.assertEqual(resp.status_code, 200)
        self.assertIn("recommended_learning_sequence", resp.json())


if __name__ == "__main__":
    unittest.main()

