import test from 'node:test';
import assert from 'node:assert/strict';
import {whereExpression} from '../src/admin-where.js';
test('where conditions support AND and OR without changing values',()=>{const rules=[{field:'year',operator:'gte',value:'2024'},{field:'language',operator:'eq',value:'Telugu'}];assert.equal(whereExpression(rules),'and(year.gte.2024,language.eq."Telugu")');assert.equal(whereExpression(rules,'any'),'year.gte.2024,language.eq."Telugu"');});
test('where rejects arbitrary fields operators and malformed values',()=>{for(const r of [{field:'password',operator:'eq',value:'x'},{field:'year',operator:'or',value:'1'},{field:'year',operator:'eq',value:'abc'},{field:'release_date',operator:'eq',value:'2025-02-30'}])assert.throws(()=>whereExpression([r]));});
test('where quotes punctuation so text cannot create additional conditions',()=>{assert.equal(whereExpression([{field:'title',operator:'eq',value:'a,b).or(x'}]),'and(title.eq."a,b).or(x")');assert.equal(whereExpression([{field:'release_date',operator:'empty'}]),'and(release_date.is.null)');assert.equal(whereExpression([]),'');});
