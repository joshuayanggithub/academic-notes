// Fork fix: Obsidian's Page preview of a block (hovering [[#^id]]) renders only
// that block, and ctx.getSectionInfo() then reports line numbers relative to the
// block, not to the note. renderFragment matches records by note line, so the
// preview picked the note's first records: the box lost its "Theorem 1" label
// and an untagged display equation was replaced by the note's first equation.
// This maps a slice's lines back to note lines.
import type { MarkdownSectionInformation } from 'obsidian';

export function noteSection(info: MarkdownSectionInformation | null, source: string): MarkdownSectionInformation | null {
    if (!info || info.text === source) return info;
    const at = source.indexOf(info.text);
    // Not found: the full note while the index lags an edit keeps the old
    // behavior; an unknown block slice renders natively rather than mislabelled.
    if (at < 0) return info.text.length < source.length / 2 ? null : info;
    let offset = 0;
    for (let i = source.indexOf('\n'); i >= 0 && i < at; i = source.indexOf('\n', i + 1)) offset++;
    return offset ? { ...info, lineStart: info.lineStart + offset, lineEnd: info.lineEnd + offset } : info;
}
