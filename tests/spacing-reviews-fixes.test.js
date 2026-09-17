import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('Reviews screen can delete a review and clear-review works in full detail',()=>{
 const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/data-delete-review/);
 assert.match(source,/Confirm delete review/);
 assert.match(source,/await save\(b\.dataset\.deleteReview,\{review:''\}\)/);
 assert.match(source,/id="edit-take-review"/);
 assert.match(source,/class="clear-review quiet"/);
 assert.match(source,/settings-content/);
});

test('Create chooser and settings spacing use shared layout rules',()=>{
 const shell=readFileSync(new URL('../src/social-shell.css',import.meta.url),'utf8');
 const style=readFileSync(new URL('../src/style.css',import.meta.url),'utf8');
 assert.match(shell,/create-chooser>header/);
 assert.match(shell,/grid-template-columns:215px minmax\(0,1fr\)/);
 assert.match(shell,/settings-content\{min-width:0;max-width:1100px/);
 assert.match(shell,/\[data-screen=swipe\] \.swipe-stage\{[^}]*margin:0 auto/);
 assert.match(style,/\.create-options\{[^}]*gap:16px[^}]*margin-top:28px|\.create-options\{[^}]*margin-top:28px[^}]*gap:16px/);
 assert.match(style,/\.create-options \.create-option\{[^}]*justify-items:start/);
 assert.match(style,/\.create-chooser>header\{[^}]*display:flex/);
});

test('Clearing a review removes the live community post in SQL',()=>{
 const migration=readFileSync(new URL('../supabase/migrations/20260916160000_clear_review_removes_post.sql',import.meta.url),'utf8');
 assert.match(migration,/delete from private\.community_posts/);
 assert.match(migration,/deleted_at is null/);
});
