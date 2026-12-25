export function downloadFile(name: string, content: string, mime: string){
    const url = URL.createObjectURL(new Blob([content], { type: `${mime};charset=utf-8` }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const fileSlug = (s: string) =>
    s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'page';

const PRINT_CSS = `
  @page { margin: 22mm; }
  body { font: 12pt/1.7 Georgia, 'Times New Roman', serif; color: #111; max-width: 42rem; margin: 0 auto; }
  h1 { font-size: 22pt; margin: 0 0 4pt; } h2 { font-size: 16pt; } h3 { font-size: 13pt; }
  h1, h2, h3 { line-height: 1.3; break-after: avoid; }
  .meta { font: 9pt Helvetica, Arial, sans-serif; color: #666; margin: 0 0 2pt; }
  ul, ol { padding-left: 1.4em; } ul.tasks { list-style: none; padding: 0; }
  ul.tasks li { display: flex; gap: .6em; } ul.tasks div { flex: 1; }
  .box { flex: none; width: .8em; height: .8em; margin-top: .45em; border: 1px solid #111; border-radius: 2px; }
  .box.on { background: #111; }
  blockquote { margin-left: 0; padding-left: 1em; border-left: 1px solid #999; color: #555; }
  pre { white-space: pre-wrap; font-size: 10pt; background: #f2f2f2; padding: .6em; }
  hr { border: 0; border-top: 1px solid #bbb; }
`;

/** Prints HMTL from a hidden iframe: the browser's print dialog has "Save as PDF",and no popup gets blocked. */
export function printHtml(title: string, body: string) {
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    frame.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><title>${title.replace(/</g, '&lt;')}</title><style>${PRINT_CSS}</style></head><body>${body}</body></html>`;
    frame.onload = () => {
        const win = frame.contentWindow;
        if(!win) return;
        win.onafterprint = () => frame.remove();
        win.focus();
        win.print();
        setTimeout(() => frame.remove(), 120_000); // some browsers never fire afterprint
    };
    document.body.append(frame);
}