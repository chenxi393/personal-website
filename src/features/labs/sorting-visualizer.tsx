"use client";

import * as React from "react";
import {
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type AlgorithmKey = "quick" | "merge" | "insertion" | "bubble";

interface SortStep {
  array: number[];
  comparing: number[];
  swapping: number[];
  pivot?: number;
  sorted: number[];
  comparisons: number;
  swaps: number;
  note: string;
}

const ALGORITHMS: Record<
  AlgorithmKey,
  { name: string; average: string; space: string; stable: string }
> = {
  quick: {
    name: "快速排序",
    average: "O(n log n)",
    space: "O(log n)",
    stable: "不稳定",
  },
  merge: {
    name: "归并排序",
    average: "O(n log n)",
    space: "O(n)",
    stable: "稳定",
  },
  insertion: {
    name: "插入排序",
    average: "O(n²)",
    space: "O(1)",
    stable: "稳定",
  },
  bubble: {
    name: "冒泡排序",
    average: "O(n²)",
    space: "O(1)",
    stable: "稳定",
  },
};

function generateArray(size: number): number[] {
  return Array.from({ length: size }, (_, i) => {
    // Deterministic-friendly varied heights 12..98
    const seed = Math.floor(Math.random() * 86) + 12;
    return seed === 0 ? 15 + i : seed;
  });
}

function generateInitialArray(size: number): number[] {
  // Deterministic initial dataset so SSR/hydration matches cleanly without mismatch
  const values: number[] = [];
  let x = 42;
  for (let i = 0; i < size; i++) {
    x = (x * 1664525 + 1013904223) % 4294967296;
    values.push(12 + (x % 86));
  }
  return values;
}

function computeSteps(algorithm: AlgorithmKey, input: number[]): SortStep[] {
  const arr = [...input];
  const steps: SortStep[] = [];
  const sortedSet = new Set<number>();
  let comparisons = 0;
  let swaps = 0;

  const push = (
    note: string,
    opts?: { comparing?: number[]; swapping?: number[]; pivot?: number }
  ) => {
    steps.push({
      array: [...arr],
      comparing: opts?.comparing ?? [],
      swapping: opts?.swapping ?? [],
      pivot: opts?.pivot,
      sorted: Array.from(sortedSet),
      comparisons,
      swaps,
      note,
    });
  };

  push("准备就绪：点击播放或使用单步按钮开始推演。");

  if (algorithm === "bubble") {
    for (let i = 0; i < arr.length; i++) {
      let swappedInPass = false;
      for (let j = 0; j < arr.length - i - 1; j++) {
        comparisons++;
        push(`比较索引 ${j} (${arr[j]}) 与 ${j + 1} (${arr[j + 1]})`, {
          comparing: [j, j + 1],
        });
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          swaps++;
          swappedInPass = true;
          push(`交换索引 ${j} 与 ${j + 1}`, { swapping: [j, j + 1] });
        }
      }
      sortedSet.add(arr.length - i - 1);
      if (!swappedInPass) {
        for (let k = 0; k < arr.length; k++) sortedSet.add(k);
        break;
      }
    }
  } else if (algorithm === "insertion") {
    sortedSet.add(0);
    for (let i = 1; i < arr.length; i++) {
      let j = i;
      while (j > 0) {
        comparisons++;
        push(`比较待插入元素 ${arr[j]} 与左侧 ${arr[j - 1]}`, {
          comparing: [j - 1, j],
        });
        if (arr[j - 1] > arr[j]) {
          [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
          swaps++;
          push(`将 ${arr[j - 1]} 向左移动一位`, { swapping: [j - 1, j] });
          j--;
        } else {
          break;
        }
      }
      sortedSet.add(i);
    }
  } else if (algorithm === "merge") {
    const mergeSort = (left: number, right: number) => {
      if (left >= right) return;
      const mid = Math.floor((left + right) / 2);
      mergeSort(left, mid);
      mergeSort(mid + 1, right);

      const leftPart = arr.slice(left, mid + 1);
      const rightPart = arr.slice(mid + 1, right + 1);
      let i = 0;
      let j = 0;
      let k = left;

      while (i < leftPart.length && j < rightPart.length) {
        comparisons++;
        push(`归并区间 [${left}, ${right}]：比较 ${leftPart[i]} 与 ${rightPart[j]}`, {
          comparing: [left + i, mid + 1 + j],
        });
        if (leftPart[i] <= rightPart[j]) {
          arr[k] = leftPart[i++];
        } else {
          arr[k] = rightPart[j++];
        }
        swaps++;
        push(`写入位置 ${k} = ${arr[k]}`, { swapping: [k] });
        k++;
      }

      while (i < leftPart.length) {
        arr[k] = leftPart[i++];
        swaps++;
        push(`写入左半区剩余元素到位置 ${k}`, { swapping: [k] });
        k++;
      }

      while (j < rightPart.length) {
        arr[k] = rightPart[j++];
        swaps++;
        push(`写入右半区剩余元素到位置 ${k}`, { swapping: [k] });
        k++;
      }
    };

    mergeSort(0, arr.length - 1);
    for (let i = 0; i < arr.length; i++) sortedSet.add(i);
  } else if (algorithm === "quick") {
    const quickSort = (low: number, high: number) => {
      if (low > high) return;
      if (low === high) {
        sortedSet.add(low);
        return;
      }

      const pivotVal = arr[high];
      let i = low;
      push(`选取索引 ${high} (${pivotVal}) 作为基准 Pivot`, { pivot: high });

      for (let j = low; j < high; j++) {
        comparisons++;
        push(`比较索引 ${j} (${arr[j]}) 与基准 ${pivotVal}`, {
          comparing: [j, high],
          pivot: high,
        });
        if (arr[j] < pivotVal) {
          if (i !== j) {
            [arr[i], arr[j]] = [arr[j], arr[i]];
            swaps++;
            push(`将较小元素 ${arr[i]} 交换至分区左侧 ${i}`, {
              swapping: [i, j],
              pivot: high,
            });
          }
          i++;
        }
      }

      if (i !== high) {
        [arr[i], arr[high]] = [arr[high], arr[i]];
        swaps++;
        push(`将基准 ${pivotVal} 归位至最终索引 ${i}`, { swapping: [i, high] });
      }
      sortedSet.add(i);

      quickSort(low, i - 1);
      quickSort(i + 1, high);
    };

    quickSort(0, arr.length - 1);
  }

  for (let i = 0; i < arr.length; i++) sortedSet.add(i);
  push(`排序完成！总计 ${comparisons} 次比较，${swaps} 次交换/写入。`);

  return steps;
}

export function SortingVisualizer() {
  const [algorithm, setAlgorithm] = React.useState<AlgorithmKey>("quick");
  const [arraySize, setArraySize] = React.useState<number>(24);
  const [speed, setSpeed] = React.useState<number>(6);
  const [baseArray, setBaseArray] = React.useState<number[]>(() =>
    generateInitialArray(24)
  );
  const [stepIndex, setStepIndex] = React.useState<number>(0);
  const [isPlaying, setIsPlaying] = React.useState<boolean>(false);

  const steps = React.useMemo(
    () => computeSteps(algorithm, baseArray),
    [algorithm, baseArray]
  );

  const currentStep = steps[Math.min(stepIndex, steps.length - 1)] ?? steps[0];
  const isFinished = stepIndex >= steps.length - 1;

  React.useEffect(() => {
    if (!isPlaying) return;
    if (isFinished) {
      setIsPlaying(false);
      return;
    }
    const intervalMs = Math.max(18, Math.round(260 / speed));
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, isFinished, speed, steps.length]);

  const handleAlgorithmChange = (next: AlgorithmKey) => {
    setIsPlaying(false);
    setAlgorithm(next);
    setStepIndex(0);
  };

  const handleShuffle = (size = arraySize) => {
    setIsPlaying(false);
    setBaseArray(generateArray(size));
    setStepIndex(0);
  };

  const handleSizeChange = (nextSize: number) => {
    setArraySize(nextSize);
    handleShuffle(nextSize);
  };

  const handleTogglePlay = () => {
    if (isFinished) {
      setStepIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const algoMeta = ALGORITHMS[algorithm];

  return (
    <div className="space-y-6">
      {/* Algorithm Switcher & Controls */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(ALGORITHMS) as AlgorithmKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleAlgorithmChange(key)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    algorithm === key
                      ? "bg-foreground text-background"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  )}
                >
                  {ALGORITHMS[key].name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge variant="outline">时间 {algoMeta.average}</Badge>
              <Badge variant="outline">空间 {algoMeta.space}</Badge>
              <Badge variant="secondary">{algoMeta.stable}</Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Canvas */}
          <div className="rounded-xl border border-border bg-muted/30 p-4 sm:p-6">
            <div className="flex h-64 items-end justify-center gap-1 sm:gap-1.5">
              {currentStep.array.map((value, idx) => {
                const isSwapping = currentStep.swapping.includes(idx);
                const isComparing = currentStep.comparing.includes(idx);
                const isPivot = currentStep.pivot === idx;
                const isSorted = currentStep.sorted.includes(idx);

                const barColor = isSwapping
                  ? "bg-rose-500"
                  : isPivot
                    ? "bg-violet-500"
                    : isComparing
                      ? "bg-blue-500"
                      : isSorted
                        ? "bg-emerald-500/85"
                        : "bg-zinc-400/75 dark:bg-zinc-600";

                return (
                  <div
                    key={idx}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                  >
                    <div
                      style={{ height: `${value}%` }}
                      className={cn(
                        "w-full rounded-t-sm transition-all duration-100",
                        barColor
                      )}
                      title={`索引 ${idx}: 值 ${value}`}
                    />
                    {arraySize <= 24 && (
                      <span className="hidden font-mono text-[10px] text-muted-foreground tabular-nums sm:inline">
                        {value}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3 text-xs text-muted-foreground">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-blue-500" />
                  正在比较
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" />
                  交换 / 写入
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-violet-500" />
                  基准 Pivot
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                  已归位
                </span>
              </div>
              <span className="font-mono tabular-nums">
                步骤 {stepIndex} / {steps.length - 1}
              </span>
            </div>
          </div>

          {/* Trace Note */}
          <div className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-foreground">
            <span className="mr-2 font-mono text-xs text-muted-foreground">
              TRACE
            </span>
            {currentStep.note}
          </div>

          {/* Playback Bar & Timeline */}
          <div className="space-y-4">
            <input
              type="range"
              aria-label="算法步骤时间轴"
              min={0}
              max={Math.max(0, steps.length - 1)}
              value={stepIndex}
              onChange={(e) => {
                setIsPlaying(false);
                setStepIndex(Number(e.target.value));
              }}
              className="w-full accent-blue-600 cursor-pointer"
            />

            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" onClick={handleTogglePlay}>
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      暂停
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      {isFinished ? "重新播放" : "播放"}
                    </>
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex((p) => Math.max(0, p - 1));
                  }}
                  disabled={stepIndex <= 0}
                >
                  <SkipBack className="h-3.5 w-3.5" />
                  上一步
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex((p) => Math.min(steps.length - 1, p + 1));
                  }}
                  disabled={isFinished}
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  下一步
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex(0);
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  重置
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleShuffle()}
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  随机数组
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-5 text-xs text-muted-foreground">
                <label className="flex items-center gap-2">
                  <span>规模 {arraySize}</span>
                  <input
                    type="range"
                    min={10}
                    max={40}
                    value={arraySize}
                    onChange={(e) => handleSizeChange(Number(e.target.value))}
                    className="w-24 accent-blue-600 cursor-pointer"
                  />
                </label>
                <label className="flex items-center gap-2">
                  <span>倍速 {speed}x</span>
                  <input
                    type="range"
                    min={1}
                    max={12}
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                    className="w-24 accent-blue-600 cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              累计比较次数
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <p className="font-mono text-2xl font-bold tabular-nums">
              {currentStep.comparisons}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              累计交换 / 写入次数
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <p className="font-mono text-2xl font-bold tabular-nums">
              {currentStep.swaps}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="p-4 pb-1">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              总快照帧数
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <p className="font-mono text-2xl font-bold tabular-nums">
              {steps.length}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
