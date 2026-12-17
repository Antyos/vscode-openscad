import * as assert from 'assert';
// You can import and use all API from the 'vscode' module
// as well as import your extension to test it
import * as vscode from 'vscode';

import {
    getExportExtensionsForSave,
    getExportFileExtensionList,
} from 'src/export/export-file-extensions';
import { OpenscadVersion } from 'src/preview/openscad-exe';

suite('Extension Test Suite', () => {
    vscode.window.showInformationMessage('Start all tests.');

    suite('Export file extensions', () => {
        const executable = (version: string) => ({
            version: new OpenscadVersion(version),
            filePath: 'openscad',
            arguments_: [],
        });

        test('uses the extensions available before OpenSCAD 2026.11', () => {
            const extensions = getExportFileExtensionList(
                executable('2026.10')
            );

            assert.ok(extensions.includes('amf'));
            assert.ok(!extensions.includes('obj'));
        });

        test('uses the extensions available since OpenSCAD 2026.11', () => {
            const extensions = getExportFileExtensionList(
                executable('2026.11')
            );
            const saveFilters = getExportExtensionsForSave(
                executable('2026.11')
            );

            assert.ok(!extensions.includes('amf'));
            assert.ok(extensions.includes('obj'));
            assert.ok(extensions.includes('wrl'));
            assert.ok(extensions.includes('pov'));
            assert.ok(extensions.includes('param'));
            assert.ok(!('AMF' in saveFilters));
            assert.deepStrictEqual(saveFilters['OBJ'], ['obj']);
        });

        test('compares the numeric version when a suffix follows the minor version', () => {
            const releaseCandidate = executable('2026.11-RC1');

            assert.strictEqual(releaseCandidate.version.suffix, '-RC1');
            assert.ok(
                getExportFileExtensionList(releaseCandidate).includes('obj')
            );
        });

        test('uses the pre-2026.11 extensions for an unknown version', () => {
            assert.ok(
                getExportFileExtensionList(executable('unknown')).includes(
                    'amf'
                )
            );
        });
    });
});
