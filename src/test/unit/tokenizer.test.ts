/**-----------------------------------------------------------------------------
 * Tokenizer Tests
 *
 * Unit tests for the OpenSCAD tokenizer.
 *----------------------------------------------------------------------------*/

import * as assert from 'assert';

import { TOKEN_KIND, tokenize, type TokenKind } from '../../parser/tokenizer';

function assertSingleToken(source: string, kind: TokenKind): void {
    assert.deepStrictEqual(tokenize(source), [
        {
            kind,
            value: source,
            start: 0,
            end: source.length,
        },
    ]);
}

function testTokenKind(
    name: string,
    kind: TokenKind,
    values: readonly string[]
): void {
    suite(name, () => {
        for (const value of values) {
            test(`Recognizes ${value}`, () => {
                assertSingleToken(value, kind);
            });
        }
    });
}

suite('Tokenizer Test Suite', () => {
    test('Empty source returns no tokens', () => {
        assert.deepStrictEqual(tokenize(''), []);
    });

    test('Whitespace returns no tokens', () => {
        assert.deepStrictEqual(tokenize('  \t\r\n  '), []);
    });

    test('Tokenizes a simple module call', () => {
        const tokens = tokenize('cube(10);');

        assert.deepStrictEqual(tokens, [
            {
                kind: TOKEN_KIND.IDENTIFIER,
                value: 'cube',
                start: 0,
                end: 4,
            },
            {
                kind: TOKEN_KIND.DELIMITER,
                value: '(',
                start: 4,
                end: 5,
            },
            {
                kind: TOKEN_KIND.NUMBER,
                value: '10',
                start: 5,
                end: 7,
            },
            {
                kind: TOKEN_KIND.DELIMITER,
                value: ')',
                start: 7,
                end: 8,
            },
            {
                kind: TOKEN_KIND.PUNCTUATION,
                value: ';',
                start: 8,
                end: 9,
            },
        ]);
    });

    test('Ignores delimiters inside line comments', () => {
        assertSingleToken('// { [ (', TOKEN_KIND.LINE_COMMENT);
    });

    test('Ignores region markers inside block comments', () => {
        assertSingleToken('/*\n//#region\n}\n*/', TOKEN_KIND.BLOCK_COMMENT);
    });

    test('Handles escaped quotes inside strings', () => {
        assertSingleToken('"a\\"}b"', TOKEN_KIND.STRING);
    });

    test('Handles unterminated block comments', () => {
        assertSingleToken('/* {', TOKEN_KIND.BLOCK_COMMENT);
    });

    test('Recognizes include paths following comments', () => {
        const source = 'include /* note */ <parts/[wall].scad>';
        const tokens = tokenize(source);

        assert.deepStrictEqual(
            tokens.map((token) => token.kind),
            [
                TOKEN_KIND.IDENTIFIER,
                TOKEN_KIND.BLOCK_COMMENT,
                TOKEN_KIND.INCLUDE_PATH,
            ]
        );
    });

    test('Distinguishes comparison operators from include paths', () => {
        const tokens = tokenize('x < y && z > 0');

        assert.deepStrictEqual(
            tokens.map((token) => token.kind),
            [
                TOKEN_KIND.IDENTIFIER,
                TOKEN_KIND.OPERATOR,
                TOKEN_KIND.IDENTIFIER,
                TOKEN_KIND.OPERATOR,
                TOKEN_KIND.IDENTIFIER,
                TOKEN_KIND.OPERATOR,
                TOKEN_KIND.NUMBER,
            ]
        );
    });

    testTokenKind('Numbers', TOKEN_KIND.NUMBER, [
        '0',
        '123',
        '12.34',
        '.78',
        '42.',
        '1e5',
        '1E5',
        '1.125e-3',
        '1.253E+3',
    ]);

    testTokenKind('Identifiers', TOKEN_KIND.IDENTIFIER, [
        'cube',
        'WallTile',
        'wall_height',
        '_private',
        'point2',
        '$fn',
        '$fa',
        '$fs',
        '$children',
        '$custom_variable',
    ]);

    testTokenKind('Operators', TOKEN_KIND.OPERATOR, [
        '+',
        '-',
        '*',
        '/',
        '%',
        '^',
        '=',
        '==',
        '!=',
        '<',
        '>',
        '<=',
        '>=',
        '&&',
        '||',
        '!',
        '?',
        ':',
        '#',
    ]);

    testTokenKind('Delimiters', TOKEN_KIND.DELIMITER, [
        '(',
        ')',
        '[',
        ']',
        '{',
        '}',
    ]);

    testTokenKind('Punctuation', TOKEN_KIND.PUNCTUATION, [',', ';', '.']);
});
