import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { extractBlock, extractBlocks } from '../lib/schemas.mjs';

describe('extractBlocks', () => {
  const doc = ['# T', '', '```yaml pfs-conflicts', 'book: 1', '```', '', '```yaml pfs-other', 'x: 1', '```', '', '```yaml pfs-conflicts', 'book: 2', '```', ''].join('\n');

  it('returns every block of the tag in order, CRLF included', () => {
    assert.deepEqual(extractBlocks(doc, 'pfs-conflicts'), ['book: 1', 'book: 2']);
    assert.deepEqual(extractBlocks(doc.replace(/\n/g, '\r\n'), 'pfs-conflicts'), ['book: 1', 'book: 2']);
  });
  it('returns [] when none', () => {
    assert.deepEqual(extractBlocks(doc, 'pfs-milestones'), []);
  });
  it('extractBlock is still the first block or null', () => {
    assert.equal(extractBlock(doc, 'pfs-conflicts'), 'book: 1');
    assert.equal(extractBlock(doc, 'pfs-milestones'), null);
  });
});
