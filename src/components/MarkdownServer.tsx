import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

/** Server-only Markdown renderer. Used for research documents so KaTeX is
 *  generated once on the server and the client only hydrates the result. */
export function MarkdownServer({ children, className = "" }: { children: string; className?: string }) {
  return (
    <div className={`prose-tech ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>{children}</ReactMarkdown>
    </div>
  );
}
