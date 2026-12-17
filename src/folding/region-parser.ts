/**-----------------------------------------------------------------------------
 * Region Parser
 *
 * Identifies region markers and matching region pairs in OpenSCAD source files.
 *----------------------------------------------------------------------------*/

import type { ObjectValues } from 'src/types';
import type { SourceDocument } from '../parser/source-document';
import { TOKEN_KIND } from '../parser/tokenizer';

const REGION_KIND = {
    START: 'start',
    END: 'end',
} as const;

export type RegionKind = ObjectValues<typeof REGION_KIND>;

/** Represents a single region marker */
export interface RegionMarker {
    kind: RegionKind;
    line: number;
    name?: string;
}

/** Represents a matched pair of region markesr */
export interface RegionRange {
    start: RegionMarker;
    end: RegionMarker;
}

/** Determine if a comment has a region marker */
export function isRegionMarker(value: string): boolean {
    return regionMarker.test(value);
}

/** Matches region start and end markers */
const regionMarker = /^\/\/[\t ]*#(region|endregion)\b/;

/** Find all region markers in the document */
export function findRegionMarkers(document: SourceDocument): RegionMarker[] {
    const markers: RegionMarker[] = [];

    for (const token of document.tokens) {
        if (token.kind !== TOKEN_KIND.LINE_COMMENT) continue;

        const marker = regionMarker.exec(token.value);

        if (!marker || !document.isFirstNonWhitespace(token.start)) continue;

        markers.push({
            kind: marker[1] === 'region' ? REGION_KIND.START : REGION_KIND.END,
            line: document.lineAtOffset(token.start),
        });
    }

    return markers;
}

/** Pair matching region start and end markers */
export function pairRegionMarkers(markers: RegionMarker[]): RegionRange[] {
    const openRegions: RegionMarker[] = [];
    const ranges: RegionRange[] = [];

    for (const marker of markers) {
        if (marker.kind === REGION_KIND.START) {
            openRegions.push(marker);
        } else {
            const start = openRegions.pop();

            if (start) {
                ranges.push({
                    start,
                    end: marker,
                });
            }
        }
    }

    return ranges;
}
