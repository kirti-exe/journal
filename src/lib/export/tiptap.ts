import type { Page } from "@/types/models";

interface N {
    type?: string;
    text?: string;
    attrs?: Record<string, unknown>;
    marks?: { type: string }[];
    content?: N[];
}

const MOODS = ['awful', 'low', 'okay', 'good', 'great'];
const hasMark = (n: N, m: string) => !!n.marks?.some((x) => x.type === m);

// Markdown
function inlineMd(nodes: N[] = []): string {
    return nodes
        .map((n) => {
            if(n.type === 'hardBreak') return '  \n';
            let t = n.text ?? '';
            if(hasMark(n, 'code')) t = '`' + t + '`';
            if(hasMark(n, 'bold')) t = `**${t}**`;
            if(hasMark(n, 'italic')) t = `_${t}_`;
            if(hasMark(n, 'strike')) t = `~~${t}~~`;
            return t;
        })
        .join('');
}

/** `shift` pushes headings down, so a page title can sit above the page's own headings. */
export function toMarkDown(doc: unknown, shift = 0): string {
    function block(n: N): string {
        switch(n.type) {
            case 'paragraph': return inlineMd(n.content);
            case 'heading': return '#'.repeat(Math.min(6, Number(n.attrs?.level ?? 1) + shift)) + ' ' + inlineMd(n.content);
            case 'bulletList': return list(n, () => '- ');
            case 'orderedList': return list(n, (i) => `${i + 1}. `);
            case 'taskList': return list(n, (_, item) => (item.attrs?.checked ? '- [x] ' : '- [] '));
            case 'blockquote': return (n.content ?? []).map(block).join('\n\n').split('\n').map((l) => `> ${l}`.trimEnd()).join('\n');
            case 'codeBlock': return '```\n' + (n.content ?? []).map((c) => c.text ?? '').join('') + '\n```';
            case 'horizontalRule': return '---';
            default: return inlineMd(n.content);
        }
    }
    // Nested content is indented under its marker so sub-tasks stay nested.
    function list(n: N, marker: (i: number, item: N) => string): string {
        return (n.content ?? [])
          .map((item, i) => {
            const m = marker(i, item);
            const body = (item.content ?? []).map(block).join('\n');
            return m + body.split('\n').map((l, j) => (j === 0 || !l ? l : ' '.repeat(m.length) + l)).join('\n');
          })
          .join('\n');
    }
    return ((doc as N)?.content ?? []).map(block).filter((s) => s.trim()).join('\n\n');
}

// HTML (for the PDF)

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function inlineHtml(nodes: N[] = []): string {
    return nodes
      .map((n) => {
        if(n.type === 'hardBreak') return '<br>';
        let t = esc(n.text ?? '');
        if(hasMark(n, 'code')) t = `<code>${t}</code?>`;
        if(hasMark(n, 'bold')) t = `<strong>${t}</strong>`;
        if(hasMark(n, 'italic')) t = `<em>${t}</em>`;
        if(hasMark(n, 'strike')) t = `<s>${t}</s>`;
        return t; 
      })
      .join('');
}

export function toHtml(doc: unknown): string {
    function block(n: N): string {
        const kids = () => (n.content ?? []).map(block).join('');
        switch(n.type){
            case 'paragraph': return `<p>${inlineHtml(n.content)}</p>`;
            case 'heading': {
                const l = Math.min(6, Number(n.attrs?.level ?? 1) + 1); // the page title is the h1
                return `<h${l}>${inlineHtml(n.content)}</h${l}>`;
            }
            case 'bulletList': return `<ul>${kids()}</ul>`;
            case 'orderedList': return `<ol>${kids()}</ol>`;
            case 'taskList': return `<ul class="tasks">${kids()}</ul>`;
            case 'listItem': return `<li>${kids()}</li>`;
            case 'taskItem': return `<li><span class="box${n.attrs?.checked ? ' on' : ''}"></span><div>${kids()}</div></li>`;
            case 'blockquote': return `<blockquote>${kids()}</blockquote>`;
            case 'codeBlock': return `<pre>${esc((n.content ?? []).map((c) => c.text ?? '').join(''))}</pre>`;
            case 'horizontalRule': return '<hr>';
            default: return `<p>${inlineHtml(n.content)}</p>`; 
        }
    }
    return ((doc as N)?.content ?? []).map(block).join('');
}

// whole pages
type Exportable = Pick<Page, 'title' | 'tags' | 'mood' | 'content'>;

const metaLines = (p: Exportable) =>
[
    p.mood ? `Mood: ${p.mood} of 5, ${MOODS[p.mood - 1]}` : '',
    p.tags.length ? `Tags: ${p.tags.map((t) => `#${t}`).join(' ')}` : '',
].filter(Boolean);

export function pageToMarkdown(p: Exportable, level = 1): string {
    return [`${'#'.repeat(level)} ${p.title}`, metaLines(p).join('  \n'), toMarkDown(p.content, level)]
        .filter(Boolean)
        .join('\n\n');
}

export function pageToHtml(p: Exportable): string {
    const meta = metaLines(p).map((l) => `<p class="meta">${esc(l)}</p>`).join('');
    return `<h1>${esc(p.title)}</h1>${meta}${toHtml(p.content)}`;
}