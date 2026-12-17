/**-----------------------------------------------------------------------------
 * Comment Folding Tests
 *
 * Unit tests for calculating multiline comment folding ranges.
 *----------------------------------------------------------------------------*/

import * as assert from 'assert';

import { findCommentFolds } from '../../folding/comment-folding';
import type { FoldRange } from '../../folding/fold-range';
import { TestDocument } from '../helpers/test-document';

function assertCommentFolds(
    source: string,
    expected: readonly FoldRange[]
): void {
    const document = new TestDocument(source);

    assert.deepStrictEqual(findCommentFolds(document), expected);
}

suite('Comment Folding Test Suite', () => {
    suite('Block comments', () => {
        test('Folds multiline block comments', () => {
            const source = '/*\nbody\n*/\n';

            assertCommentFolds(source, [{ start: 0, end: 2 }]);
        });

        test('Folds multiple independent comments', () => {
            // prettier-ignore
            const source = [
                '/* a',
                '*/',
                'cube(1);',
                '/* b',
                '*/',
            ].join('\n');

            assertCommentFolds(source, [
                { start: 0, end: 1 },
                { start: 3, end: 4 },
            ]);
        });

        test('Folds comments containing region markers', () => {
            const source = '/*\n//#region\n*/';

            assertCommentFolds(source, [{ start: 0, end: 2 }]);
        });

        suite('Handles unterminated block comments', () => {
            const lineEndings = [
                { name: 'LF', value: '\n' },
                { name: 'CRLF', value: '\r\n' },
                { name: 'CR', value: '\r' },
            ];

            for (const { name, value } of lineEndings) {
                test(`Handles unterminated block comments with ${name} line endings`, () => {
                    // prettier-ignore
                    const source = [
                        '/* unfinished',
                        'body',
                        '',
                    ].join(value);

                    assertCommentFolds(source, [{ start: 0, end: 1 }]);
                });
            }
        });
    });

    suite('Consecutive line comments', () => {
        test('Folds consecutive line comments', () => {
            const source = [
                '// First comment',
                '// Second comment',
                '// Third comment',
            ].join('\n');

            assertCommentFolds(source, [{ start: 0, end: 2 }]);
        });

        test('Ignores changes in indentation', () => {
            const source = [
                '// First comment',
                '   // Second comment',
                '       // Third comment',
                '// Fourth comment',
            ].join('\n');

            assertCommentFolds(source, [{ start: 0, end: 3 }]);
        });

        test('Preserves empty comment lines', () => {
            const source = [
                '// Module: Wall()',
                '//',
                '// Arguments:',
                '//   width = Width of the wall.',
            ].join('\n');

            assertCommentFolds(source, [{ start: 0, end: 3 }]);
        });

        test('Separates comments divided by empty lines', () => {
            const source = [
                '// First comment',
                '// Second comment',
                '',
                '// Third comment',
                '// Fourth comment',
            ].join('\n');

            assertCommentFolds(source, [
                { start: 0, end: 1 },
                { start: 3, end: 4 },
            ]);
        });

        test('Excludes region markers from comment groups', () => {
            const source = [
                '// #region Walls',
                '// Module: Wall()',
                '// Synopsis: Generates a wall',
                '// #endregion',
            ].join('\n');

            assertCommentFolds(source, [{ start: 1, end: 2 }]);
        });

        test('Ignores trailing comments', () => {
            const source = [
                'width = 10; // Wall width',
                'height = 20; // Wall height',
            ].join('\n');

            assertCommentFolds(source, []);
        });

        test('Ignore isolated line comments', () => {
            const source = [
                '// First comment',
                'cube(10);',
                '// Second comment',
            ].join('\n');

            assertCommentFolds(source, []);
        });

        test('Separates comment groups containing code', () => {
            const source = [
                '// First comment',
                '// Second comment',
                'cube(10);',
                '// Third comment',
                '// Fourth comment',
            ].join('\n');

            assertCommentFolds(source, [
                { start: 0, end: 1 },
                { start: 3, end: 4 },
            ]);
        });
    });

    suite('Ignored Comments', () => {
        const cases = [
            {
                description: 'Single-line block comments',
                source: '/* one */',
            },
            {
                description: 'Comment delimiters inside strings',
                source: '"/*"\n// */',
            },
        ];

        for (const { description, source } of cases) {
            test(description, () => {
                assertCommentFolds(source, []);
            });
        }
    });
});
