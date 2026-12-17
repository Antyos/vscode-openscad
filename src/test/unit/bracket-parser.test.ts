/**-----------------------------------------------------------------------------
 * Bracket Parser Tests
 *
 * Unit tests for matching OpenSCAD delimiters.
 *----------------------------------------------------------------------------*/

import * as assert from 'assert';

import { findBracketPairs } from '../../parser/bracket-parser';
import { tokenize } from '../../parser/tokenizer';

/** Assert that the source produces the expected bracket pairs */
function assertBracketPairs(
    source: string,
    expected: readonly [number, number][]
): void {
    const tokens = tokenize(source);
    const pairs = findBracketPairs(tokens);

    assert.deepStrictEqual(
        pairs.map(({ open, close }) => [open.start, close.start]),
        expected
    );
}

suite('Bracket Parser Test Suite', () => {
    suite('Matching delimiters', () => {
        const delimiters = ['()', '[]', '{}'];

        for (const delimiter of delimiters) {
            test(`Matches ${delimiter}`, () => {
                assertBracketPairs(delimiter, [[0, 1]]);
            });
        }

        test('Matches nested delimiters', () => {
            assertBracketPairs('([{}])', [
                [2, 3],
                [1, 4],
                [0, 5],
            ]);
        });

        test('Matches adjacent delimiters', () => {
            assertBracketPairs('()[]', [
                [0, 1],
                [2, 3],
            ]);
        });

        test('Matches delimiters across multiple lines', () => {
            assertBracketPairs('{\r\n}', [[0, 3]]);
        });
    });

    suite('Malformed delimiters', () => {
        test('Ignores mismatched delimiters', () => {
            assertBracketPairs('(]', []);
        });

        test('Ignores mismatched nested delimiters', () => {
            assertBracketPairs('([)', []);
        });

        test('Preserves complete pairs inside incomplete pairs', () => {
            assertBracketPairs('([]', [[1, 2]]);
        });

        test('Ignores unexpected closing delimiters', () => {
            assertBracketPairs(')([', []);
        });

        test('Recovers from unexpected closing delimiters', () => {
            assertBracketPairs('(])', [[0, 2]]);
        });
    });

    suite('Ignored delimiters', () => {
        test('Ignores delimiters inside strings and comments', () => {
            assertBracketPairs('"()" // []\n/* {} */', []);
        });

        test('Ignores delimiters inside include paths', () => {
            assertBracketPairs('include <a[b].scad>', []);
        });
    });
});
