export const whereFields={title:['Title','text'],language:['Language','text'],kind:['Type','text'],visibility:['Visibility','text'],year:['Year','number'],release_date:['Release date','date'],runtime:['Runtime','number'],director:['Director / creator','text'],original_language:['Original language','text'],genres:['Genre','array']};
export const whereOperators=type=>type==='array'?[['contains','contains'],['empty','is empty'],['not_empty','is not empty']]:[['eq','equals'],['neq','does not equal'],...(type==='text'?[['contains','contains'],['starts','starts with']]:[['gt','greater than'],['gte','greater than or equal'],['lt','less than'],['lte','less than or equal']]),['empty','is empty'],['not_empty','is not empty']];
const quote=value=>'"'+String(value).replaceAll('\\','\\\\').replaceAll('"','\\"')+'"';
export function whereExpression(rules,match='all'){
 if(!['all','any'].includes(match))throw new Error('Choose All or Any conditions.');
 if(rules.length>12)throw new Error('Use up to 12 conditions.');
 const clauses=rules.map(({field,operator,value})=>{
  const type=whereFields[field]?.[1];if(!type||!whereOperators(type).some(([op])=>op===operator))throw new Error('Invalid filter field or operator.');
  if(operator==='empty'||operator==='not_empty')return `${field}.${operator==='empty'?'is':'not.is'}.null`;
  value=String(value??'').trim();if(!value)throw new Error('Enter a value for every condition.');
  if(type==='number'&&!Number.isFinite(Number(value)))throw new Error('Enter a valid number.');
  if(type==='date'&&(!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value))throw new Error('Enter a valid date.');
  if(type==='array')return `${field}.cs.{${quote(value)}}`;
  if(operator==='contains'||operator==='starts'){const literal=value.replaceAll('\\','\\\\').replaceAll('%','\\%').replaceAll('_','\\_');return `${field}.ilike.${quote((operator==='contains'?'%':'')+literal+'%')}`;}
  return `${field}.${operator}.${type==='number'?Number(value):quote(value)}`;
 });
 return clauses.length?(match==='all'?`and(${clauses.join(',')})`:clauses.join(',')):'';
}
