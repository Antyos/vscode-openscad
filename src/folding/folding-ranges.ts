/**-----------------------------------------------------------------------------
 * Folding Ranges
 *
 * Collects and normalizes folding ranges for OpenSCAD documents.
 *----------------------------------------------------------------------------*/

import { findBracketPairs } from '../parser/bracket-parser';
import type { SourceDocument } from '../parser/source-document';
import { findBracketFolds } from './bracket-folding';
import { findCommentFolds } from './comment-folding';
import { type TypedFoldRange, FOLD_KIND } from './fold-range';
import { normalizeFoldingRanges } from './folding-normalizer';
import { findRegionMarkers, pairRegionMarkers } from './region-parser';

/** Find all applicable folding ranges in the document */
export function findFoldingRanges(
    document: SourceDocument,
    regionsEnabled: boolean
): TypedFoldRange[] {
    const pairs = findBracketPairs(document.tokens);
    const ranges: TypedFoldRange[] = [];

    // Structural folding
    for (const fold of findBracketFolds(document, pairs)) {
        ranges.push({ ...fold, kind: FOLD_KIND.STRUCTURAL });
    }

    // Comment folding
    for (const fold of findCommentFolds(document)) {
        ranges.push({ ...fold, kind: FOLD_KIND.COMMENT });
    }

    // Region folding
    if (regionsEnabled) {
        const markers = findRegionMarkers(document);

        for (const { start, end } of pairRegionMarkers(markers)) {
            ranges.push({
                start: start.line,
                end: end.line,
                kind: FOLD_KIND.REGION,
            });
        }
    }

    return normalizeFoldingRanges(ranges);
}
