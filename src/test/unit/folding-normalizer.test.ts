/**-----------------------------------------------------------------------------
 * Folding Normalizer Tests
 *
 * Unit tests for resolving duplicate and conflicting folding ranges.
 *----------------------------------------------------------------------------*/

import * as assert from 'assert';

import {
    FOLD_KIND,
    type FoldKind,
    type TypedFoldRange,
} from '../../folding/fold-range';
import { normalizeFoldingRanges } from '../../folding/folding-normalizer';

/** Create a typed folding range */
function fold(kind: FoldKind, start: number, end: number): TypedFoldRange {
    return { kind, start, end };
}

/** Verify normalization independently of input order */
function assertNormalized(
    ranges: readonly TypedFoldRange[],
    expected: readonly TypedFoldRange[]
): void {
    assert.deepStrictEqual(normalizeFoldingRanges(ranges), expected);

    assert.deepStrictEqual(
        normalizeFoldingRanges([...ranges].reverse()),
        expected
    );
}

suite('Folding Normalizer Test Suite', () => {
    suite('Folding precedence', () => {
        test('Structural folds override earlier crossing regions', () => {
            const structural = fold(FOLD_KIND.STRUCTURAL, 3, 7);
            const region = fold(FOLD_KIND.REGION, 0, 5);

            assertNormalized([structural, region], [structural]);
        });

        test('Structural folds override later crossing regions', () => {
            const structural = fold(FOLD_KIND.STRUCTURAL, 3, 7);
            const region = fold(FOLD_KIND.REGION, 5, 9);

            assertNormalized([structural, region], [structural]);
        });

        test('Structural folds override crossing comments', () => {
            const structural = fold(FOLD_KIND.STRUCTURAL, 3, 7);
            const comment = fold(FOLD_KIND.COMMENT, 2, 6);

            assertNormalized([structural, comment], [structural]);
        });

        test('Comments override crossing regions', () => {
            const comment = fold(FOLD_KIND.COMMENT, 2, 6);
            const region = fold(FOLD_KIND.REGION, 0, 5);

            assertNormalized([comment, region], [comment]);
        });

        test('Structural folds override regions with identical starts', () => {
            const structural = fold(FOLD_KIND.STRUCTURAL, 3, 7);
            const region = fold(FOLD_KIND.REGION, 3, 9);

            assertNormalized([structural, region], [structural]);
        });
    });

    suite('Range relationships', () => {
        test('Preserves properly nested ranges', () => {
            const region = fold(FOLD_KIND.REGION, 0, 9);
            const structural = fold(FOLD_KIND.STRUCTURAL, 3, 7);
            const comment = fold(FOLD_KIND.COMMENT, 4, 6);

            assertNormalized(
                [structural, region, comment],
                [region, structural, comment]
            );
        });

        test('Preserves independent ranges', () => {
            const structural = fold(FOLD_KIND.STRUCTURAL, 3, 7);
            const comment = fold(FOLD_KIND.COMMENT, 8, 9);

            assertNormalized([structural, comment], [structural, comment]);
        });

        test('Preserves ranges sharing an ending line', () => {
            const structural = fold(FOLD_KIND.STRUCTURAL, 3, 7);
            const region = fold(FOLD_KIND.REGION, 4, 7);

            assertNormalized([structural, region], [structural, region]);
        });

        test('Prefers the outermost range of equal precedence', () => {
            const inner = fold(FOLD_KIND.STRUCTURAL, 3, 7);
            const outer = fold(FOLD_KIND.STRUCTURAL, 3, 9);

            assertNormalized([inner, outer], [outer]);
        });

        test('Prefers earlier crossing ranges of equal precedence', () => {
            const first = fold(FOLD_KIND.STRUCTURAL, 3, 7);
            const second = fold(FOLD_KIND.STRUCTURAL, 5, 9);

            assertNormalized([first, second], [first]);
        });

        test('Preserves an enclosing region sharing a structural ending', () => {
            const first = fold(FOLD_KIND.STRUCTURAL, 7, 12);
            const second = fold(FOLD_KIND.STRUCTURAL, 13, 24);
            const region = fold(FOLD_KIND.REGION, 1, 24);

            assertNormalized([first, second, region], [region, first, second]);
        });

        test('Preserves multiple nested ranges sharing an ending', () => {
            const region = fold(FOLD_KIND.REGION, 0, 20);
            const structural = fold(FOLD_KIND.STRUCTURAL, 5, 20);
            const comment = fold(FOLD_KIND.COMMENT, 10, 20);

            assertNormalized(
                [region, structural, comment],
                [region, structural, comment]
            );
        });

        test('Rejects a region crossing multiple independent folds', () => {
            const first = fold(FOLD_KIND.STRUCTURAL, 0, 5);
            const second = fold(FOLD_KIND.STRUCTURAL, 10, 15);
            const region = fold(FOLD_KIND.REGION, 3, 12);

            assertNormalized([first, second, region], [first, second]);
        });
    });

    suite('Invalid and duplicate ranges', () => {
        test('Removes duplicate ranges', () => {
            const structural = fold(FOLD_KIND.STRUCTURAL, 3, 7);

            assertNormalized([structural, { ...structural }], [structural]);
        });

        test('Removes single-line and reversed ranges', () => {
            const structural = fold(FOLD_KIND.STRUCTURAL, 3, 7);
            const single = fold(FOLD_KIND.REGION, 9, 9);
            const reversed = fold(FOLD_KIND.COMMENT, 8, 2);

            assertNormalized([structural, single, reversed], [structural]);
        });
    });
});
