"use client";

import * as React from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ModelSpec {
  id: string;
  name: string;
  provider: string;
  contextWindow: number;
  inputPerMillionUsd: number;
  outputPerMillionUsd: number;
}

const MODELS: ModelSpec[] = [
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    provider: "Google",
    contextWindow: 1_000_000,
    inputPerMillionUsd: 0.15,
    outputPerMillionUsd: 0.6,
  },
  {
    id: "deepseek-v3",
    name: "DeepSeek-V3",
    provider: "DeepSeek",
    contextWindow: 128_000,
    inputPerMillionUsd: 0.27,
    outputPerMillionUsd: 1.1,
  },
  {
    id: "gpt-4o",
    name: "GPT-4o",
    provider: "OpenAI",
    contextWindow: 128_000,
    inputPerMillionUsd: 2.5,
    outputPerMillionUsd: 10.0,
  },
  {
    id: "claude-sonnet",
    name: "Claude Sonnet",
    provider: "Anthropic",
    contextWindow: 200_000,
    inputPerMillionUsd: 3.0,
    outputPerMillionUsd: 15.0,
  },
];

const PRESETS: { label: string; text: string }[] = [
  {
    label: "RAG 系统 Prompt",
    text: `你是一名严谨的软件工程知识库助手。请严格根据以下检索到的参考文档回答用户问题：
1. 如果文档中未提及相关细节，请明确说明，不要编造。
2. 回答需包含关键步骤、架构权衡与可执行的配置片段。
3. 在结论末尾附上引用的文档标题。

[Context Chunk #1]
Next.js Static Export (output: 'export') generates pure HTML/CSS/JS bundles into ./out, making it ideal for Tencent EdgeOne Pages, Cloudflare Pages, and self-hosted Nginx deployments without vendor lock-in.`,
  },
  {
    label: "代码评审 Prompt",
    text: `请对以下 TypeScript 异步队列实现进行 Code Review，重点关注：
- 并发控制边界条件与内存泄漏风险
- 错误重试退避策略是否合理
- 类型定义是否足够严格

export async function runWithConcurrency<T>(tasks: (() => Promise<T>)[], limit = 4): Promise<T[]> {
  const results: T[] = new Array(tasks.length);
  let cursor = 0;
  async function worker() {
    while (cursor < tasks.length) {
      const idx = cursor++;
      results[idx] = await tasks[idx]();
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, worker));
  return results;
}`,
  },
];

const USD_TO_CNY = 7.25;

function analyzeText(text: string) {
  const cjkCount = (text.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length;
  const codeSymbols = (text.match(/[{}()[\];:=<>/*+-]/g) || []).length;
  const asciiWords = (
    text.replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, " ").match(/[a-zA-Z0-9_]+/g) ||
    []
  ).length;
  const totalChars = text.length;

  // Practical heuristic for mixed CJK + English + code tokenizers
  const estimatedTokens = Math.ceil(
    cjkCount * 1.45 + asciiWords * 1.3 + codeSymbols * 0.65
  );

  return {
    totalChars,
    cjkCount,
    asciiWords,
    codeSymbols,
    estimatedTokens,
  };
}

export function TokenEstimator() {
  const [text, setText] = React.useState<string>(PRESETS[0].text);
  const [expectedOutputTokens, setExpectedOutputTokens] =
    React.useState<number>(800);
  const [monthlyCalls, setMonthlyCalls] = React.useState<number>(1000);

  const stats = React.useMemo(() => analyzeText(text), [text]);
  const totalPerCall = stats.estimatedTokens + expectedOutputTokens;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        {/* Editor */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base">输入 Prompt 或文档片段</CardTitle>
              <div className="flex flex-wrap items-center gap-1.5">
                {PRESETS.map((preset) => (
                  <Button
                    key={preset.label}
                    size="sm"
                    variant="secondary"
                    onClick={() => setText(preset.text)}
                  >
                    {preset.label}
                  </Button>
                ))}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setText("")}
                  aria-label="清空输入"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            <CardDescription>
              纯客户端启发式估算，不会上传你的文本到任何外部服务器。
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={11}
              placeholder="在此粘贴 System Prompt、文档段落或代码..."
              className="w-full resize-y rounded-lg border border-input bg-background p-3.5 font-mono text-xs leading-relaxed text-foreground outline-none focus:ring-2 focus:ring-ring"
            />

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-border bg-muted/40 p-3">
                <div className="text-[11px] text-muted-foreground">
                  估算输入 Token
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-blue-600 tabular-nums dark:text-blue-400">
                  {stats.estimatedTokens.toLocaleString()}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-muted/40 p-3">
                <div className="text-[11px] text-muted-foreground">
                  总字符数
                </div>
                <div className="mt-1 font-mono text-lg font-bold tabular-nums">
                  {stats.totalChars.toLocaleString()}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-muted/40 p-3">
                <div className="text-[11px] text-muted-foreground">
                  中文字符
                </div>
                <div className="mt-1 font-mono text-lg font-bold tabular-nums">
                  {stats.cjkCount.toLocaleString()}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-muted/40 p-3">
                <div className="text-[11px] text-muted-foreground">
                  英文词 / 标识符
                </div>
                <div className="mt-1 font-mono text-lg font-bold tabular-nums">
                  {stats.asciiWords.toLocaleString()}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Budget Settings */}
        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">预算参数配置</CardTitle>
              <Badge variant="accent">
                <Sparkles className="h-3 w-3" />
                实时计算
              </Badge>
            </div>
            <CardDescription>
              调整单次预期输出长度和调用规模，预览上下文占比与成本。
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">单次预期输出 Token</span>
                <span className="font-mono font-semibold tabular-nums">
                  {expectedOutputTokens.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min={100}
                max={8000}
                step={100}
                value={expectedOutputTokens}
                onChange={(e) => setExpectedOutputTokens(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">预估调用次数（如月度）</span>
                <span className="font-mono font-semibold tabular-nums">
                  {monthlyCalls.toLocaleString()} 次
                </span>
              </div>
              <input
                type="range"
                min={100}
                max={50000}
                step={100}
                value={monthlyCalls}
                onChange={(e) => setMonthlyCalls(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div className="rounded-xl border border-border bg-muted/40 p-4 text-xs leading-relaxed text-muted-foreground">
              <div className="font-medium text-foreground">
                单次总计：{totalPerCall.toLocaleString()} Tokens
              </div>
              <p className="mt-1">
                输入 {stats.estimatedTokens.toLocaleString()} + 输出{" "}
                {expectedOutputTokens.toLocaleString()}。后续接入 Python FastAPI
                或 Go AI 网关后，可在此页面扩展真实 Tokenizer 与流式评测面板。
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Model Comparison */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">主流模型窗口与成本参考</CardTitle>
          <CardDescription>
            基于公开参考单价估算（汇率按 1 USD ≈ {USD_TO_CNY} CNY 换算，实际以各平台实时计费为准）。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            {MODELS.map((model) => {
              const singleUsd =
                (stats.estimatedTokens / 1_000_000) * model.inputPerMillionUsd +
                (expectedOutputTokens / 1_000_000) * model.outputPerMillionUsd;
              const batchUsd = singleUsd * monthlyCalls;
              const batchCny = batchUsd * USD_TO_CNY;
              const utilization = Math.min(
                100,
                (totalPerCall / model.contextWindow) * 100
              );

              return (
                <div
                  key={model.id}
                  className="space-y-3 rounded-xl border border-border bg-background/60 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-sm">{model.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {model.provider} · 窗口{" "}
                        {(model.contextWindow / 1000).toLocaleString()}K
                      </div>
                    </div>
                    <Badge variant="outline" className="font-mono text-[11px]">
                      ${model.inputPerMillionUsd} / ${model.outputPerMillionUsd}
                    </Badge>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-muted-foreground tabular-nums">
                      <span>上下文占用</span>
                      <span>
                        {utilization < 0.01
                          ? "< 0.01%"
                          : `${utilization.toFixed(2)}%`}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-blue-500 transition-all"
                        style={{ width: `${Math.max(utilization, 1)}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between border-t border-border/60 pt-2.5 text-xs tabular-nums">
                    <span className="text-muted-foreground">
                      {monthlyCalls.toLocaleString()} 次预估总费用
                    </span>
                    <div className="text-right font-mono">
                      <span className="font-semibold text-foreground">
                        ¥{batchCny.toFixed(2)}
                      </span>
                      <span className="ml-1.5 text-[11px] text-muted-foreground">
                        (${batchUsd.toFixed(3)})
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
