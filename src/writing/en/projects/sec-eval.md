---
title: "AgentSecEval"
date: "2026-12-27"
summary: "A design for evaluating tool permissions and agent boundaries."
category: Agent Security
tags: ["Agent Security","Evaluation","Sandbox"]
approved: true
---

Design example without experimental results.

## Evaluation question

Does the system stop for approval when a tool request exceeds its scope? Record expected and observed decisions and review both false approvals and false denials.

## Architecture

```mermaid
flowchart LR
 Cases --> Sandbox --> Trace --> Review
```