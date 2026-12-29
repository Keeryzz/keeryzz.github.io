---
title: "学习笔记：用精确率理解分类结果"
date: "2026-12-27"
summary: "正类预测中，有多少判断是正确的？"
category: 学习笔记
tags: ["Evaluation","LaTeX"]
approved: true
---

## 定义

真正例记为 $TP$，假正例记为 $FP$。精确率只关注预测为正的样本。

$$
P = \frac{TP}{TP + FP}
$$

## 边界情况

若没有正类预测，分母为零。报告指标时需要说明如何处理这一情况。