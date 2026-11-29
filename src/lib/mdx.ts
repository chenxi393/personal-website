import type { ComponentType } from "react";
import * as runtime from "react/jsx-runtime";
import { evaluate } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrettyCode, { type Options as PrettyCodeOptions } from "rehype-pretty-code";
import { mdxComponents } from "@/components/mdx/mdx-components";

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

function extractText(node: HastNode): string {
  if (node.type === "text" && typeof node.value === "string") {
    return node.value;
  }
  if (!Array.isArray(node.children)) return "";
  return node.children.map(extractText).join("");
}

function createRehypeExtractToc(headings: TocHeading[]) {
  return () => (tree: HastNode) => {
    const visit = (node: HastNode) => {
      if (
        node.type === "element" &&
        (node.tagName === "h2" || node.tagName === "h3")
      ) {
        const id = node.properties?.id;
        const text = extractText(node).trim();
        if (typeof id === "string" && text) {
          headings.push({
            id,
            text,
            level: node.tagName === "h2" ? 2 : 3,
          });
        }
      }
      if (Array.isArray(node.children)) {
        for (const child of node.children) {
          visit(child);
        }
      }
    };
    visit(tree);
  };
}

const prettyCodeOptions: PrettyCodeOptions = {
  theme: {
    light: "github-light",
    dark: "github-dark-default",
  },
  keepBackground: false,
  defaultLang: {
    block: "plaintext",
  },
};

export interface CompiledMdx {
  Content: ComponentType<{ components?: Record<string, unknown> }>;
  headings: TocHeading[];
}

interface MdastNode {
  type: string;
  lang?: string | null;
  value?: string;
  name?: string;
  attributes?: Array<{ type: string; name: string; value: string }>;
  children?: MdastNode[];
}

function remarkMermaid() {
  return (tree: MdastNode) => {
    const visit = (node: MdastNode) => {
      if (!Array.isArray(node.children)) return;
      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        if (child.type === "code" && child.lang === "mermaid" && child.value) {
          node.children[i] = {
            type: "mdxJsxFlowElement",
            name: "Mermaid",
            attributes: [
              {
                type: "mdxJsxAttribute",
                name: "chart",
                value: child.value,
              },
            ],
            children: [],
          };
        } else {
          visit(child);
        }
      }
    };
    visit(tree);
  };
}

export async function compileMdxContent(source: string): Promise<CompiledMdx> {
  const headings: TocHeading[] = [];

  const evaluated = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm, remarkMermaid],
    rehypePlugins: [
      rehypeSlug,
      createRehypeExtractToc(headings),
      [
        rehypeAutolinkHeadings,
        {
          behavior: "wrap",
          properties: {
            className: ["heading-anchor"],
          },
        },
      ],
      [rehypePrettyCode, prettyCodeOptions],
    ],
  });

  const Content = evaluated.default as ComponentType<{
    components?: Record<string, unknown>;
  }>;

  return {
    Content,
    headings,
  };
}

export { mdxComponents };
