"""
evaluate.py
────────────────────────────────────────────────────────────────────────────
Standalone evaluation report for the trained Emergency Classification models.
Loads the metrics.json produced by training/train_emergency_classifier.py
and prints a readable report (accuracy/precision/recall/F1 + per-class
breakdown + confusion matrix path) for both the Category and Severity
classifiers. Useful for re-checking model quality without re-training.

Run:  python3 ml/evaluation/evaluate.py
"""
import json
import os

MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "models")


def print_report(section: dict):
    print(f"\n{'=' * 60}")
    print(f" {section['target']} Classifier — Evaluation Report")
    print(f"{'=' * 60}")
    print(f"Train size : {section['train_size']}")
    print(f"Test size  : {section['test_size']}")
    print(f"Accuracy   : {section['accuracy']:.4f}")
    print(f"Macro Precision: {section['macro_precision']:.4f}")
    print(f"Macro Recall   : {section['macro_recall']:.4f}")
    print(f"Macro F1       : {section['macro_f1']:.4f}")
    print("\nPer-class report:")
    for cls, stats in section["per_class_report"].items():
        if cls in ("accuracy", "macro avg", "weighted avg"):
            continue
        print(f"  {cls:>15}: precision={stats['precision']:.2f} "
              f"recall={stats['recall']:.2f} f1={stats['f1-score']:.2f} "
              f"support={int(stats['support'])}")
    print(f"\nConfusion matrix classes: {section['classes']}")
    for row in section["confusion_matrix"]:
        print("  ", row)


def main():
    metrics_path = os.path.join(MODELS_DIR, "metrics.json")
    if not os.path.exists(metrics_path):
        print("No metrics.json found — run training/train_emergency_classifier.py first.")
        return
    with open(metrics_path) as f:
        metrics = json.load(f)
    print_report(metrics["category"])
    print_report(metrics["severity"])
    print(f"\nConfusion matrix plots saved at:\n"
          f"  {os.path.join(MODELS_DIR, 'confusion_matrix_category.png')}\n"
          f"  {os.path.join(MODELS_DIR, 'confusion_matrix_severity.png')}")


if __name__ == "__main__":
    main()
