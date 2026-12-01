'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function selectTab(container, button) {
  $$('[role="tab"]', container).forEach(tab => {
    const selected = tab === button;
    tab.classList.toggle('active', selected);
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
}
function wireTabs(id, callback) {
  const container = $(id);
  container.addEventListener('click', event => {
    const button = event.target.closest('[role="tab"]');
    if (!button || !container.contains(button)) return;
    selectTab(container, button);
    callback(button);
  });
  container.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const tabs = $$('[role="tab"]', container);
    const current = tabs.indexOf(document.activeElement);
    if (current < 0) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 :
      (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    tabs[next].focus(); tabs[next].click();
  });
  selectTab(container, $('[aria-selected="true"]', container));
}
function colorPeople(text) {
  return text.replace(/Person ([12])/g, (_, n) => `<b class="p${n}-text">Person ${n}</b>`);
}
function loadVideo(video, stem, play = false) {
  const shouldPlay = play || !video.paused;
  video.pause();
  const revision = stem.startsWith('retrieve-') ? '?v=axis-fixed-1' : '';
  video.poster = `assets/${stem}.webp${revision}`;
  video.src = `assets/${stem}.mp4${revision}`;
  video.load();
  if (shouldPlay && !reducedMotion) video.play().catch(() => {});
}

// This is an explanatory teaser, using the paper's own participant renders.
let heroSwapped = false;
$('#hero-swap').addEventListener('click', () => {
  heroSwapped = !heroSwapped;
  $('#hero-swap').setAttribute('aria-pressed', String(heroSwapped));
  $('#hero-swap span').textContent = heroSwapped ? 'Restore original input' : 'Swap participants';
  $('#hero-people').src = `assets/hero-${heroSwapped ? 'swapped' : 'original'}.webp`;
  $('#hero-people').alt = heroSwapped ? 'Blue participant helps the orange participant stand up after input identities are exchanged.' : 'Orange participant helps the seated blue participant stand up.';
  $('#hero-p1-role').textContent = heroSwapped ? 'helper' : 'recipient';
  $('#hero-p2-role').textContent = heroSwapped ? 'recipient' : 'helper';
  $('#hero-caption').innerHTML = colorPeople(heroSwapped ? 'Person 1 helps Person 2 stand up.' : 'Person 2 helps Person 1 stand up.');
});

const examples = {
  bend: {
    caption: 'One participant bows. The other receives the greeting.',
    baseline: [
      { p1: 'Person 1 bows to Person 2.', p2: 'Person 2 bows to Person 1.', relation: 'Person 2 bows to Person 1.' },
      { p1: 'Person 1 bows to Person 2.', p2: 'Person 2 bows to Person 1.', relation: 'Person 2 bows to Person 1.' }
    ],
    ours: [
      { p1: 'Person 1 bends over to bow.', p2: 'Person 2 is bowed to by Person 1.', relation: 'Person 1 bows to Person 2, and Person 2 nods in acknowledgment.' },
      { p1: 'Person 1 is bowed to by Person 2.', p2: 'Person 2 bends over to bow.', relation: 'Person 2 bows to Person 1, and Person 1 nods in acknowledgment.' }
    ]
  },
  massage: {
    caption: 'One participant sits. The other massages their shoulders.',
    baseline: [
      { p1: 'Person 1 sits on a chair.', p2: 'Person 2 sits on a chair.', relation: 'Person 2 sits on Person 1’s lap…' },
      { p1: 'Person 1 sits on a chair.', p2: 'Person 2 sits on a chair.', relation: 'Person 2 sits on Person 1’s lap…' }
    ],
    ours: [
      { p1: 'Person 1 sits on a chair.', p2: 'Person 2 stands behind Person 1 and massages…', relation: 'Person 2 walks behind Person 1 and massages Person 1’s shoulders…' },
      { p1: 'Person 1 stands behind Person 2…', p2: 'Person 2 sits on a chair.', relation: 'Person 1 stands behind Person 2 and massages Person 2’s shoulders…' }
    ]
  },
  push: {
    caption: 'One participant pushes the other from behind.',
    baseline: [
      { p1: 'Person 1 walks up to Person 2, raises the right hand, and whispers into Person 2’s left ear.', p2: 'Person 2 walks up to Person 1, raises the right hand, and whispers into Person 1’s left ear.', relation: 'Person 2 walks towards Person 1, who is sitting on a chair. Person 1 stands up and extends the right hand to shake hands with Person 2.' },
      { p1: 'Person 1 walks towards Person 2, raises the right hand to touch Person 2’s head.', p2: 'Person 2 walks towards Person 1, raises the right hand to touch Person 1’s head.', relation: 'Person 2 pushes Person 1’s shoulders with both hands, causing Person 1 to move backward.' }
    ],
    ours: [
      { p1: 'Person 1 pushes Person 2 from behind with both hands.', p2: 'Person 2 is pushed forward by Person 1’s push.', relation: 'Person 1 pushes Person 2’s back with both hands, causing Person 2 to take a few steps forward.' },
      { p1: 'Person 1 is pushed forward and takes a few steps.', p2: 'Person 2 pushes Person 1 from behind with both hands.', relation: 'Person 2 pushes Person 1’s back with both hands, causing Person 1 to take a few steps forward.' }
    ]
  }
};
let activeCase = 'bend', activeView = 'p2', demoSwapped = false;
const queries = { p1: 'Describe Person 1’s behaviour.', p2: 'Describe Person 2’s behaviour.', relation: 'Describe how the two people’s actions are related.' };
function renderExample(changeMedia = false) {
  const item = examples[activeCase], direction = Number(demoSwapped);
  $('#demo-state').textContent = demoSwapped ? 'Participants swapped' : 'Original input';
  $('#demo-query').textContent = queries[activeView];
  $('#baseline-answer').innerHTML = colorPeople(item.baseline[direction][activeView]);
  $('#ours-answer').innerHTML = colorPeople(item.ours[direction][activeView]);
  $('#example-caption').textContent = item.caption;
  $('#baseline-status').textContent = activeCase === 'push' ? (demoSwapped && activeView === 'relation' ? 'Correct direction here' : 'Misattributed action') : 'Repeats after swapping';
  $('#ours-status').textContent = 'Follows the participant';
  $('#demo-swap').setAttribute('aria-pressed', String(demoSwapped));
  $('#demo-swap').lastChild.textContent = demoSwapped ? ' Restore original streams' : ' Swap input streams';
  if (changeMedia) loadVideo($('#example-video'), `${activeCase}-${demoSwapped ? 'swapped' : 'original'}`, true);
  $('#example-video').setAttribute('aria-label', `${activeCase} motion, ${demoSwapped ? 'swapped' : 'original'} input`);
}
wireTabs('#case-tabs', tab => { activeCase = tab.dataset.case; renderExample(true); });
wireTabs('#view-tabs', tab => { activeView = tab.dataset.view; renderExample(); });
selectTab($('#view-tabs'), $('[data-view="p2"]'));
$('#demo-swap').addEventListener('click', () => { demoSwapped = !demoSwapped; renderExample(true); });
renderExample();

wireTabs('#method-views', tab => {
  const view = tab.dataset.methodView;
  $('#method-role1').textContent = view === 'p1' ? 'target' : view === 'p2' ? 'partner' : 'slot 1';
  $('#method-role2').textContent = view === 'p2' ? 'target' : view === 'p1' ? 'partner' : 'slot 2';
  $('#method-query').innerHTML = `q<sub>${{overall:'Ovr',p1:'P1',p2:'P2',relation:'Rel'}[view]}</sub>`;
  $('#method-description').textContent = {
    p1: 'Read Person 1’s evidence as the target, with Person 2 as the partner.',
    p2: 'Read Person 2’s evidence as the target, with Person 1 as the partner.',
    overall: 'Read the shared event, without target/partner annotations on either person stream.',
    relation: 'Read the contact, coordination, and actor–recipient relation, without target/partner annotations.'
  }[view];
});

// Main-paper tables; arrays are ordered Overall / P1 / P2 / Relation.
const methodNames = ['Instruction Cond.', 'Task-Query Cond.', 'LLaMMo', 'InterRole'];
const generation = {
  qwen: {
    cider: [[.158,.281,.285,.269],[.157,.285,.284,.259],[.177,.328,.329,.316],[.252,.504,.531,.534]],
    bert: [[.499,.544,.549,.521],[.500,.536,.541,.520],[.513,.547,.552,.538],[.548,.597,.605,.595]],
    bleu: [[.241,.217,.214,.196],[.238,.216,.213,.192],[.250,.226,.226,.212],[.299,.296,.312,.301]]
  },
  gemma: {
    cider: [[.126,.177,.188,.152],[.122,.168,.160,.146],[.144,.186,.193,.188],[.197,.241,.253,.295]],
    bert: [[.505,.513,.508,.466],[.501,.506,.504,.460],[.506,.514,.510,.483],[.528,.537,.537,.520]],
    bleu: [[.228,.159,.157,.148],[.225,.157,.155,.140],[.235,.164,.160,.163],[.263,.191,.192,.210]]
  }
};
// Grounding arrays: Swap-Tgt / G_swap / Action BAcc / Role BAcc.
const grounding = {
  qwen: [[.539,.027,.361,.542],[.531,.025,.360,.542],[.544,.029,.423,.561],[.594,.214,.596,.723]],
  gemma: [[.504,.020,.311,.590],[.499,.005,.277,.590],[.508,.022,.374,.532],[.531,.052,.529,.711]]
};
const retrieval = {
  r1: [[24.8,27.3,28.3],[22.1,23.7,23.2],[27.1,27.9,30.5],[39.7,36.0,48.4]],
  afc: [[56.8,60.9,59.7],[56.8,56.6,55.9],[59.7,58.3,60.2],[68.1,63.7,75.9]]
};
const metricOptions = {
  generation: [['cider','CIDEr'],['bert','BERTScore F1'],['bleu','BLEU-4']],
  grounding: [['gain','Swap gain'],['target','Swap-Tgt'],['action','Action BAcc'],['role','Role BAcc']],
  retrieval: [['r1','Swap-hard R@1'],['afc','2AFC']]
};
let resultMode = 'generation';
function updateMetricOptions() {
  $('#metric-select').replaceChildren(...metricOptions[resultMode].map(([value,label]) => new Option(label,value)));
}
function renderResults() {
  let backbone = $('#backbone-select').value;
  const metric = $('#metric-select').value;
  $('#backbone-select').disabled = resultMode === 'retrieval';
  if (resultMode === 'retrieval') { backbone = 'qwen'; $('#backbone-select').value = 'qwen'; }
  let data, categories, labels, chartData, unit, note, number, title, copy;
  if (resultMode === 'generation') {
    data = generation[backbone][metric];
    categories = ['Overall','Person 1','Person 2','Relation']; labels = categories;
    chartData = [data[2],data[3]];
    unit = metricOptions.generation.find(x => x[0] === metric)[1];
    note = 'All four semantic views improve on both backbones. Values are the paper’s main, unaugmented models.';
    const delta = data[3][3] - data[2][3];
    number = metric === 'cider' ? `+${Math.round(delta / data[2][3] * 100)}%` : `+${delta.toFixed(3)}`;
    title = 'Richer relations.';
    copy = `Relation ${unit} improves from ${data[2][3].toFixed(3)} to ${data[3][3].toFixed(3)}, with gains on all four semantic views.`;
  } else if (resultMode === 'grounding') {
    data = grounding[backbone]; categories = ['Swap-Tgt','G_swap','Action BAcc','Role BAcc'];
    const index = {target:0,gain:1,action:2,role:3}[metric];
    labels = [categories[index]]; chartData = [[data[2][index]],[data[3][index]]];
    unit = 'BAcc'; if (index < 2) unit = 'BERTScore F1';
    note = 'G_swap = S_correct − S_wrong. Read selectivity together with Swap-Tgt reference quality; probes use frozen representations.';
    number = metric === 'gain' ? `${(data[3][index] / data[2][index]).toFixed(1)}×` : `+${(data[3][index]-data[2][index]).toFixed(3)}`;
    title = metric === 'gain' ? 'More selective.' : metric === 'target' ? 'Grounded in references.' : 'Roles remain readable.';
    copy = metric === 'gain' ? `Swap gain rises from ${data[2][index].toFixed(3)} to ${data[3][index].toFixed(3)}. Similarity under a wrong correspondence no longer tells the same story.` : `${categories[index]} rises from ${data[2][index].toFixed(3)} to ${data[3][index].toFixed(3)} on the same backbone.`;
  } else {
    data = retrieval[metric]; categories = ['Person 1','Person 2','Relation']; labels = categories;
    chartData = [data[2],data[3]]; unit = '%';
    note = metric === 'r1' ? 'Swap-hard R@1: 16 interactions and their swapped copies form 32 candidates. Chance is 3.1%. Asymmetric interactions only.' : '2AFC: select the original over its own swapped copy. Chance is 50%. Frozen encoders with learned linear retrieval projections.';
    number = `+${(data[3][2]-data[2][2]).toFixed(1)}pp`;
    title = 'Find the performer.';
    copy = `Relation ${metric === 'r1' ? 'swap-hard R@1' : '2AFC accuracy'} increases from ${data[2][2].toFixed(1)}% to ${data[3][2].toFixed(1)}%. The distractor can perform the same action with the roles reversed.`;
  }
  const all = chartData.flat();
  const scale = Math.max(...all) * 1.14;
  const format = value => resultMode === 'retrieval' ? `${value.toFixed(1)}%` : value.toFixed(3);
  $('#results-chart').innerHTML = labels.map((label,i) => `<div class="bar-group"><span class="bar-label">${label}</span><div class="bar-pair">${chartData.map((values,j) => `<div class="bar-line ${j ? 'ours' : ''}" style="--bar:${(values[i]/scale*100).toFixed(2)}%" aria-label="${j ? 'InterRole' : 'LLaMMo'}, ${label}: ${format(values[i])}"><span class="bar-fill"></span><span class="bar-value">${format(values[i])}</span></div>`).join('')}</div></div>`).join('');
  $('#chart-title').textContent = {generation:'Generation quality',grounding:'Participant selectivity',retrieval:'Role-aware retrieval'}[resultMode];
  $('#chart-unit').textContent = `${unit} · higher is better`;
  $('#chart-note').textContent = note;
  $('#insight-number').textContent = number; $('#insight-title').textContent = title; $('#insight-copy').textContent = copy;
  $('#table-caption').textContent = `${$('#backbone-select').selectedOptions[0].textContent} · ${resultMode === 'generation' ? `Four-view generation · ${unit}` : resultMode === 'grounding' ? 'Swap diagnostics and frozen linear probes' : `${$('#metric-select').selectedOptions[0].textContent} (%)`}`;
  $('#result-table thead').innerHTML = `<tr><th scope="col">Method</th>${categories.map(x => `<th scope="col">${x}</th>`).join('')}</tr>`;
  $('#result-table tbody').innerHTML = data.map((values,i) => `<tr class="${i === 3 ? 'ours-row' : ''}"><th scope="row">${methodNames[i]}</th>${values.map(v => `<td>${format(v)}</td>`).join('')}</tr>`).join('');
}
wireTabs('#result-tabs', tab => { resultMode = tab.dataset.result; updateMetricOptions(); renderResults(); });
$('#backbone-select').addEventListener('change', renderResults);
$('#metric-select').addEventListener('change', renderResults);
updateMetricOptions(); renderResults();

let retrievalCase = 'push';
const retrievalEvidence = {
  "push": {
    "query": "Person 1 pushes Person 2's left arm, causing Person 2 to take a few steps to the right.",
    "source": "Main paper",
    "ours": {
      "sample": "G043T001A007R018__original",
      "annotation": "Person 1 pushes Person 2's hand from the side, causing Person 2 to be pushed to the side."
    },
    "baseline": {
      "sample": "G046T001A007R014__original",
      "annotation": "Person 2 pushes Person 1 towards Person 1's back, and Person 1 walks forward."
    }
  },
  "pull": {
    "query": "Person 2 steps forward and holds Person 1's right elbow joint with both hands, pulling Person 1 towards themselves.",
    "source": "Supplementary material",
    "ours": {
      "sample": "G048T001A008R019__swapped",
      "annotation": "Person 2 walks up to Person 1, holds their hand, and pulls them forward."
    },
    "baseline": {
      "sample": "G059T000A008R029__swapped",
      "annotation": "Person 1 pulls Person 2, and Person 2 raises his hands and moves forward."
    }
  }
};
function renderRetrieval() {
  $('#retrieval-query').innerHTML = colorPeople(retrievalEvidence[retrievalCase].query);
  for (const who of ['ours','baseline']) {
    loadVideo($(`#retrieval-${who}`), `retrieve-${retrievalCase}-${who}`);
    loadVideo($(`#robot-${who}`), `robot-${retrievalCase}-${who}`);
    $(`#robot-${who}`).poster = `assets/robot-${retrievalCase}-${who}-paper.webp`;
    $(`#retrieval-${who}`).setAttribute('aria-label', `${who === 'ours' ? 'InterRole' : 'LLaMMo'} ${retrievalCase} retrieved motion`);
    $(`#robot-${who}`).setAttribute('aria-label', `${who === 'ours' ? 'InterRole' : 'LLaMMo'} ${retrievalCase} simulated robot execution`);
  }
  const entry = retrievalEvidence[retrievalCase];
  for (const who of ['ours', 'baseline']) {
    $(`#retrieval-${who}-caption`).innerHTML = colorPeople(entry[who].annotation);
  }
  $('#retrieval-source').textContent = `${entry.source} · Relation query · Blue = Person 1; orange = Person 2. InterRole: ${entry.ours.sample}; LLaMMo: ${entry.baseline.sample}.`;

}
wireTabs('#retrieval-cases', tab => { retrievalCase = tab.dataset.retrievalCase; renderRetrieval(); });
renderRetrieval();

// Verbatim outputs: figures/fig_crossdataset_supp.tex, InterHuman 631.
const transferOutputs = {
  baseline: [
    {p1: 'Person 1 stands facing Person 2, raises the right leg to kick, and then raises both legs.', p2: 'Person 2 stands facing Person 1, raises the right leg to kick, and then raises both legs.', relation: 'Person 1 and Person 2 face each other, with Person 1 performing a gesture of approval and Person 2 reciprocating by raising the right hand.'},
    {p1: 'Person 1 turns around and waves.', p2: 'Person 2 turns around and waves.', relation: 'Person 2 waves to Person 1, who turns around and raises his/her right hand.'}
  ],
  ours: [
    {p1: "Person 1 raises the right leg and kicks Person 2's left thigh.", p2: 'Person 2 raises both hands and waves them in front of his/her chest.', relation: "Person 1 kicks Person 2's left leg, and Person 2 raises both hands to block."},
    {p1: 'Person 1 raises both hands and waves.', p2: 'Person 2 raises the right leg to kick Person 1.', relation: "Person 2 kicks Person 1's left leg, causing Person 1 to turn around."}
  ]
};
let transferSwapped = false, transferView = 'p1';
function renderTransfer() {
  for (const who of ['baseline', 'ours']) {
    $(`#transfer-${who}-answer`).innerHTML = colorPeople(transferOutputs[who][Number(transferSwapped)][transferView]);
  }
  $('#transfer-state').textContent = transferSwapped ? 'Participants swapped' : 'Original input';
}
wireTabs('#transfer-views', tab => { transferView = tab.dataset.transferView; renderTransfer(); });
renderTransfer();
$('#transfer-swap').addEventListener('click', () => {
  transferSwapped = !transferSwapped;
  $('#transfer-swap').setAttribute('aria-pressed', String(transferSwapped));
  $('#transfer-swap').textContent = transferSwapped ? 'Restore original' : 'Swap participants';
  renderTransfer();
  loadVideo($('#transfer-video'), `transfer-${transferSwapped ? 'swapped' : 'original'}`, true);
});

const dialog = $('#demo-dialog');
$$('[data-open-demo]').forEach(button => button.addEventListener('click', () => {
  dialog.showModal(); document.body.style.overflow = 'hidden';
  $('#full-demo').play().catch(() => {});
}));
$('#close-demo').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });
dialog.addEventListener('close', () => { $('#full-demo').pause(); document.body.style.overflow = ''; });
$('#copy-citation').addEventListener('click', async () => {
  const value = $('#bibtex').textContent;
  let copied = false;
  try { await navigator.clipboard.writeText(value); copied = true; }
  catch (_) { const field = document.createElement('textarea'); field.value = value; field.style.position = 'fixed'; field.style.opacity = '0'; document.body.append(field); field.select(); copied = document.execCommand('copy'); field.remove(); }
  $('#copy-status').textContent = copied ? 'BibTeX copied to clipboard.' : 'Select the BibTeX text to copy it.';
  if (copied) { $('#copy-citation').lastChild.textContent = ' Copied!'; setTimeout(() => { $('#copy-citation').lastChild.textContent = ' Copy BibTeX'; }, 2200); }
});
$('.menu-toggle').addEventListener('click', () => {
  const open = $('.menu-toggle').getAttribute('aria-expanded') !== 'true';
  $('.menu-toggle').setAttribute('aria-expanded', String(open));
  $('.menu-toggle').setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  $('#nav-links').classList.toggle('open', open);
});
$$('#nav-links a').forEach(link => link.addEventListener('click', () => { $('#nav-links').classList.remove('open'); $('.menu-toggle').setAttribute('aria-expanded','false'); $('.menu-toggle').setAttribute('aria-label','Open navigation'); }));
if ('IntersectionObserver' in window) {
  if (!reducedMotion) {
    document.documentElement.classList.add('motion-ready');
    const reveals = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); reveals.unobserve(entry.target); } }), {threshold:.06});
    $$('.reveal').forEach(element => reveals.observe(element));
  }
  const videoVisibility = new IntersectionObserver(entries => entries.forEach(entry => { if (!entry.isIntersecting) entry.target.pause(); }), {threshold:0});
  $$('main video').forEach(video => videoVisibility.observe(video));
  const navigation = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { $$('#nav-links a').forEach(link => link.classList.toggle('current', link.getAttribute('href') === `#${entry.target.id}`)); } }), {rootMargin:'-15% 0px -60% 0px'});
  $$('main section[id]').forEach(section => navigation.observe(section));
}
if (reducedMotion) { $('#example-video').autoplay = false; $('#example-video').pause(); }
