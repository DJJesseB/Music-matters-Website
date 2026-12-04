import {formatTime} from './time-input.js?v=180';

const privatePresets = {
 Birthday:['Guest arrival','Welcome announcement','Dinner or refreshments','Cake or birthday moment','Open dancing','Last song or send-off'],
 Anniversary:['Guest arrival','Dinner or refreshments','Toasts & speeches','Surprise or special tradition','Open dancing','Last song or send-off'],
 Graduation:['Guest arrival','Welcome announcement','Toasts & speeches','Games, awards or activities','Open dancing','Last song or send-off'],
 'Holiday party':['Guest arrival','Welcome announcement','Dinner or refreshments','Games, awards or activities','Open dancing','Last song or send-off'],
 'Corporate event':['Guest arrival','Welcome announcement','Dinner or refreshments','Toasts & speeches','Games, awards or activities','Last song or send-off'],
 'Other private event':['Guest arrival','Special entrance','Welcome announcement','Open dancing','Last song or send-off']
};
const schoolPresets = {
 Prom:['Doors & check-in','Welcome & school reminders','Group photo or class photo','Open dancing','Prom or homecoming court','Last dance','Dismissal & pickup'],
 Homecoming:['Doors & check-in','Welcome & school reminders','Open dancing','Prom or homecoming court','Last dance','Dismissal & pickup'],
 'School dance':['Doors & check-in','Welcome & school reminders','Open dancing','Last dance','Dismissal & pickup'],
 'Semi-formal':['Doors & check-in','Welcome & school reminders','Group photo or class photo','Open dancing','Last dance','Dismissal & pickup'],
 'Other school event':['Doors & check-in','Welcome & school reminders','Awards or senior recognition','Games, performances or activities','Dinner or refreshments','Open dancing','Dismissal & pickup']
};
const momentHints = {
 'Prom or homecoming court':'List names, pronunciations, presentation order and walk-up cues.',
 'Doors & check-in':'Share check-in instructions and who gives the cue to open doors.',
 'Dismissal & pickup':'Give the DJ the pickup announcement and staff cue.',
 'Cake or birthday moment':'Who should gather, and what song should play?',
 'Surprise or special tradition':'Share the cue and what should stay a surprise.',
 'Toasts & speeches':'List speakers in order, with pronunciations and microphone needs.',
 'Open dancing':'Tell the DJ how to open the dance floor.'
};

export const schoolGuideFields = ['studentRequestApproach'];
export const privateGuideFields = ['occasion','celebrationTheme','musicVibe','requestApproach'];

export function mountGuidedPlanner({form,event,plan,school,esc,field,area,readCustomTimeline}) {
 const presets=school?schoolPresets:privatePresets;
 const titles=[...new Set(Object.values(presets).flat())];
 const sectionNames=['Event details','Moments','Music','DJ notes','Review'];
 const actions=form.querySelector('.actions');
 const cards=[...form.querySelectorAll(':scope > section, :scope > details')];
 const pages=sectionNames.map((name,index)=>{
  const section=document.createElement('section');
  section.className='guided-page';
  section.dataset.section='guided-'+index;
  section.innerHTML=`<h2 tabindex="-1">${name}</h2>`;
  return section;
 });
 const [basics,momentPage,music,notes,review]=pages;
 const bookingDetails=[['Event date',event.date],['Venue',event.venue],['Venue address',event.address],['Estimated attendance',event.guests],['Event start',formatTime(event.startTime)],['Event end',formatTime(event.endTime)]].filter(([,value])=>value);
 const title=school?'School Dance &amp; Prom Planner':'Private Event Planner';
 form.classList.add('guided-planner',school?'guided-school':'guided-private');
 form.insertAdjacentHTML('afterbegin',`<div class="guided-hero"><p>DJ JESSE B · ${school?'SCHOOL EVENTS':'PRIVATE EVENTS'}</p><h2>${title}</h2><div>${school?'Plan student highlights, music, and staff cues from doors open to the last dance.':'Pick the moments that matter, cue the music, and give your DJ a clear plan for the night.'}</div></div>
 <div class="guided-layout"><div class="guided-workspace"><nav aria-label="Planner sections"></nav><div class="guided-pages"></div><div class="guided-navigation"><button type="button" class="secondary" data-guided-back>← Back</button><button type="button" data-guided-next>Continue →</button></div></div><section class="card guided-glance"><h2>At a glance</h2><p data-guided-meta></p><ol data-guided-schedule></ol></section></div>`);
 form.querySelector('.guided-pages').append(...pages);
 const navigation=form.querySelector('.guided-navigation');
 const nav=form.querySelector('.guided-workspace nav');
 const previous=navigation.querySelector('[data-guided-back]');
 const next=navigation.querySelector('[data-guided-next]');
 const glance=form.querySelector('[data-guided-schedule]');
 form.querySelector('[data-guided-meta]').textContent=[event.name,event.date,event.venue].filter(Boolean).join(' · ');
 const timeline=form.querySelector('#moments').closest('section');
 if(school){
  const [eventDetails,announcements,schoolMusic,venue,vendors]=cards.filter(card=>card.classList.contains('school-worksheet'));
  const legacy=cards.find(card=>card.tagName==='DETAILS');
  basics.append(eventDetails);
  music.append(schoolMusic);
  schoolMusic.querySelector('.grid').insertAdjacentHTML('beforeend',area('How should the DJ handle student requests?','answer_studentRequestApproach',plan.answers?.studentRequestApproach,'For example, use the approved request list and check with the adviser before adding a song.'));
  notes.append(announcements,venue,vendors,legacy);
  for(const name of ['school','eventName','theme','attendance']){
   const original=basics.querySelector('[name=answer_'+name+']');
   if(original?.tagName!=='TEXTAREA'||original.value.includes('\n'))continue;
   const entry=document.createElement('input');
   entry.name=original.name;
   entry.value=original.value;
   original.replaceWith(entry);
  }
  const kind=basics.querySelector('[name=answer_eventKind]');
  if(kind.tagName==='TEXTAREA'){
   const input=document.createElement('input');
   input.name=kind.name;
   input.value=kind.value;
   input.setAttribute('list','guided-school-types');
   kind.replaceWith(input);
  }
  basics.insertAdjacentHTML('beforeend',`<datalist id="guided-school-types">${Object.keys(presets).map(type=>`<option value="${esc(type)}"></option>`).join('')}</datalist>`);
 }else{
  const [earlierNotes,existingMusic]=cards;
  const answers=plan.answers||{};
  basics.insertAdjacentHTML('beforeend',`<div class="grid"><label>Occasion<select name="answer_occasion"><option value="">Choose an occasion</option>${Object.keys(presets).map(type=>`<option${type===answers.occasion?' selected':''}>${esc(type)}</option>`).join('')}</select></label>${field('Theme or dress code','answer_celebrationTheme',answers.celebrationTheme)}</div>`);
  basics.insertAdjacentHTML('beforeend',`<dl class="guided-booking-details">${bookingDetails.map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`);
  existingMusic.querySelector('h2').remove();
  music.insertAdjacentHTML('beforeend',`<div class="grid">${area('What should the room feel like?','answer_musicVibe',answers.musicVibe,'Disco and funk early, then upbeat throwbacks for dancing.')}${area('How should the DJ handle guest requests?','answer_requestApproach',answers.requestApproach,'For example, check with the host first.')}</div>`);
  music.append(existingMusic);
  notes.append(earlierNotes);
 }
 const stored=plan.guidedMoments||{};
 momentPage.insertAdjacentHTML('beforeend',`<p>Switch on the moments you want. Switching one off keeps its details in your draft.</p><button type="button" class="secondary" data-guided-suggest>Add suggested moments</button><div data-guided-presets></div>`);
 const presetsRoot=momentPage.querySelector('[data-guided-presets]');
 presetsRoot.innerHTML=titles.map((name,index)=>{
  const item=stored[name]||{};
  return `<section class="wedding-moment" data-guide-moment>
   <label class="moment-switch"><span>${esc(name)}</span><input type="checkbox" role="switch" aria-label="Include ${esc(name)}" aria-controls="guided-moment-${index}" ${item.enabled?'checked':''}><span class="switch-track" aria-hidden="true"></span></label>
   <div class="wedding-moment-details" id="guided-moment-${index}" ${item.enabled?'':'hidden'}>
    <div class="grid"><div><label>Time<input data-guide-time type="time" value="${esc(item.time)}" ${item.tbd?'disabled':''}></label><label class="check-row"><input data-guide-tbd type="checkbox" ${item.tbd?'checked':''}> Time TBD</label></div>
    ${field('Song, artist or music style','',item.music,'text','data-guide-music')}
    ${area('DJ / MC cues','',item.notes,momentHints[name])}</div>
   </div></section>`;
 }).join('');
 timeline.querySelector('h2').textContent='Custom moments';
 timeline.querySelector('p').textContent='Add activities that aren’t listed above. Leave the time blank if it’s still TBD.';
 momentPage.append(timeline);
 review.insertAdjacentHTML('beforeend','<p>Check your plan before you send it for DJ review.</p><div data-guided-review></div><button type="button" class="secondary" data-guided-print>Print event plan</button>');
 const reviewBody=review.querySelector('[data-guided-review]');
 const rows=[...presetsRoot.children];
 const read=()=>Object.fromEntries(rows.map((row,index)=>[titles[index],{
  enabled:row.querySelector('[role=switch]').checked,
  time:row.querySelector('[data-guide-time]').value,
  tbd:row.querySelector('[data-guide-tbd]').checked,
  music:row.querySelector('input[type=text]').value,
  notes:row.querySelector('textarea').value
 }]));
 function activeTimeline(){
  const active=Object.entries(read()).filter(([,item])=>item.enabled).map(([detail,item])=>({
   detail,time:item.tbd?'':item.time,music:item.music,notes:item.notes,guidedMoment:detail
  }));
  const valid=time=>Boolean(formatTime(time));
  const start=form.elements.namedItem('answer_eventStart')?.value||event.startTime;
  const end=form.elements.namedItem('answer_eventEnd')?.value||event.endTime;
  const overnight=valid(start)&&valid(end)&&end<start;
  const order=({time})=>valid(time)?(overnight&&time<=end?'1':'0')+time:'2';
  return [...active,...readCustomTimeline()].sort((a,b)=>order(a).localeCompare(order(b)));
 }
 function update(){
  const timeline=activeTimeline();
  glance.innerHTML=timeline.length?timeline.map(item=>`<li><b>${esc(formatTime(item.time)||'TBD')}</b><span>${esc(item.detail||'Custom moment')}</span></li>`).join(''):'<li>Selected moments will appear here.</li>';
  if(review.hidden)return;
  const valuesFor=(root)=>[...root.querySelectorAll('input[name],select[name],textarea[name]')].filter(input=>input.type!=='hidden'&&input.value.trim()).map(input=>{
   const label=input.closest('label');
   const name=label?.querySelector(':scope > span')?.textContent||[...label?.childNodes||[]].filter(node=>node.nodeType===3).map(node=>node.textContent).join('').trim()||input.name;
   return `<dt>${esc(name)}</dt><dd>${esc(formatTime(input.value)||input.value)}</dd>`;
  }).join('');
  reviewBody.innerHTML=`<h3>Run of show</h3><ol>${timeline.map(item=>`<li><strong>${esc(formatTime(item.time)||'TBD')} · ${esc(item.detail||'Custom moment')}</strong>${item.music?`<div>Music · ${esc(item.music)}</div>`:''}${item.notes?`<div>DJ / MC · ${esc(item.notes)}</div>`:''}</li>`).join('')||'<li>Add your event moments to build the run of show.</li>'}</ol>`+
   [basics,music,notes].map(section=>{const booked=section===basics&&!school?bookingDetails.map(([label,value])=>`<dt>${label}</dt><dd>${esc(value)}</dd>`).join(''):'';const values=booked+valuesFor(section);return values?`<h3>${section.querySelector('h2').textContent}</h3><dl>${values}</dl>`:'';}).join('');
 }
 let step=0;
 function show(index,focus=false){
  step=index;
  pages.forEach((page,i)=>{page.hidden=i!==index;});
  [...nav.children].forEach((button,i)=>{if(i===index)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');});
  previous.hidden=index===0;
  next.hidden=index===pages.length-1;
  actions.querySelector('[name=submit]').hidden=index!==pages.length-1;
  update();
  if(focus)pages[index].querySelector('h2').focus();
 }
 sectionNames.forEach((name,index)=>{
  const button=document.createElement('button');
  button.type='button';
  button.dataset.tab='guided-'+index;
  button.textContent=name;
  button.onclick=()=>show(index,true);
  nav.append(button);
 });
 previous.onclick=()=>show(step-1,true);
 next.onclick=()=>show(step+1,true);
 form.querySelector('[data-guided-suggest]').onclick=()=>{
  const selected=String(form.elements.namedItem(school?'answer_eventKind':'answer_occasion')?.value||(event.type==='Corporate'?'Corporate event':'')).trim().toLowerCase();
  const type=Object.keys(presets).find(name=>name.toLowerCase()===selected)||
   (school?(selected.includes('prom')?'Prom':selected.includes('homecoming')?'Homecoming':'School dance'):'Other private event');
  for(const title of presets[type]){
   const checkbox=rows[titles.indexOf(title)].querySelector('[role=switch]');
   if(!checkbox.checked){checkbox.checked=true;checkbox.dispatchEvent(new Event('input',{bubbles:true}));}
  }
 };
 form.addEventListener('input',event=>{
  const target=event.target;
  const card=target.closest('[data-guide-moment]');
  if(card&&target.matches('[role=switch]'))card.querySelector('.wedding-moment-details').hidden=!target.checked;
  if(card&&target.matches('[data-guide-tbd]'))card.querySelector('[data-guide-time]').disabled=target.checked;
  update();
 });
 review.querySelector('[data-guided-print]').onclick=()=>{
  const sheet=document.createElement('section');
  sheet.className='guided-print-sheet';
  sheet.innerHTML=`<h1>${esc(event.name||'Event plan')}</h1><p>${esc([event.date,event.venue].filter(Boolean).join(' · '))}</p>`+reviewBody.innerHTML;
  document.body.append(sheet);
  document.body.classList.add('printing-guided-plan');
  try{window.print();}finally{document.body.classList.remove('printing-guided-plan');sheet.remove();}
 };
 show(0);
 return {read,activeTimeline,update,revealMoments:()=>show(1,true)};
}
