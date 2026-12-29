---
title: "Study note on precision"
date: "2026-12-27"
summary: "What fraction of positive predictions are correct?"
category: Notes
tags: ["Evaluation","LaTeX"]
approved: true
---

## Definition

Let $TP$ denote true positives and $FP$ false positives. Precision concerns predicted positives.

$$
P = \frac{TP}{TP + FP}
$$

## Edge case

When there are no positive predictions the denominator is zero. Document how this case is handled.