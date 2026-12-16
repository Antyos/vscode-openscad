/**-----------------------------------------------------------------------------
 * Fold Range
 *
 * Shared representation of a foldable range of lines.
 *----------------------------------------------------------------------------*/

import type { ObjectValues } from 'src/types';

export const FOLD_KIND = {
    STRUCTURAL: 'structural',
    COMMENT: 'comment',
    REGION: 'region',
} as const;

export type FoldKind = ObjectValues<typeof FOLD_KIND>;

/** Represents a foldable range of lines */
export interface FoldRange {
    start: number;
    end: number;
}

/** Represents a folding range with an associated folding type */
export interface TypedFoldRange extends FoldRange {
    kind: FoldKind;
}
