import MarkdownIt from 'markdown-it';

export interface DocTocItem {
  id: string;
  text: string;
  level: number;
}

export interface RenderedDoc {
  html: string;
  toc: DocTocItem[];
}

const md = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: false,
  typographer: false,
});

const defaultLinkOpen = md.renderer.rules.link_open;
md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  const href = token.attrGet('href') || '';
  if (/^https?:\/\//i.test(href)) {
    token.attrSet('target', '_blank');
    token.attrSet('rel', 'noopener noreferrer');
  }
  if (defaultLinkOpen) {
    return defaultLinkOpen(tokens, idx, options, env, self);
  }
  return self.renderToken(tokens, idx, options);
};

export function renderDocMarkdown(source: string): RenderedDoc {
  const env = {};
  const tokens = md.parse(String(source || ''), env);
  const toc: DocTocItem[] = [];
  let headingIndex = 0;

  tokens.forEach((token, index) => {
    if (token.type !== 'heading_open') return;
    if (token.tag !== 'h2' && token.tag !== 'h3') return;
    const inlineToken = tokens[index + 1];
    const children = inlineToken?.children || [];
    const text = children
      .filter((child) => child.type === 'text' || child.type === 'code_inline')
      .map((child) => child.content)
      .join('')
      .trim();
    if (!text) return;
    const id = `doc-heading-${++headingIndex}`;
    token.attrSet('id', id);
    toc.push({
      id,
      text,
      level: token.tag === 'h2' ? 2 : 3,
    });
  });

  return {
    html: md.renderer.render(tokens, md.options, env),
    toc,
  };
}
