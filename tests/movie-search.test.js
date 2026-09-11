import test from 'node:test';import assert from 'node:assert/strict';import {searchMovies} from '../src/movie-search.js';
const movies=[{id:'1',title:'Other',year:2000,director:'Monster',genres:[],cast:[]},{id:'2',title:'Monster',year:2023,director:null,language:null,genres:[],cast:[]},{id:'3',title:'Amélie',year:2001},{id:'4',title:'Spider-Man: Homecoming',year:2017}];
test('movie title matches precede people and missing metadata is safe',()=>assert.deepEqual(searchMovies(movies,'monster').map(m=>m.id),['2','1']));
test('browse search matches titles directly even with rated or hidden recommendation history',()=>assert.deepEqual(searchMovies(movies,'monster',{titlesOnly:true}).map(m=>m.id),['2']));
test('search tolerates accents punctuation spaces and case',()=>{assert.equal(searchMovies(movies,'  AMELIE ')[0].id,'3');assert.equal(searchMovies(movies,'spider man')[0].id,'4');});
