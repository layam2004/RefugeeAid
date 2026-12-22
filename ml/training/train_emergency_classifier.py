"""
train_emergency_classifier.py
────────────────────────────────────────────────────────────────────────────
Trains the AI Emergency Classification & Severity Prediction models used by
RefugeeAid's SOS system.

PIPELINE
  Text input → preprocessing (preprocessing/preprocess.py) → TF-IDF feature
  extraction → two Logistic Regression classifiers (category, severity)
  sharing the same TF-IDF feature space → evaluation → export.

ALGORITHM
  - Feature extraction : TF-IDF (unigrams + bigrams, max 400 features)
  - Model              : Multinomial Logistic Regression (scikit-learn),
                         one classifier for `category` (8 classes) and one
                         for `severity` (4 classes)

OUTPUTS (ml/models/):
  - tfidf_vectorizer.json        (vocabulary + idf weights)
  - category_model.json          (LogisticRegression weights for category)
  - severity_model.json          (LogisticRegression weights for severity)
  - metrics.json                 (accuracy/precision/recall/F1 for both)
  - confusion_matrix_category.png
  - confusion_matrix_severity.png

These JSON artifacts are then copied into backend/src/ml/artifacts/ so the
Node.js backend can run inference (dot product + softmax) WITHOUT needing a
Python runtime in production — see backend/src/ml/emergencyClassifier.ts.

Run:  python3 ml/training/train_emergency_classifier.py
"""
import json
import os
import sys

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupShuffleSplit
from sklearn.metrics import (
    accuracy_score, precision_recall_fscore_support,
    confusion_matrix, classification_report,
)
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

sys.path.append(os.path.join(os.path.dirname(__file__), "..", "preprocessing"))
from preprocess import preprocess  # noqa: E402

ROOT       = os.path.join(os.path.dirname(__file__), "..")
DATA_PATH  = os.path.join(ROOT, "datasets", "emergency_dataset.csv")
MODELS_DIR = os.path.join(ROOT, "models")
os.makedirs(MODELS_DIR, exist_ok=True)


def plot_confusion_matrix(cm, labels, title, out_path):
    fig, ax = plt.subplots(figsize=(6, 5))
    im = ax.imshow(cm, cmap="Blues")
    ax.set_xticks(range(len(labels))); ax.set_xticklabels(labels, rotation=45, ha="right")
    ax.set_yticks(range(len(labels))); ax.set_yticklabels(labels)
    ax.set_xlabel("Predicted"); ax.set_ylabel("Actual"); ax.set_title(title)
    for i in range(len(labels)):
        for j in range(len(labels)):
            ax.text(j, i, cm[i, j], ha="center", va="center",
                     color="white" if cm[i, j] > cm.max() / 2 else "black")
    fig.colorbar(im)
    fig.tight_layout()
    fig.savefig(out_path)
    plt.close(fig)


def train_one_target(X_train_tfidf, X_test_tfidf, y_train, y_test, target_name):
    clf = LogisticRegression(max_iter=2000, C=2.0)
    clf.fit(X_train_tfidf, y_train)

    y_pred = clf.predict(X_test_tfidf)

    accuracy = accuracy_score(y_test, y_pred)
    precision, recall, f1, _ = precision_recall_fscore_support(
        y_test, y_pred, average="macro", zero_division=0
    )
    report = classification_report(y_test, y_pred, zero_division=0, output_dict=True)
    labels = list(clf.classes_)
    cm = confusion_matrix(y_test, y_pred, labels=labels)

    plot_confusion_matrix(
        cm, labels, f"Confusion Matrix — {target_name}",
        os.path.join(MODELS_DIR, f"confusion_matrix_{target_name.lower()}.png"),
    )

    metrics = {
        "target": target_name,
        "accuracy": round(float(accuracy), 4),
        "macro_precision": round(float(precision), 4),
        "macro_recall": round(float(recall), 4),
        "macro_f1": round(float(f1), 4),
        "classes": labels,
        "confusion_matrix": cm.tolist(),
        "per_class_report": report,
        "test_size": len(y_test),
        "train_size": len(y_train),
    }

    model_json = {
        "classes": labels,
        # coef_: (n_classes, n_features) for multinomial LR
        "coef": clf.coef_.tolist(),
        "intercept": clf.intercept_.tolist(),
    }

    print(f"\n=== {target_name} classifier ===")
    print(f"Accuracy       : {accuracy:.4f}")
    print(f"Macro Precision: {precision:.4f}")
    print(f"Macro Recall   : {recall:.4f}")
    print(f"Macro F1       : {f1:.4f}")

    return model_json, metrics


def main():
    df = pd.read_csv(DATA_PATH)
    df["clean_text"] = df["text"].apply(preprocess)

    vectorizer = TfidfVectorizer(max_features=400, ngram_range=(1, 2), min_df=2)
    X_all = vectorizer.fit_transform(df["clean_text"])

    # Group-based split on template_id: every paraphrase/subject variant of
    # the SAME template stays entirely on one side of the split. A plain
    # random row-level split would leak near-duplicate phrasing between
    # train and test (since rows only differ by subject, e.g. "I" vs
    # "my daughter"), producing an artificially inflated accuracy that
    # doesn't reflect real generalization to unseen phrasing.
    splitter = GroupShuffleSplit(n_splits=1, test_size=0.25, random_state=42)
    train_idx, test_idx = next(splitter.split(X_all, groups=df["template_id"]))

    X_train, X_test = X_all[train_idx], X_all[test_idx]
    y_cat_train, y_cat_test = df["category"].iloc[train_idx], df["category"].iloc[test_idx]
    y_sev_train, y_sev_test = df["severity"].iloc[train_idx], df["severity"].iloc[test_idx]

    category_model, category_metrics = train_one_target(
        X_train, X_test, y_cat_train, y_cat_test, "Category"
    )
    severity_model, severity_metrics = train_one_target(
        X_train, X_test, y_sev_train, y_sev_test, "Severity"
    )

    # ── Export TF-IDF vectorizer as JSON (vocabulary + idf weights) ────────
    vocab = vectorizer.vocabulary_  # term -> column index
    idf   = vectorizer.idf_.tolist()
    tfidf_json = {
        "vocabulary": {term: int(idx) for term, idx in vocab.items()},
        "idf": idf,
        "ngram_range": list(vectorizer.ngram_range),
        "max_features": vectorizer.max_features,
    }

    with open(os.path.join(MODELS_DIR, "tfidf_vectorizer.json"), "w") as f:
        json.dump(tfidf_json, f)
    with open(os.path.join(MODELS_DIR, "category_model.json"), "w") as f:
        json.dump(category_model, f)
    with open(os.path.join(MODELS_DIR, "severity_model.json"), "w") as f:
        json.dump(severity_model, f)
    with open(os.path.join(MODELS_DIR, "metrics.json"), "w") as f:
        json.dump({"category": category_metrics, "severity": severity_metrics}, f, indent=2)

    print(f"\nArtifacts saved to {MODELS_DIR}")


if __name__ == "__main__":
    main()
