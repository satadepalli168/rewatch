export const primaryMoods=['Relaxed','Happy','Romantic','Emotional','Need a Laugh','Comfort Watch','High Energy','Tired'];
export const secondaryMoods=['Thoughtful','Curious','Adrenaline Rush','Want a Scare','Heartwarming','Escape Reality','Nostalgic','Inspire Me','Me Time','Healing','Stressed','Overwhelmed','Something Intense','Feel-Good','Late Night','Need Motivation'];
const profile=(genres={},familiarity=0,novelty=.3,runtimePreference=null,themes=[])=>({genres,familiarity,rewatchAffinity:familiarity,novelty,runtimePreference,themes});
const warm={Comedy:1,Family:1,Romance:.7,Horror:-1};
export const moodProfiles={
 Relaxed:profile(warm,.5,.2,110),Happy:profile(warm,.2),Romantic:profile({Romance:1,Comedy:.5,Drama:.3},.2),Emotional:profile({Drama:1,Romance:.7},.2,.3,null,['grief','relationship','family']),
 'Need a Laugh':profile({Comedy:1,Family:.4,Romance:.3,Horror:-.6,Drama:-.2},.2),
 'Comfort Watch':profile(warm,1,.1,120), 'High Energy':profile({Action:1,Adventure:.8,Thriller:.6},.1,.5),Tired:profile(warm,.9,.1,100),
 Thoughtful:profile({Drama:1,Mystery:.8,Documentary:.8,'Science Fiction':.6},.1,.5),Curious:profile({Documentary:.7,Mystery:.5,'Science Fiction':.4},0,1),
 'Adrenaline Rush':profile({Action:1,Thriller:1,Crime:.7,Adventure:.7,'Science Fiction':.5},0,.5),
 'Want a Scare':profile({Horror:1,Thriller:.8,Mystery:.5},0,.5),Heartwarming:profile(warm,.5,.2,null,['friendship','hope','reunion']),
 'Escape Reality':profile({Fantasy:1,'Science Fiction':1,Adventure:.8,Animation:.7,History:.3},.1,.7),
 Nostalgic:profile({},1.3,.05), 'Inspire Me':profile({Drama:.6,Documentary:.4},.3,.4,null,['underdog','athlete','dream','achievement']),
 'Me Time':profile({},.6,.3),Healing:profile(warm,.9,.1,null,['hope','friendship','healing']),Stressed:profile(warm,.8,.1,100),Overwhelmed:profile(warm,1,.1,95),
 'Something Intense':profile({Thriller:1,Crime:.8,Drama:.6,Horror:.5},0,.5), 'Feel-Good':profile(warm,.5,.2,null,['hope','friendship']),
 'Late Night':profile({Thriller:.8,Mystery:1,Crime:.7,Drama:.3},.2,.4,120), 'Need Motivation':profile({Drama:.6,Documentary:.4},.3,.3,null,['underdog','athlete','dream','achievement'])
};
export const normalizeMood=m=>({Alone:'Me Time',Recovery:'Healing',Demotivated:'Need Motivation','High energy':'High Energy'}[m]||m);
export function selectedMoodProfile(value){const names=(Array.isArray(value)?value:[value]).map(normalizeMood);return moodProfiles[names[0]]||profile();}
export const moodIcon=m=>({'Romantic':'heart','Emotional':'heart','Need a Laugh':'laugh','Comfort Watch':'armchair','High Energy':'zap',Tired:'moon',Happy:'smile',Relaxed:'coffee','Want a Scare':'ghost',Healing:'sprout',Nostalgic:'history',Curious:'compass'}[m]||'sparkles');
