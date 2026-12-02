// Fork fix: stable "Theorem 1" reference widgets in Live Preview.
//
// 1. Obsidian hides the [[ and ]] of an internal link with replace decorations
//    that start and end at the same positions as the plugin's reference widget.
//    CodeMirror merges overlapping replace ranges and keeps the decoration of the
//    higher precedence. When Obsidian's won, the whole [[#^id]] became Obsidian's
//    empty placeholder span: the reference disappeared after the cursor moved
//    next to it and away again. `refPrecedence` puts the plugin's widgets first.
//
// 2. The widgets are computed from the index, and the index is rebuilt only
//    after the editor is idle. Upstream dropped every widget while the index
//    lagged an edit, so all references in the note flickered back to raw
//    [[#^id]] text on each keystroke. `mapRefs` keeps the widgets of every
//    reference and maps their positions through the edit instead; only a widget
//    whose own text was edited is dropped. `hideAtSelection` then shows the raw
//    text of the reference at the cursor, as upstream does.
import { Prec, type EditorState, type Extension, type Range } from '@codemirror/state';
import { Decoration, type DecorationSet, type ViewUpdate } from '@codemirror/view';

export function refPrecedence(extension: Extension): Extension {
    return Prec.highest(extension);
}

/** Positions of every reference widget, mapped through an edit. Selection is not applied here. */
export function mapRefs(all: DecorationSet, update: ViewUpdate): DecorationSet {
    if (!update.docChanged) return all;
    const ranges: Range<Decoration>[] = [], changes = update.changes;
    for (const it = all.iter(); it.value; it.next()) {
        // Typing just before or after a widget keeps it; an edit inside it drops it.
        let edited = false;
        changes.iterChangedRanges((fromA, toA) => { if (fromA < it.to && toA > it.from) edited = true; });
        if (edited) continue;
        const from = changes.mapPos(it.from, 1), to = changes.mapPos(it.to, -1);
        if (to > from) ranges.push(it.value.range(from, to));
    }
    return Decoration.set(ranges, true);
}

/** A reference that the cursor or a selection touches shows its raw [[...]] text. */
export function hideAtSelection(all: DecorationSet, state: EditorState): DecorationSet {
    const selection = state.selection.ranges;
    return all.update({ filter: (from, to) => !selection.some(s => s.from <= to && s.to >= from) });
}
