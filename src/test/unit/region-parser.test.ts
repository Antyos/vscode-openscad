/**-----------------------------------------------------------------------------
 * Region Parser Tests
 *
 * Unit tests for identifying and pairing OpenSCAD region markers.
 *----------------------------------------------------------------------------*/

import * as assert from 'assert';

import {
    findRegionMarkers,
    pairRegionMarkers,
    type RegionMarker,
} from '../../folding/region-parser';
import { TestDocument } from '../helpers/test-document';

/** Find region markers within the supplied source */
function getMarkers(source: string): RegionMarker[] {
    return findRegionMarkers(new TestDocument(source));
}

suite('Region Parser Test Suite', () => {
    suite('Region recognition', () => {
        test('Recognizes region markers without spaces', () => {
            const source = '//#region\n//#endregion';

            assert.deepStrictEqual(getMarkers(source), [
                { kind: 'start', line: 0 },
                { kind: 'end', line: 1 },
            ]);
        });

        test('Recognizes indented region markers', () => {
            const source = '\t// #region Walls\r\n  //#endregion';

            assert.deepStrictEqual(getMarkers(source), [
                { kind: 'start', line: 0 },
                { kind: 'end', line: 1 },
            ]);
        });
    });

    suite('Ignored markers', () => {
        const cases = [
            {
                description: 'Markers inside block comments',
                source: '/*\n//#region\n//#endregion\n*/',
            },
            {
                description: 'Markers inside strings',
                source: 'echo("//#region");',
            },
            {
                description: 'Markers following code',
                source: 'cube(); // #region',
            },
            {
                description: 'Incomplete region keywords',
                source: '//#reg',
            },
            {
                description: 'Keywords with trailing characters',
                source: '//#regional',
            },
            {
                description: 'Ordinary comments',
                source: '// This is a region',
            },
        ];

        for (const { description, source } of cases) {
            test(description, () => {
                assert.deepStrictEqual(getMarkers(source), []);
            });
        }
    });

    suite('Region pairing', () => {
        test('Pairs nested regions', () => {
            const source = [
                '//#region Outer',
                '//#region Inner',
                '//#endregion',
                '//#endregion',
            ].join('\n');

            const pairs = pairRegionMarkers(getMarkers(source));

            assert.deepStrictEqual(
                pairs.map(({ start, end }) => [start.line, end.line]),
                [
                    [1, 2],
                    [0, 3],
                ]
            );
        });

        test('Ignores unmatched markers', () => {
            const source = '//#endregion\n//#region';

            assert.deepStrictEqual(pairRegionMarkers(getMarkers(source)), []);
        });

        test('Preserves complete regions inside incomplete regions', () => {
            const source = [
                '//#region Outer',
                '//#region Inner',
                '//#endregion',
            ].join('\n');

            const pairs = pairRegionMarkers(getMarkers(source));

            assert.deepStrictEqual(
                pairs.map(({ start, end }) => [start.line, end.line]),
                [[1, 2]]
            );
        });
    });
});
