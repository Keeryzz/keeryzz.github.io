---
title: "工具调用前，如何检查权限边界？"
date: "2026-12-27"
summary: "用一段 TypeScript 表达默认拒绝的思路。"
category: 安全研发
tags: ["TypeScript","Tool Use"]
approved: true
---

## 给任务限定范围

如果任务只是阅读摘要，就只允许读取选定的文档。权限由应用端维护，不能由模型在请求中自行声明。

## 最小示例

```ts
function canRead(id: string, granted: ReadonlySet<string>) {
  return granted.has(id)
}
```

## 检查边界

这个函数只演示集合判断。实际系统还要验证身份、区分操作类型，并在执行时重新检查授权。