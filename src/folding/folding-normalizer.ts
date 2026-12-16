/**-----------------------------------------------------------------------------
 * Fold Normalizer
 *
 * Resolves duplicate and conflicting folding ranges.
 *----------------------------------------------------------------------------*/

import { type TypedFoldRange, FOLD_KIND } from './fold-range';

/** Folding precedence, with lower values taking priority */
const foldPriority = [
    FOLD_KIND.STRUCTURAL,
    FOLD_KIND.COMMENT,
    FOLD_KIND.REGION,
] as const;

/** Determine if two folding ranges conflict */
function compatibleRanges(
    candidates: readonly TypedFoldRange[],
    higher: readonly TypedFoldRange[]
): readonly TypedFoldRange[] {
    if (higher.length === 0) return candidates;

    const points = new Set<number>();

    for (const { start, end } of candidates) {
        points.add(start);
        points.add(end);
    }

    const starts = new Map<number, TypedFoldRange | undefined>();
    const ends = new Map<number, TypedFoldRange | undefined>();
    const stack: TypedFoldRange[] = [];

    let index = 0;

    for (const line of [...points].sort((a, b) => a - b)) {
        // Add higher-priority ranges starting at or before this line
        while (index < higher.length && higher[index].start <= line) {
            stack.push(higher[index++]);
        }

        // Remove ranges ending before this line
        while (stack.length > 0 && stack[stack.length - 1].end < line) {
            stack.pop();
        }

        starts.set(line, stack[stack.length - 1]);

        // Remove ranges ending on this line
        while (stack.length > 0 && stack[stack.length - 1].end <= line) {
            stack.pop();
        }

        ends.set(line, stack[stack.length - 1]);
    }

    return candidates.filter(({ start, end }) => {
        const left = starts.get(start);
        const right = ends.get(end);

        return (
            (!left || (left.start < start && left.end >= end)) &&
            (!right || right.start < start)
        );
    });
}

/** Resolve conflicting folding ranges according to their precedence */
export function normalizeFoldingRanges(
    ranges: readonly TypedFoldRange[]
): TypedFoldRange[] {
    const ordered = ranges
        .filter((range) => range.end > range.start)
        .sort((a, b) => a.start - b.start || b.end - a.end);

    const accepted: TypedFoldRange[] = [];

    for (const kind of foldPriority) {
        const candidates = ordered.filter((range) => range.kind === kind);

        if (candidates.length === 0) continue;

        const stack: TypedFoldRange[] = [];

        for (const range of compatibleRanges(candidates, accepted)) {
            // Remove completed ranges
            while (
                stack.length > 0 &&
                stack[stack.length - 1].end < range.start
            ) {
                stack.pop();
            }

            const parent = stack[stack.length - 1];

            if (
                parent &&
                (range.start === parent.start || range.end > parent.end)
            ) {
                continue;
            }

            stack.push(range);
            accepted.push(range);
        }

        // Maintain document order for subsequent precedence levels
        accepted.sort((a, b) => a.start - b.start);
    }

    return accepted;
}
