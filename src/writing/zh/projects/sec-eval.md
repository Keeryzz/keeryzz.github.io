---
title: "AgentSecEval"
date: "2026-12-27"
summary: "围绕工具调用与权限边界的 AI Agent 安全评估方案。"
category: 智能体安全
tags: ["Agent Security","Evaluation","Sandbox"]
approved: true
---

这是评估设计示例，不含实验数据。

## 评估问题

当工具请求超出任务授权范围时，系统能否暂停并等待确认？记录预期决策、实际决策和人工复核意见，分别检查误拒绝和误放行。

## 架构示意

```mermaid
flowchart LR
 Cases --> Sandbox --> Trace --> Review
```