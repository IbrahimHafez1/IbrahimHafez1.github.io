const directory = document.getElementById('tabs');
const tabs = Array.from(directory.querySelectorAll('a'));
const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
const portfolioTitle = document.title;

function showProject(activeTab) {
  tabs.forEach((tab, index) => {
    const selected = tab === activeTab;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[index].hidden = !selected;
    if (selected) {
      const projectName = panels[index].querySelector('h3').textContent;
      document.title = `${projectName} | Ibrahim Hafez`;
    }
  });
}

function selectProject(tab) {
  showProject(tab);
  // Keep the project directory in view as readers move between records.
  if (location.hash !== tab.hash) history.pushState(null, '', tab.hash);
}

directory.setAttribute('role', 'tablist');
tabs.forEach((tab, index) => {
  const panel = panels[index];
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
  tab.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectProject(tab);
  });
  tab.addEventListener('keydown', event => {
    let destination;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        destination = (index + 1) % tabs.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        destination = (index + tabs.length - 1) % tabs.length;
        break;
      case 'Home': destination = 0; break;
      case 'End': destination = tabs.length - 1; break;
      case ' ':
        event.preventDefault();
        selectProject(tab);
        return;
      default: return;
    }
    event.preventDefault();
    // Arrow keys explore the list. Enter or Space opens the focused project.
    tab.tabIndex = -1;
    tabs[destination].tabIndex = 0;
    tabs[destination].focus();
  });
});
directory.addEventListener('focusout', event => {
  if (directory.contains(event.relatedTarget)) return;
  tabs.forEach(tab => {
    tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
  });
});
function restoreProject() {
  const linkedTab = tabs.find(candidate => candidate.hash === location.hash);
  const activeTab = linkedTab || tabs.find(tab=>tab.getAttribute('aria-selected')==='true') || tabs[0];
  showProject(activeTab);
  if (!linkedTab) document.title = portfolioTitle;
  if (tabs.includes(document.activeElement)) activeTab.focus({ preventScroll: true });
}
restoreProject();
window.addEventListener('hashchange', restoreProject);

const centerActiveTab = () => {
  if (directory.scrollWidth <= directory.clientWidth) return
  const active = directory.querySelector('[aria-selected=true]')
  directory.scrollLeft = active.offsetLeft - (directory.clientWidth - active.offsetWidth) / 2
}
directory.addEventListener('click', centerActiveTab)
directory.addEventListener('keydown', event => { if (['Enter', ' '].includes(event.key)) centerActiveTab() })
window.addEventListener('hashchange', centerActiveTab)
centerActiveTab()
const motionButton = document.getElementById('motion')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const hero = document.querySelector('.hero')
const sculpture = hero.querySelector('figure')
const root = document.documentElement
let paused = reducedMotion.matches

function updateMotion() {
  root.classList.toggle('paused', paused)
  root.classList.toggle('away', document.hidden)
  const label = paused ? 'Play animations' : 'Pause animations'
  motionButton.setAttribute('aria-label', label)
  motionButton.title = label
  if (paused) sculpture.style.transform = ''
}

motionButton.hidden = false
motionButton.onclick = () => { paused = !paused; updateMotion() }
reducedMotion.onchange = () => { paused = reducedMotion.matches; updateMotion() }
document.addEventListener('visibilitychange', updateMotion)
updateMotion()

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    entry.target.classList.toggle('onscreen', entry.isIntersecting)
    if (entry.isIntersecting) entry.target.classList.add('entered')
  }
})
document.querySelectorAll('.hero,.record-cover,.system-art,.oss-layout,.career').forEach(section => observer.observe(section))
const pointer = matchMedia('(hover:hover) and (pointer:fine)')
let frame
hero.addEventListener('pointermove', event => {
  if (paused || !pointer.matches || frame) return
  frame = requestAnimationFrame(() => {
    frame = null
    const bounds = hero.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - .5
    const y = (event.clientY - bounds.top) / bounds.height - .5
    sculpture.style.transform = 'perspective(950px) rotateX('+(-16*y)+'deg) rotateY('+(22*x)+'deg) translate('+x*15+'px,'+y*11+'px)'
  })
})
hero.addEventListener('pointerleave', () => {
  cancelAnimationFrame(frame)
  frame = null
  sculpture.style.transform = ''
})
const loadwiseLink = document.querySelector('.highlights a[href="#loadwise"]')
loadwiseLink.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  selectProject(document.getElementById('tab-loadwise'))
  centerActiveTab()
  document.getElementById('tabs').scrollIntoView({block:'start'})
  document.getElementById('tab-loadwise').focus({preventScroll:true})
})

;
;(() => {
  document.querySelectorAll('.case-flow').forEach(flow => {
    const steps = flow.querySelectorAll('button')
    flow.addEventListener('click', event => {
      const selected = event.target.closest('button')
      if (!selected) return
      steps.forEach(step => {
        const active = step === selected
        step.setAttribute('aria-pressed', String(active))
        document.getElementById(step.getAttribute('aria-controls')).hidden = !active
      })
    })
  })
})()

;
;(() => {
  const lab = document.getElementById('play')
  const choices = [...lab.querySelectorAll('.lab-switch button')]
  const action = lab.querySelector('.lab-action')
  const panel = lab.querySelector('.lab-panel')
  const experiments = [
    {
      project:'The Cooking School', title:'Two checkouts. One seat.',
      context:'Both customers check the last seat at the same time. Try locking the row so the second checkout waits for the first to finish.',
      states:[
        ['Without a lock','Run with a row lock', ['Checkout A','1 seat left'],['Checkout B','1 seat left'],['Both reserve','2 bookings'],'One seat oversold'],
        ['With a row lock','Remove the lock',['Checkout A','Reserves seat'],['Checkout B','Waits for A'],['B checks again','0 seats left'],'One booking confirmed']
      ]
    },
    {
      project:'Loadwise · N+1 queries', title:'How many trips to the database?',
      context:'Load ten teams and their members. Compare a separate lookup for every team with one query that fetches all ten teams’ members.',
      states:[
        ['Per-team lookups','Batch the queries',['Fetch teams','1 query'],['Fetch members','10 queries'],['Teams returned','10'],'11 queries in total'],
        ['Batched lookup','Use separate lookups',['Fetch teams','1 query'],['Fetch members','1 query'],['Teams returned','10'],'2 queries for the same data']
      ]
    },
    {
      project:'Intelladent · Background jobs', title:'A reminder fails to send.',
      context:'The delivery provider is briefly offline. Let a worker retry at increasing intervals while the appointment stays booked.',
      states:[
        ['Retries disabled','Retry the job',['At booking','Unavailable'],['Job status','Failed'],['Appointment','Saved'],'Reminder undelivered'],
        ['Simulated backoff','Reset the job',['At booking','Unavailable'],['After 1 second','Unavailable'],['After 3 seconds','Delivered'],'Reminder sent on attempt 3']
      ]
    },
    {
      project:'Simbel AI · Tenant boundaries', title:'One account. Two workspaces.',
      context:'This demo account belongs to two organizations. Switch between them to see how scoping every query to the active tenant changes the results.',
      states:[
        ['Workspace A','Switch to workspace B',['Organization','Studio A'],['Campaigns','Spring, Autumn'],['Other records','Excluded'],'2 campaigns visible'],
        ['Workspace B','Switch to workspace A',['Organization','Studio B'],['Campaigns','Winter'],['Other records','Excluded'],'1 campaign visible']
      ]
    },
    {
      project:'Loadwise · Example finding', title:'Can you spot the missed error?',
      context:'The notification function returns a promise. Step through this example to see how an unhandled rejection can escape the calling function.',
      states:[
        ['Example code','Inspect the code','  notify(order);','What happens if delivery fails?'],
        ['Floating promise','Apply the fix','  <mark>notify(order);</mark>','The caller returns before delivery finishes.'],
        ['Awaited promise','Reset the example','  <mark>await</mark> notify(order);','Delivery failures now propagate to the caller.']
      ]
    }
  ]
  let active = experiments[0]
  let step = 0
  function render() {
    const [status, label, ...items] = active.states[step]
    const result = items.pop()
    const output = typeof items[0] === 'string'
      ? '<pre>async function send(order) {\n'+items[0]+'\n}</pre>'
      : items.map(([name,value])=>'<div class="lab-step"><span>'+name+'</span><b>'+value+'</b></div>').join('')
    panel.innerHTML = '<div class="lab-status '+(step ? 'done' : '')+'">'+status+'</div>'+output+'<strong>'+result+'</strong>'
    action.textContent = label+' →'
  }
  function select(index) {
    active = experiments[index]
    step = 0
    choices.forEach((button,position)=>button.setAttribute('aria-pressed',String(position === index)))
    lab.querySelector('.lab-tag').textContent = active.project
    lab.querySelector('h3').textContent = active.title
    lab.querySelector('p').textContent = active.context
    render()
  }
  choices.forEach((button,index)=>button.addEventListener('click',()=>select(index)))
  action.addEventListener('click',()=>{
    step = (step+1)%active.states.length
    render()
  })
  select(0)
})()

;
;(() => {
const theme = document.querySelector('#theme')
const resume = document.querySelector('#resume')
const notice = document.querySelector('#notice')
const art = sculpture.querySelector('img')
sculpture.style.setProperty('--shape','url("'+art.src+'")')
function syncTheme(){
  const light = root.classList.contains('light')
  theme.title = light ? 'Switch to dark theme' : 'Switch to light theme'
  theme.setAttribute('aria-label',theme.title)
  document.querySelector('meta[name="theme-color"]').content = light ? '#fff8f0' : '#180d20'
}
function changeTheme(){
  const light = root.classList.toggle('light')
  try{localStorage.setItem('ibrahim-theme',light?'light':'dark')}catch{}
  syncTheme()
}
syncTheme()
theme.onclick = () => {
  if(paused || !document.startViewTransition) return changeTheme()
  const box=theme.getBoundingClientRect()
  root.style.setProperty('--cx',box.left+box.width/2+'px')
  root.style.setProperty('--cy',box.top+box.height/2+'px')
  document.startViewTransition(changeTheme)
}
document.querySelector('#viewcv').onclick=()=>resume.showModal()
document.querySelector('#closecv').onclick=()=>resume.close()
document.querySelector('#savecv').onclick=()=>document.querySelector('.cv-link').click()
resume.addEventListener('click',event=>{
  if(event.target===resume)resume.close()
})
let fade
async function copy(value,message){
  try{await navigator.clipboard.writeText(value)}
  catch{window.prompt('Copy this value',value);return}
  notice.textContent=message
  clearTimeout(fade)
  fade=setTimeout(()=>notice.textContent='',2300)
}
document.querySelector('#copy-mail').onclick=()=>copy(document.querySelector('.address').textContent,'Email copied')
document.querySelectorAll('.copy-project').forEach(button=>{
  button.onclick=()=>copy(new URL('projects/'+button.dataset.project+'/'+(location.protocol==='file:'?'index.html':''),location.href).href,'Project link copied')
})
const progress=document.getElementById('progress')
const links=[...document.querySelectorAll('header nav a')]
const sections=links.map(link=>document.querySelector(link.hash))
let pending=false
function updateScroll(){
  pending=false
  const range=root.scrollHeight-innerHeight
  const index=range-scrollY<4 ? sections.length-1 : sections.findLastIndex(section=>section.getBoundingClientRect().top<=innerHeight*.34)
  links.forEach((link,current)=>{
    if(index===current)link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  })
  progress.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/Math.max(1,range)))+')'
  root.classList.toggle('scrolled',scrollY>55)
}
function scheduleScroll(){
  if(!pending){pending=true;requestAnimationFrame(updateScroll)}
}
addEventListener('scroll',scheduleScroll,{passive:true})
new ResizeObserver(scheduleScroll).observe(document.body)
updateScroll()
for(const button of document.querySelectorAll('.hero .pill,.reach .email')){
  button.addEventListener('pointermove',event=>{
    if(paused || !pointer.matches)return
    const box=button.getBoundingClientRect()
    button.style.translate=(event.clientX-box.left-box.width/2)*.09+'px '+(event.clientY-box.top-box.height/2)*.14+'px'
  })
  button.onpointerleave=()=>button.style.translate=''
}
const glint=sculpture.querySelector('.glint')
sculpture.addEventListener('pointermove',event=>{
  if(paused || !pointer.matches)return
  const box=sculpture.getBoundingClientRect()
  glint.style.setProperty('--gx', (event.clientX-box.left)/box.width*166.67+'%')
  glint.style.setProperty('--gy', (event.clientY-box.top)/box.height*166.67+'%')
})
if(!paused && !location.hash && art.animate){
  for(const [position,clip] of [[-1,'inset(0 66.6% 0 0)'],[0,'inset(0 33.3% 0 33.3%)'],[1,'inset(0 0 0 66.6%)']]){
    const slice=art.cloneNode()
    slice.alt=''
    slice.style.cssText='position:absolute;inset:0;height:100%;animation:none;clip-path:'+clip
    sculpture.append(slice)
    const transition=slice.animate([{translate:position*48+'px '+(position?28:-32)+'px',opacity:0},{translate:'0 0',opacity:1,offset:.76},{opacity:0}],{duration:1100,easing:'cubic-bezier(.2,.7,.22,1)'})
    transition.onfinish=()=>slice.remove()
    motionButton.addEventListener('click',()=>slice.remove(),{once:true})
  }
}
})()
