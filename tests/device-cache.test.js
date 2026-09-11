import test from 'node:test';
import assert from 'node:assert/strict';
import {cacheKey,freshCache,readDeviceCache,writeDeviceCache} from '../src/device-cache.js';
test('device cache isolates accounts and data types',()=>{assert.notEqual(cacheKey('alice','catalog'),cacheKey('bob','catalog'));assert.notEqual(cacheKey('alice','catalog'),cacheKey('alice','music'));assert.notEqual(cacheKey('a:b','c'),cacheKey('a','b:c'));});
test('expired and future-dated cache entries are not used',()=>{assert.ok(freshCache({savedAt:100},150,100));assert.equal(freshCache({savedAt:100},200,100),false);assert.equal(freshCache({savedAt:200},100,100),false);assert.equal(freshCache(null),false);});
test('unavailable device storage falls back without blocking app',async()=>{assert.equal(await readDeviceCache('alice','catalog'),null);assert.equal(await writeDeviceCache('alice','catalog',[]),null);});
