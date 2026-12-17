/**-----------------------------------------------------------------------------
 * Bracket Folding Tests
 *
 * Unit tests for calculating folding ranges from OpenSCAD delimiters.
 *----------------------------------------------------------------------------*/

import * as assert from 'assert';

import { findBracketFolds } from '../../folding/bracket-folding';
import type { FoldRange } from '../../folding/fold-range';
import { findBracketPairs } from '../../parser/bracket-parser';
import { TestDocument } from '../helpers/test-document';

function assertBracketFolds(
    source: string,
    expected: readonly FoldRange[]
): void {
    const document = new TestDocument(source);
    const pairs = findBracketPairs(document.tokens);

    assert.deepStrictEqual(findBracketFolds(document, pairs), expected);
}

suite('Bracket Folding Test Suite', () => {
    test('Ignores single-line bracket pairs', () => {
        assertBracketFolds('cube([1, 2, 3]);', []);
    });

    test('Folds nested code blocks', () => {
        const source = [
            'module Wall() {',
            '   difference() {',
            '       cube(10);',
            '   }',
            '}',
        ].join('\n');

        assertBracketFolds(source, [
            { start: 1, end: 3 },
            { start: 0, end: 4 },
        ]);
    });

    test('Folds multiline arrays with Windows line endings', () => {
        const source = ['points = [', '   [1, 2]', '];'].join('\r\n');

        assertBracketFolds(source, [{ start: 0, end: 2 }]);
    });

    test('Folds multiline parameter lists', () => {
        // prettier-ignore
        const source = [
            'translate(',
            '   [1, 2, 3]',
            ') cube(5);'
        ].join('\n');

        assertBracketFolds(source, [{ start: 0, end: 2 }]);
    });

    test('Preserves empty lines within folding ranges', () => {
        assertBracketFolds('{\n\n}', [{ start: 0, end: 2 }]);
    });

    suite('Module declarations', () => {
        test('Folds modules with same-line opening braces', () => {
            // prettier-ignore
            const source = [
                'module Wall() {',
                '   cube(10);',
                '}',
            ].join('\n');

            assertBracketFolds(source, [{ start: 0, end: 2 }]);
        });

        test('Folds modules with next-line opening braces', () => {
            // prettier-ignore
            const source = [
                'module Wall()',
                '{',
                '   cube(10);',
                '}',
            ].join('\n');

            assertBracketFolds(source, [{ start: 0, end: 3 }]);
        });

        test('Folds modules with multiline parameters', () => {
            const source = [
                'module Wall(',
                '   width = 10,',
                '   height = 20',
                ') {',
                '   cube([width, height, 10]);',
                '}',
            ].join('\n');

            assertBracketFolds(source, [{ start: 0, end: 5 }]);
        });
    });

    suite('Conditional branches', () => {
        test('Preserves single-statement else branches', () => {
            const source = [
                'if (a) {',
                '    cube(1);',
                '} else sphere(1);',
            ].join('\n');

            assertBracketFolds(source, [{ start: 0, end: 1 }]);
        });

        test('Preserves single-line braced else branches', () => {
            const source = [
                'if (a) {',
                '    cube(1);',
                '} else { sphere(1); }',
            ].join('\n');

            assertBracketFolds(source, [{ start: 0, end: 1 }]);
        });

        test('Preserves multiline else branches', () => {
            const source = [
                'if (a) {',
                '    cube(1);',
                '} else {',
                '    sphere(1);',
                '}',
            ].join('\n');

            assertBracketFolds(source, [
                { start: 0, end: 1 },
                { start: 2, end: 4 },
            ]);
        });

        test('Ignores else keywords inside comments', () => {
            // prettier-ignore
            const source = [
                'if (a) {',
                '    cube(1);',
                '} // else',
            ].join('\n');

            assertBracketFolds(source, [{ start: 0, end: 2 }]);
        });

        test('Preserves closing braces preceding separate else lines', () => {
            const source = [
                'if (a) {',
                '    cube(1);',
                '}',
                'else sphere(1);',
            ].join('\n');

            assertBracketFolds(source, [{ start: 0, end: 2 }]);
        });
    });
});
