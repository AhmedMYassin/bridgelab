import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

function ExternalLink({ node: _node, ...props }: { node?: unknown } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...props} target="_blank" rel="noreferrer noopener" />;
}

export function Markdown({ children, className = '' }: { children: string; className?: string }) {
  return (
    <div className={`markdown ${className}`.trim()}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ a: ExternalLink }}>
        {children}
      </ReactMarkdown>
    </div>
  );
}

/**
 * Renders a single inline paragraph of Markdown (emphasis, inline code, links)
 * inside headings, labels, list items, and buttons without adding block
 * margins or a wrapping <p>.
 */
export function InlineMarkdown({ children, className = '' }: { children: string; className?: string }) {
  return (
    <span className={`inline-markdown ${className}`.trim()}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ExternalLink,
          p: ({ children: content }) => <span>{content}</span>,
        }}
      >
        {children}
      </ReactMarkdown>
    </span>
  );
}
