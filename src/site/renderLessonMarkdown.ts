import { Marked } from 'marked';

export interface LessonMarkupClasses {
  speech: string;
  debate: string;
  homework: string;
}

export function renderLessonMarkdown(
  markdown: string,
  classes: LessonMarkupClasses = {
    speech: 'lesson-speech-badge',
    debate: 'lesson-debate-badge',
    homework: 'lesson-homework-box',
  },
): string {
  const marked = new Marked();
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        if (depth === 3) {
          const speech = /^Speech:\s*(.*)$/i.exec(text);
          if (speech?.[1] !== undefined) {
            return `<h3><span class="${classes.speech}">Speech</span> ${speech[1]}</h3>\n`;
          }
          const debate = /^Debate:\s*(.*)$/i.exec(text);
          if (debate?.[1] !== undefined) {
            return `<h3><span class="${classes.debate}">Debate</span> ${debate[1]}</h3>\n`;
          }
          if (/homework/i.test(text)) {
            return `<h3 class="lesson-homework">${text}</h3>\n`;
          }
        }
        return `<h${depth}>${text}</h${depth}>\n`;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const titleAttr = title ? ` title="${title}"` : '';
        const external = /^https?:\/\//i.test(href);
        const rel = external ? ' target="_blank" rel="noopener"' : '';
        return `<a href="${href}"${titleAttr}${rel}>${text}</a>`;
      },
    },
  });
  function wrapHomework(html: string): string {
    return html.replace(/<h3 class="lesson-homework">[\s\S]*?(?=<h3\b|$)/g, (block) => {
      return `<div data-homework class="${classes.homework}">${block.trim()}</div>\n`;
    });
  }

  const html = marked.parse(markdown, {
    async: false,
  });
  if (typeof html !== 'string') return '';
  return wrapHomework(html);
}
