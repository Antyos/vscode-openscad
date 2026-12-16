/**-----------------------------------------------------------------------------
 * Comment Folding
 *
 * Determines folding ranges for multiline OpenSCAD comments.
 *----------------------------------------------------------------------------*/

import type { SourceDocument } from '../parser/source-document';
import { TOKEN_KIND } from '../parser/tokenizer';
import type { FoldRange } from './fold-range';
import { isRegionMarker } from './region-parser';

/** Calculate folding ranges for multiline block comments */
export function findCommentFolds(document: SourceDocument): FoldRange[] {
    const ranges: FoldRange[] = [];
    let group: FoldRange | undefined;

    function finishGroup(): void {
        if (group && group.end > group.start) {
            ranges.push(group);
        }

        group = undefined;
    }

    for (const token of document.tokens) {
        if (
            token.kind === TOKEN_KIND.LINE_COMMENT &&
            !isRegionMarker(token.value) &&
            document.isFirstNonWhitespace(token.start)
        ) {
            const line = document.lineAtOffset(token.start);

            if (group && line === group.end + 1) {
                group.end = line;
            } else {
                finishGroup();
                group = { start: line, end: line };
            }

            continue;
        }

        finishGroup();

        if (token.kind === TOKEN_KIND.BLOCK_COMMENT) {
            const start = document.lineAtOffset(token.start);
            const end = document.lineAtOffset(token.end - 1);

            if (end > start) ranges.push({ start, end });
        }
    }

    finishGroup();

    return ranges;
}
