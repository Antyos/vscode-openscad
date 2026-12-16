/**-----------------------------------------------------------------------------
 * Folding Ranges Tests
 *
 * Integration tests for structural, comment and region folding.
 *----------------------------------------------------------------------------*/

import * as assert from 'assert';

import { type TypedFoldRange, FOLD_KIND } from '../../folding/fold-range';
import { findFoldingRanges } from '../../folding/folding-ranges';
import { TestDocument } from '../helpers/test-document';

/** Assert that the document produces the expected folding ranges */
function assertFoldingRanges(
    source: string,
    regionsEnabled: boolean,
    expected: readonly TypedFoldRange[]
): void {
    const document = new TestDocument(source);

    assert.deepStrictEqual(
        findFoldingRanges(document, regionsEnabled),
        expected
    );
}

suite('Folding Ranges Test Suite', () => {
    suite('Combined folding', () => {
        const source = [
            '// #region Walls',
            'module Wall()',
            '{',
            '    // First',
            '    // Second',
            '}',
            '// #endregion',
        ].join('\n');

        test('Includes all folding types when regions are enabled', () => {
            assertFoldingRanges(source, true, [
                { kind: FOLD_KIND.REGION, start: 0, end: 6 },
                { kind: FOLD_KIND.STRUCTURAL, start: 1, end: 5 },
                { kind: FOLD_KIND.COMMENT, start: 3, end: 4 },
            ]);
        });

        test('Preserves structural and comment folding when regions are disabled', () => {
            assertFoldingRanges(source, false, [
                { kind: FOLD_KIND.STRUCTURAL, start: 1, end: 5 },
                { kind: FOLD_KIND.COMMENT, start: 3, end: 4 },
            ]);
        });
    });

    suite('Conflicting ranges', () => {
        test('Preserves structural folds crossing an earlier region', () => {
            const source = [
                '// #region Walls',
                'module Wall() {',
                '// #endregion',
                '}',
            ].join('\n');

            assertFoldingRanges(source, true, [
                { kind: FOLD_KIND.STRUCTURAL, start: 1, end: 3 },
            ]);
        });

        test('Preserves structural folds crossing a later region', () => {
            const source = [
                'module Wall() {',
                '// #region Walls',
                '}',
                '// #endregion',
            ].join('\n');

            assertFoldingRanges(source, true, [
                { kind: FOLD_KIND.STRUCTURAL, start: 0, end: 2 },
            ]);
        });
    });

    suite('Region boundaries', () => {
        test('Ignores regions inside block comments', () => {
            // prettier-ignore
            const source = [
                '/*',
                '// #region',
                '// #endregion',
                '*/',
            ].join('\n');

            assertFoldingRanges(source, true, [
                { kind: FOLD_KIND.COMMENT, start: 0, end: 3 },
            ]);
        });

        test('Preserves nested regions in document order', () => {
            const source = [
                '// #region',
                '// #region',
                'cube(1);',
                '// #endregion',
                '// #endregion',
            ].join('\n');

            assertFoldingRanges(source, true, [
                { kind: FOLD_KIND.REGION, start: 0, end: 4 },
                { kind: FOLD_KIND.REGION, start: 1, end: 3 },
            ]);
        });
    });
});
