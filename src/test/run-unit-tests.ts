/**-----------------------------------------------------------------------------
 * Unit Test Runner
 *
 * Discovers and executes unit tests independently of the VS Code environment.
 *----------------------------------------------------------------------------*/

/* eslint-disable unicorn/prefer-module */

import * as fs from 'fs';
import * as path from 'path';
import Mocha = require('mocha');

// Creat eh Mocha test runner
const mocha = new Mocha({
    ui: 'tdd',
    color: true,
});

// Locate unit tests
const testsRoot = path.resolve(__dirname, 'unit');

const files = fs
    .readdirSync(testsRoot)
    .filter((file) => file.endsWith('.test.ts'));

if (files.length === 0) {
    throw new Error('No unit test files found.');
}

// Add files to the test suite
for (const file of files) {
    mocha.addFile(path.resolve(testsRoot, file));
}

// Run the tests
mocha.run((failures) => {
    process.exitCode = failures > 0 ? 1 : 0;
});
