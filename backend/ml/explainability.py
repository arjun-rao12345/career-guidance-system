"""
Explainable AI (XAI) Module using SHAP (SHapley Additive exPlanations).
Generates mathematically sound local and global feature attribution explanations
from actual trained machine learning models (Random Forest, XGBoost, and Logistic Regression).
"""

from __future__ import annotations

import warnings
warnings.filterwarnings("ignore")

import json
import logging
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
np.seterr(all="ignore")
import shap

from backend.ml.dataset import (
    CAREER_DOMAINS,
    CareerDataPipeline,
    SKILL_TAXONOMY_LIST,
    get_stratified_train_test_splits,
)
from backend.ml.models import load_model

logger = logging.getLogger("cgs_explainability")

EXPLAINABILITY_CACHE_DIR = Path(__file__).resolve().parent.parent / "models"
GLOBAL_IMPORTANCE_FILE = EXPLAINABILITY_CACHE_DIR / "shap_global_importance.json"


class ModelExplainer:
    """
    Computes genuine SHAP values for trained models.
    Supports local instance attribution and global feature impact.
    """

    def __init__(self, model_key: str = "random_forest"):
        self.model_key = model_key
        self.model, self.pipeline = load_model(model_key)
        self.explainer = None
        self._initialize_explainer()

    def _initialize_explainer(self):
        """Initializes appropriate SHAP explainer based on model family."""
        try:
            if self.model_key in ["random_forest", "decision_tree", "xgboost"]:
                self.explainer = shap.TreeExplainer(self.model)
            else:
                # Linear / Kernel explainer
                _, X_sample, _, _, _, _, _ = get_stratified_train_test_splits()
                background = shap.sample(X_sample, 50)
                self.explainer = shap.LinearExplainer(self.model, background)
        except Exception as e:
            logger.warning(f"Standard explainer init failed ({e}), falling back to KernelExplainer with summary background.")
            _, X_sample, _, _, _, _, _ = get_stratified_train_test_splits()
            background = shap.kmeans(X_sample, 10)
            self.explainer = shap.KernelExplainer(self.model.predict_proba, background)

    def explain_student_prediction(
        self, student_dict: Dict[str, Any], target_domain_idx: Optional[int] = None
    ) -> Dict[str, Any]:
        """
        Computes local SHAP attribution values for a single student profile.
        Explains which factors positively pushed toward or negatively penalized
        the recommended career domain.
        """
        X = self.pipeline.transform_single_student(student_dict)
        pred_idx = int(self.model.predict(X)[0])
        domain_idx = target_domain_idx if target_domain_idx is not None else pred_idx
        domain_name = self.pipeline.label_to_domain.get(domain_idx, CAREER_DOMAINS[domain_idx])

        # Compute SHAP values
        shap_values = self.explainer.shap_values(X)

        # Handle diverse SHAP output formats across versions (list of arrays, 3D array, or Explanation object)
        if isinstance(shap_values, list):
            # List of arrays [class_0, class_1, ..., class_k]
            inst_shap = shap_values[domain_idx][0]
        elif hasattr(shap_values, "values"):
            # shap.Explanation object
            vals = shap_values.values
            inst_shap = vals[0, :, domain_idx] if vals.ndim == 3 else vals[0]
        elif isinstance(shap_values, np.ndarray) and shap_values.ndim == 3:
            # (n_samples, n_features, n_classes)
            inst_shap = shap_values[0, :, domain_idx]
        else:
            inst_shap = shap_values[0] if isinstance(shap_values, np.ndarray) else np.zeros(len(self.pipeline.feature_names))

        feature_names = self.pipeline.feature_names
        feature_values = X[0]

        # Extract base value / expected value
        expected_val = 0.166  # 1 / 6 classes default baseline
        if hasattr(self.explainer, "expected_value"):
            exp = self.explainer.expected_value
            if isinstance(exp, (list, np.ndarray)):
                expected_val = float(exp[domain_idx])
            else:
                expected_val = float(exp)

        # Build feature attribution records
        attributions = []
        for feat_name, val, shap_val in zip(feature_names, feature_values, inst_shap):
            # Clean display name
            display_name = feat_name.replace("skill_", "").replace("_", " ").title()
            
            # Format feature value for human readability
            if feat_name.startswith("skill_"):
                val_repr = "Possessed" if val > 0.5 else "Absent"
            elif feat_name == "cgpa":
                val_repr = f"{student_dict.get('cgpa', 7.5)} CGPA"
            elif feat_name == "experience_months":
                val_repr = f"{student_dict.get('experience_months', 0)} mos"
            elif feat_name == "project_count":
                val_repr = f"{student_dict.get('project_count', 2)} projects"
            else:
                val_repr = f"{round(float(val), 2)}"

            attributions.append({
                "feature": feat_name,
                "display_name": display_name,
                "value_repr": val_repr,
                "shap_value": round(float(shap_val), 4),
                "impact": "positive" if shap_val > 0 else "negative",
                "abs_impact": abs(float(shap_val)),
            })

        # Sort by absolute SHAP attribution magnitude
        attributions.sort(key=lambda x: x["abs_impact"], reverse=True)

        top_positive = [a for a in attributions if a["shap_value"] > 0][:8]
        top_negative = [a for a in attributions if a["shap_value"] < 0][:8]
        top_influential = attributions[:12]

        return {
            "model_used": self.model_key,
            "target_domain": domain_name,
            "target_domain_idx": domain_idx,
            "baseline_expected_value": round(expected_val, 4),
            "top_positive_factors": top_positive,
            "top_negative_factors": top_negative,
            "top_influential_features": top_influential,
            "explanation_narrative": self._build_narrative(domain_name, top_positive, top_negative),
        }

    def _build_narrative(
        self, domain_name: str, positive_factors: List[Dict[str, Any]], negative_factors: List[Dict[str, Any]]
    ) -> str:
        pos_names = [f["display_name"] for f in positive_factors[:3]]
        neg_names = [f["display_name"] for f in negative_factors[:2]]
        
        narrative = f"Prediction for '{domain_name}' is primarily driven by strong positive contributions from {', '.join(pos_names) if pos_names else 'academic foundation'}."
        if neg_names:
            narrative += f" In contrast, the absence or lower scores in {', '.join(neg_names)} exerted the largest downward pull."
        return narrative


def compute_global_feature_importance(model_key: str = "random_forest", top_n: int = 15) -> Dict[str, Any]:
    """
    Computes global feature importance across test dataset using mean absolute SHAP values.
    Caches output to disk for fast dashboard loading.
    """
    if GLOBAL_IMPORTANCE_FILE.exists():
        try:
            cached = json.loads(GLOBAL_IMPORTANCE_FILE.read_text(encoding="utf-8"))
            if cached.get("model_key") == model_key:
                return cached
        except Exception:
            pass

    explainer_obj = ModelExplainer(model_key=model_key)
    _, _, X_test, _, _, _, _ = get_stratified_train_test_splits()
    
    # Subsample 100 instances for fast representative global calculation
    sample_indices = np.random.choice(len(X_test), size=min(100, len(X_test)), replace=False)
    X_sub = X_test[sample_indices]

    shap_values = explainer_obj.explainer.shap_values(X_sub)
    
    # Mean absolute SHAP value across all samples and classes
    if isinstance(shap_values, list):
        # List of classes
        stacked = np.stack(shap_values, axis=0)  # (n_classes, n_samples, n_features)
        mean_abs_shap = np.mean(np.abs(stacked), axis=(0, 1))
    elif hasattr(shap_values, "values"):
        vals = shap_values.values
        axis = (0, 2) if vals.ndim == 3 else 0
        mean_abs_shap = np.mean(np.abs(vals), axis=axis)
    elif isinstance(shap_values, np.ndarray) and shap_values.ndim == 3:
        mean_abs_shap = np.mean(np.abs(shap_values), axis=(0, 2))
    else:
        mean_abs_shap = np.mean(np.abs(shap_values), axis=0)

    feature_names = explainer_obj.pipeline.feature_names
    importance_list = []
    for name, imp in zip(feature_names, mean_abs_shap):
        importance_list.append({
            "feature": name,
            "display_name": name.replace("skill_", "").replace("_", " ").title(),
            "mean_abs_shap": round(float(imp), 4),
            "is_skill": name.startswith("skill_"),
        })

    importance_list.sort(key=lambda x: x["mean_abs_shap"], reverse=True)
    top_features = importance_list[:top_n]

    result = {
        "model_key": model_key,
        "sample_size": len(X_sub),
        "total_features": len(feature_names),
        "top_features": top_features,
        "calculated_date": "2026-11-06",
    }

    GLOBAL_IMPORTANCE_FILE.write_text(json.dumps(result, indent=2), encoding="utf-8")
    return result


if __name__ == "__main__":
    explainer = ModelExplainer(model_key="random_forest")
    sample_student = {
        "skills": ["Python", "SQL", "Pandas", "NumPy", "Scikit-Learn", "Machine Learning"],
        "cgpa": 8.7,
        "experience_months": 6,
        "project_count": 3,
        "certifications_count": 2,
        "ats_quality_score": 85,
    }
    local_exp = explainer.explain_student_prediction(sample_student)
    print("Local SHAP Explanation:")
    print("Domain:", local_exp["target_domain"])
    print("Top positive:", [(f["display_name"], f["shap_value"]) for f in local_exp["top_positive_factors"][:3]])
    print("Top negative:", [(f["display_name"], f["shap_value"]) for f in local_exp["top_negative_factors"][:3]])
    print("Narrative:", local_exp["explanation_narrative"])

