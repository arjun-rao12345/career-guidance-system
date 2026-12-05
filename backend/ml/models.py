"""
Implementation of Five Machine Learning Algorithms for Career Path Classification:
1. Multinomial Logistic Regression (Calibrated Linear Classifier)
2. Decision Tree Classifier (Interpretable Rule-Based Model)
3. Random Forest Classifier (Bagging Ensemble with OOB Tracking)
4. Support Vector Machine (Kernel SVM with Platt Scaling Probabilities)
5. XGBoost Classifier (Extreme Gradient Boosted Decision Trees)

Includes Hyperparameter Tuning, Stratified 5-Fold Cross-Validation,
Performance Benchmarking, and Serialization.
"""

from __future__ import annotations

import warnings
warnings.filterwarnings("ignore")

import json
import logging
import time
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import joblib
import numpy as np
import pandas as pd
np.seterr(all="ignore")
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import GridSearchCV, StratifiedKFold
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier

from backend.ml.dataset import (
    CAREER_DOMAINS,
    CareerDataPipeline,
    get_stratified_train_test_splits,
)

logger = logging.getLogger("cgs_models")

MODELS_DIR = Path(__file__).resolve().parent.parent / "models"
MODELS_DIR.mkdir(parents=True, exist_ok=True)
EVAL_SUMMARY_PATH = MODELS_DIR / "evaluation_summary.json"
PIPELINE_PATH = MODELS_DIR / "data_pipeline.joblib"


MODEL_CONFIGS: Dict[str, Dict[str, Any]] = {
    "logistic_regression": {
        "name": "Logistic Regression",
        "description": "Multinomial linear model with L2 regularization and balanced class weighting.",
        "estimator": LogisticRegression(
            solver="lbfgs",
            max_iter=1000,
            class_weight="balanced",
            random_state=42,
        ),
        "param_grid": {
            "C": [0.1, 1.0, 5.0, 10.0],
        },
        "file": "logistic_regression.joblib",
    },
    "decision_tree": {
        "name": "Decision Tree Classifier",
        "description": "Single decision tree with depth control for interpretable decision rules.",
        "estimator": DecisionTreeClassifier(
            class_weight="balanced",
            random_state=42,
        ),
        "param_grid": {
            "max_depth": [6, 8, 12, 16],
            "min_samples_split": [2, 5, 10],
            "criterion": ["gini", "entropy"],
        },
        "file": "decision_tree.joblib",
    },
    "random_forest": {
        "name": "Random Forest Classifier",
        "description": "Ensemble of decorrelated decision trees with bootstrap aggregation and feature subsampling.",
        "estimator": RandomForestClassifier(
            class_weight="balanced",
            oob_score=True,
            random_state=42,
            n_jobs=-1,
        ),
        "param_grid": {
            "n_estimators": [50, 100, 200],
            "max_depth": [8, 12, 16],
            "min_samples_split": [2, 4],
        },
        "file": "random_forest.joblib",
    },
    "svm": {
        "name": "Support Vector Machine (SVM)",
        "description": "Kernel-based max-margin classifier with RBF kernel and Platt probability calibration.",
        "estimator": SVC(
            kernel="rbf",
            probability=True,
            class_weight="balanced",
            random_state=42,
        ),
        "param_grid": {
            "C": [0.5, 1.0, 2.0, 5.0],
            "gamma": ["scale", "auto"],
        },
        "file": "svm.joblib",
    },
    "xgboost": {
        "name": "XGBoost Classifier",
        "description": "Extreme Gradient Boosted Trees optimizing multi-class logarithmic loss with shrinkage.",
        "estimator": XGBClassifier(
            objective="multi:softprob",
            eval_metric="mlogloss",
            random_state=42,
            n_jobs=-1,
        ),
        "param_grid": {
            "n_estimators": [50, 100, 150],
            "max_depth": [3, 5, 7],
            "learning_rate": [0.05, 0.1, 0.2],
        },
        "file": "xgboost.joblib",
    },
}


class ModelTrainingSuite:
    """
    Orchestrates the training, hyperparameter tuning, evaluation,
    and serialization of all 5 Machine Learning algorithms.
    """

    def __init__(self, optimize_hyperparameters: bool = True):
        self.optimize_hyperparameters = optimize_hyperparameters
        self.trained_models: Dict[str, Any] = {}
        self.evaluation_results: Dict[str, Any] = {}
        self.pipeline: Optional[CareerDataPipeline] = None

    def train_and_evaluate_all(self) -> Dict[str, Any]:
        """
        Executes full training pipeline on stratified dataset, computes metrics,
        and saves model artifacts.
        """
        logger.info("Initializing dataset splits...")
        pipeline, X_train, X_test, y_train, y_test, _, _ = get_stratified_train_test_splits()
        self.pipeline = pipeline

        # Save fitted data pipeline
        joblib.dump(pipeline, PIPELINE_PATH)
        logger.info(f"Saved fitted data pipeline to {PIPELINE_PATH}")

        results: Dict[str, Any] = {}
        skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

        for key, config in MODEL_CONFIGS.items():
            print(f"\n⚡ Training & Evaluating: {config['name']}...")
            start_train = time.perf_counter()

            if self.optimize_hyperparameters and config["param_grid"]:
                grid_search = GridSearchCV(
                    estimator=config["estimator"],
                    param_grid=config["param_grid"],
                    cv=skf,
                    scoring="f1_weighted",
                    n_jobs=-1,
                )
                grid_search.fit(X_train, y_train)
                best_model = grid_search.best_estimator_
                best_params = grid_search.best_params_
                cv_best_score = float(grid_search.best_score_)
            else:
                best_model = config["estimator"]
                best_model.fit(X_train, y_train)
                best_params = {}
                cv_best_score = 0.0

            train_duration_sec = time.perf_counter() - start_train

            # Inference latency measurement (over test set)
            start_infer = time.perf_counter()
            y_pred = best_model.predict(X_test)
            y_probs = best_model.predict_proba(X_test) if hasattr(best_model, "predict_proba") else None
            infer_duration_ms = (time.perf_counter() - start_infer) * 1000.0
            per_sample_latency_ms = round(infer_duration_ms / len(X_test), 3)

            # Performance Metrics
            acc = float(accuracy_score(y_test, y_pred))
            prec_macro = float(precision_score(y_test, y_pred, average="macro", zero_division=0))
            prec_weighted = float(precision_score(y_test, y_pred, average="weighted", zero_division=0))
            rec_macro = float(recall_score(y_test, y_pred, average="macro", zero_division=0))
            rec_weighted = float(recall_score(y_test, y_pred, average="weighted", zero_division=0))
            f1_mac = float(f1_score(y_test, y_pred, average="macro", zero_division=0))
            f1_wt = float(f1_score(y_test, y_pred, average="weighted", zero_division=0))
            conf_mat = confusion_matrix(y_test, y_pred).tolist()
            cls_report = classification_report(
                y_test,
                y_pred,
                target_names=CAREER_DOMAINS,
                output_dict=True,
                zero_division=0,
            )

            # Save model artifact
            model_path = MODELS_DIR / config["file"]
            joblib.dump(best_model, model_path)
            self.trained_models[key] = best_model

            model_metrics = {
                "key": key,
                "name": config["name"],
                "description": config["description"],
                "accuracy": round(acc, 4),
                "accuracy_percent": round(acc * 100.0, 2),
                "precision_macro": round(prec_macro, 4),
                "precision_weighted": round(prec_weighted, 4),
                "recall_macro": round(rec_macro, 4),
                "recall_weighted": round(rec_weighted, 4),
                "f1_macro": round(f1_mac, 4),
                "f1_weighted": round(f1_wt, 4),
                "training_time_seconds": round(train_duration_sec, 3),
                "test_inference_time_ms": round(infer_duration_ms, 2),
                "latency_per_sample_ms": per_sample_latency_ms,
                "cv_f1_score": round(cv_best_score, 4),
                "best_parameters": best_params,
                "confusion_matrix": conf_mat,
                "classification_report": cls_report,
                "artifact_path": str(model_path.name),
            }

            results[key] = model_metrics
            print(f"   ✓ Accuracy: {model_metrics['accuracy_percent']}% | F1-Weighted: {model_metrics['f1_weighted']} | Train Time: {model_metrics['training_time_seconds']}s")

        # Determine best overall model based on weighted F1-score & accuracy
        best_key = max(results.keys(), key=lambda k: (results[k]["f1_weighted"], results[k]["accuracy"]))
        
        summary = {
            "evaluation_date": "2026-11-06",
            "test_sample_count": len(X_test),
            "train_sample_count": len(X_train),
            "feature_count": X_train.shape[1],
            "target_classes": CAREER_DOMAINS,
            "best_model_key": best_key,
            "best_model_name": results[best_key]["name"],
            "models": results,
            "comparison_ranking": sorted(
                [
                    {
                        "key": k,
                        "name": v["name"],
                        "accuracy": v["accuracy_percent"],
                        "f1_weighted": v["f1_weighted"],
                        "f1_macro": v["f1_macro"],
                        "precision_weighted": v["precision_weighted"],
                        "recall_weighted": v["recall_weighted"],
                        "latency_ms": v["latency_per_sample_ms"],
                    }
                    for k, v in results.items()
                ],
                key=lambda x: x["f1_weighted"],
                reverse=True,
            ),
        }

        EVAL_SUMMARY_PATH.write_text(json.dumps(summary, indent=2), encoding="utf-8")
        self.evaluation_results = summary
        logger.info(f"Saved evaluation benchmark summary to {EVAL_SUMMARY_PATH}")
        return summary


def load_model(model_key: str = "random_forest") -> Tuple[Any, CareerDataPipeline]:
    """
    Loads a serialized model and corresponding data pipeline.
    If models do not exist, runs the training suite automatically.
    """
    if model_key not in MODEL_CONFIGS:
        model_key = "random_forest"

    model_path = MODELS_DIR / MODEL_CONFIGS[model_key]["file"]
    
    if not model_path.exists() or not PIPELINE_PATH.exists():
        logger.warning(f"Model artifact {model_path} not found. Training model suite now...")
        suite = ModelTrainingSuite(optimize_hyperparameters=False)
        suite.train_and_evaluate_all()

    model = joblib.load(model_path)
    pipeline = joblib.load(PIPELINE_PATH)
    return model, pipeline


def load_evaluation_summary() -> Dict[str, Any]:
    """
    Loads benchmark evaluation results.
    """
    if not EVAL_SUMMARY_PATH.exists():
        suite = ModelTrainingSuite(optimize_hyperparameters=False)
        return suite.train_and_evaluate_all()
    
    return json.loads(EVAL_SUMMARY_PATH.read_text(encoding="utf-8"))


def predict_career_domain(
    student_dict: Dict[str, Any], model_key: str = "random_forest"
) -> Dict[str, Any]:
    """
    Generates genuine calibrated career domain prediction for a single student profile.
    Returns predicted domain, probabilities across all 6 domains, and confidence metrics.
    """
    model, pipeline = load_model(model_key)
    X = pipeline.transform_single_student(student_dict)

    pred_idx = int(model.predict(X)[0])
    predicted_domain = pipeline.label_to_domain[pred_idx]

    # Probabilities
    probs_dict = {}
    if hasattr(model, "predict_proba"):
        probs = model.predict_proba(X)[0]
        for idx, p in enumerate(probs):
            domain_name = pipeline.label_to_domain.get(idx, f"Domain {idx}")
            probs_dict[domain_name] = round(float(p) * 100.0, 2)
    else:
        probs_dict = {d: (100.0 if d == predicted_domain else 0.0) for d in CAREER_DOMAINS}

    # Sort probabilities descending
    sorted_probs = sorted(probs_dict.items(), key=lambda item: item[1], reverse=True)

    confidence = round(sorted_probs[0][1], 2)

    return {
        "model_key": model_key,
        "model_name": MODEL_CONFIGS.get(model_key, {}).get("name", model_key),
        "predicted_domain": predicted_domain,
        "confidence_percent": confidence,
        "probabilities": probs_dict,
        "top_predictions": [
            {"domain": d, "probability": p} for d, p in sorted_probs[:3]
        ],
    }


if __name__ == "__main__":
    suite = ModelTrainingSuite(optimize_hyperparameters=True)
    summary = suite.train_and_evaluate_all()
    print("\n" + "=" * 70)
    print("🏆 CAREER GUIDANCE ML BENCHMARK EVALUATION COMPLETE")
    print("=" * 70)
    print(f"Best Performing Algorithm: {summary['best_model_name']}")
    for rank, entry in enumerate(summary["comparison_ranking"], 1):
        print(f"{rank}. {entry['name']}: Accuracy = {entry['accuracy']}%, F1 = {entry['f1_weighted']}, Latency = {entry['latency_ms']} ms")

