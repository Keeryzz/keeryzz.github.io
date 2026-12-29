---
title: "Coding Agent"
date: "2026-12-27"
summary: "面向代码理解、任务规划与自动化编程的智能体设计。"
category: AI Agent
tags: ["LLM","Tool Use","Code Generation"]
approved: true
---

以下为架构草案，尚未确认实际技术栈与实现进度。

## 设计思路

将任务拆分为可独立检查的小改动。智能体先阅读指定范围内的文件，再提出计划，由用户审阅修改建议。

## 架构示意

```mermaid
flowchart LR
 Task --> Context --> Plan --> Diff --> Review
```
