import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-6 py-28 text-center">
      <p className="font-mono text-sm font-medium text-muted-foreground">404</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
        页面未找到
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        你访问的链接可能已移动或不存在，可以返回首页，或按 ⌘K 搜索站内内容。
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Button asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            返回首页
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/blog">浏览博客</Link>
        </Button>
      </div>
    </div>
  );
}
