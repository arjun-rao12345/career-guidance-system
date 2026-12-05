"""
Unsupervised Learning Module using K-Means Clustering.
Discovers student career personas, skill clusters, and multidimensional affinities.
Evaluates optimal k using the Elbow Method (Inertia) and Silhouette Scores.
Projects clusters onto 2D PCA space for rich visualization.
"""

from __future__ import annotations

import warnings
warnings.filterwarnings("ignore")

import json
import logging
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import joblib
import numpy as np
import pandas as pd
np.seterr(all="ignore")
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.metrics import davies_bouldin_score, silhouette_score

from backend.ml.dataset import (
    CAREER_DOMAINS,
    CareerDataPipeline,
    SKILL_TAXONOMY_LIST,
    get_stratified_train_test_splits,
)

logger = logging.getLogger("cgs_clustering")

MODELS_DIR = Path(__file__).resolve().parent.parent / "models"
MODELS_DIR.mkdir(parents=True, exist_ok=True)
CLUSTER_MODEL_PATH = MODELS_DIR / "kmeans_clusters.joblib"
CLUSTER_METADATA_PATH = MODELS_DIR / "cluster_metadata.json"


class CareerClusterEngine:
    """
    K-Means clustering engine for student skill profiles and career personas.
    Computes cluster centroids, optimal k metrics, and PCA projections.
    """

    def __init__(self, n_clusters: int = 6, random_state: int = 42):
        self.n_clusters = n_clusters
        self.random_state = random_state
        self.kmeans: Optional[KMeans] = None
        self.pca: Optional[PCA] = None
        self.pipeline: Optional[CareerDataPipeline] = None
        self.cluster_profiles: List[Dict[str, Any]] = []
        self.elbow_analysis: List[Dict[str, Any]] = []

    def fit_and_evaluate(self, k_range: range = range(2, 9)) -> Dict[str, Any]:
        """
        Runs Elbow Method and Silhouette evaluation across k_range,
        then fits final K-Means with optimal/configured n_clusters.
        """
        pipeline, X_train, X_test, _, _, _, _ = get_stratified_train_test_splits()
        self.pipeline = pipeline
        X_all = np.vstack([X_train, X_test])

        elbow_results = []
        print("🔍 Evaluating K-Means Cluster Optimization (Elbow & Silhouette)...")
        for k in k_range:
            km = KMeans(n_clusters=k, random_state=self.random_state, n_init=10)
            labels = km.fit_predict(X_all)
            sil = float(silhouette_score(X_all, labels))
            db_index = float(davies_bouldin_score(X_all, labels))
            inertia = float(km.inertia_)
            elbow_results.append({
                "k": k,
                "inertia": round(inertia, 2),
                "silhouette_score": round(sil, 4),
                "davies_bouldin_index": round(db_index, 4),
            })
            print(f"   k={k}: Inertia={round(inertia, 1)}, Silhouette={round(sil, 4)}, Davies-Bouldin={round(db_index, 4)}")

        self.elbow_analysis = elbow_results

        # Select k with highest silhouette score or default to 6
        best_k_entry = max(elbow_results, key=lambda x: x["silhouette_score"])
        optimal_k = best_k_entry["k"] if best_k_entry["silhouette_score"] > 0.20 else self.n_clusters
        self.n_clusters = optimal_k

        print(f"\n⚡ Fitting Final K-Means with k={self.n_clusters} clusters...")
        self.kmeans = KMeans(n_clusters=self.n_clusters, random_state=self.random_state, n_init=15)
        cluster_labels = self.kmeans.fit_predict(X_all)

        # Fit 2D PCA for spatial visualization
        self.pca = PCA(n_components=2, random_state=self.random_state)
        pca_coords = self.pca.fit_transform(X_all)

        # Characterize each cluster from centroids
        centroids = self.kmeans.cluster_centers_
        feature_names = self.pipeline.feature_names
        num_skills = len(SKILL_TAXONOMY_LIST)

        cluster_profiles = []
        for c_id in range(self.n_clusters):
            centroid = centroids[c_id]
            skill_weights = centroid[:num_skills]
            top_skill_indices = np.argsort(skill_weights)[::-1][:6]
            top_skills = [
                {
                    "skill": SKILL_TAXONOMY_LIST[idx],
                    "weight": round(float(skill_weights[idx]), 3),
                }
                for idx in top_skill_indices if skill_weights[idx] > 0.1
            ]

            # Numerical metrics
            num_weights = centroid[num_skills:]
            cgpa_scaled = num_weights[0]
            exp_scaled = num_weights[1]
            proj_scaled = num_weights[2]

            # Label persona based on top skills
            skill_names_str = " ".join(s["skill"] for s in top_skills)
            if any(k in skill_names_str for k in ["Deep Learning", "PyTorch", "TensorFlow"]):
                persona_title = "AI & Machine Learning Researchers"
            elif any(k in skill_names_str for k in ["Pandas", "Power BI", "Tableau", "SQL"]):
                persona_title = "Data & Business Analytics Specialists"
            elif any(k in skill_names_str for k in ["React", "TypeScript", "Tailwind CSS", "HTML5"]):
                persona_title = "Modern Frontend & Web Engineers"
            elif any(k in skill_names_str for k in ["Docker", "Kubernetes", "AWS", "Terraform"]):
                persona_title = "Cloud & DevOps Practitioners"
            elif any(k in skill_names_str for k in ["Cyber Security", "Penetration Testing"]):
                persona_title = "Cybersecurity & Systems Specialists"
            else:
                persona_title = "Backend & Systems Architects"

            cluster_member_count = int(np.sum(cluster_labels == c_id))

            cluster_profiles.append({
                "cluster_id": c_id,
                "persona_title": persona_title,
                "member_count": cluster_member_count,
                "member_percentage": round((cluster_member_count / len(X_all)) * 100.0, 1),
                "top_skills": top_skills,
                "avg_cgpa_standardized": round(float(cgpa_scaled), 2),
                "avg_experience_standardized": round(float(exp_scaled), 2),
                "avg_projects_standardized": round(float(proj_scaled), 2),
                "centroid_2d": [
                    round(float(self.pca.transform(centroid.reshape(1, -1))[0, 0]), 3),
                    round(float(self.pca.transform(centroid.reshape(1, -1))[0, 1]), 3),
                ],
            })

        self.cluster_profiles = cluster_profiles

        # Sample 150 points for interactive scatter visualization in the frontend
        scatter_sample = []
        sample_indices = np.random.choice(len(X_all), size=min(150, len(X_all)), replace=False)
        for idx in sample_indices:
            scatter_sample.append({
                "x": round(float(pca_coords[idx, 0]), 3),
                "y": round(float(pca_coords[idx, 1]), 3),
                "cluster": int(cluster_labels[idx]),
                "persona": cluster_profiles[cluster_labels[idx]]["persona_title"],
            })

        # Save artifacts
        joblib.dump({"kmeans": self.kmeans, "pca": self.pca}, CLUSTER_MODEL_PATH)
        
        metadata = {
            "n_clusters": self.n_clusters,
            "silhouette_score": round(float(silhouette_score(X_all, cluster_labels)), 4),
            "davies_bouldin_index": round(float(davies_bouldin_score(X_all, cluster_labels)), 4),
            "elbow_analysis": elbow_results,
            "clusters": cluster_profiles,
            "pca_explained_variance_ratio": [round(float(v), 4) for v in self.pca.explained_variance_ratio_],
            "scatter_samples": scatter_sample,
        }

        CLUSTER_METADATA_PATH.write_text(json.dumps(metadata, indent=2), encoding="utf-8")
        logger.info(f"Saved cluster metadata to {CLUSTER_METADATA_PATH}")
        return metadata

    def assign_student_cluster(self, student_dict: Dict[str, Any]) -> Dict[str, Any]:
        """
        Assigns a single student to the closest unsupervised cluster persona.
        """
        if self.kmeans is None or self.pca is None or self.pipeline is None:
            if CLUSTER_MODEL_PATH.exists() and CLUSTER_METADATA_PATH.exists():
                saved = joblib.load(CLUSTER_MODEL_PATH)
                self.kmeans = saved["kmeans"]
                self.pca = saved["pca"]
                from backend.ml.models import load_model
                _, self.pipeline = load_model("random_forest")
                metadata = json.loads(CLUSTER_METADATA_PATH.read_text(encoding="utf-8"))
                self.cluster_profiles = metadata["clusters"]
            else:
                self.fit_and_evaluate()

        X = self.pipeline.transform_single_student(student_dict)
        c_id = int(self.kmeans.predict(X)[0])
        pca_coords = self.pca.transform(X)[0]
        distances = self.kmeans.transform(X)[0]
        
        profile = next((c for c in self.cluster_profiles if c["cluster_id"] == c_id), self.cluster_profiles[0])

        return {
            "cluster_id": c_id,
            "persona_title": profile["persona_title"],
            "distance_to_center": round(float(distances[c_id]), 3),
            "top_cluster_skills": profile["top_skills"],
            "student_2d_coords": {
                "x": round(float(pca_coords[0]), 3),
                "y": round(float(pca_coords[1]), 3),
            },
            "similarity_to_persona_percent": round(max(30.0, 100.0 - float(distances[c_id]) * 10.0), 1),
        }


def get_cluster_metadata() -> Dict[str, Any]:
    """Retrieves cached cluster metadata or fits model if missing."""
    if CLUSTER_METADATA_PATH.exists():
        return json.loads(CLUSTER_METADATA_PATH.read_text(encoding="utf-8"))
    engine = CareerClusterEngine()
    return engine.fit_and_evaluate()


if __name__ == "__main__":
    engine = CareerClusterEngine()
    meta = engine.fit_and_evaluate()
    print("\n✅ CLUSTERING EVALUATION COMPLETE")
    print(f"Optimal Clusters: {meta['n_clusters']}")
    print(f"Silhouette Score: {meta['silhouette_score']}")
    print(f"Davies-Bouldin Index: {meta['davies_bouldin_index']}")
    for c in meta["clusters"]:
        print(f"Cluster {c['cluster_id']}: {c['persona_title']} ({c['member_percentage']}%) - Skills: {[s['skill'] for s in c['top_skills'][:3]]}")

