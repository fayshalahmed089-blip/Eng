const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let stats=JSON.parse(localStorage.getItem('fluentStats')||'{"minutes":0,"words":0,"done":0,"streak":1}');
let saved=JSON.parse(localStorage.getItem('fluentSaved')||'[]');
function save(){localStorage.setItem('fluentStats',JSON.stringify(stats));localStorage.setItem('fluentSaved',JSON.stringify(saved));renderStats()}
function renderStats(){$('#minutesStat').innerHTML=stats.minutes+' <i>min</i>';$('#wordsStat').textContent=stats.words;$('#doneStat').textContent=stats.done;$('#streak').textContent=stats.streak;let p=Math.min(100,Math.round(stats.minutes/15*100));$('#goalBar').style.width=p+'%';$('#goalText').textContent=Math.min(stats.minutes,15)+' of 15 minutes completed';$('#goalPercent').textContent=p+'%'}
function complete(min=5){stats.minutes+=min;stats.done++;save()}
function go(page){$$('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+page));$$('.nav-item').forEach(n=>n.classList.toggle('active',n.dataset.page===page));$('#crumb').textContent=page[0].toUpperCase()+page.slice(1);$('#sidebar').classList.remove('open');window.scrollTo(0,0)}
$$('.nav-item').forEach(b=>b.addEventListener('click',()=>go(b.dataset.page)));$$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));$('#menuBtn').onclick=()=>$('#sidebar').classList.toggle('open');
renderStats();
function check(names,answers,target,success){let score=0;names.forEach((n,i)=>{let v=$(`input[name="${n}"]:checked`);if(v&&v.value===answers[i])score++});let el=$(target);el.className='feedback '+(score===names.length?'good':'bad');el.textContent=`You got ${score} out of ${names.length} correct. `+(score===names.length?success:'Review the passage and try again.');if(score===names.length)complete(3)}
$('#checkReading').onclick=()=>check(['q1','q2'],['b','a'],'#readingFeedback','Excellent reading!');$('#readingDone').onclick=()=>{complete(5);$('#readingFeedback').className='feedback good';$('#readingFeedback').textContent='Reading completed. Great work!';};
const writing=$('#writingInput');writing.addEventListener('input',()=>{$('#wordCount').textContent=(writing.value.trim().match(/\\S+/g)||[]).length+' words'});
$('#getFeedback').onclick=async()=>{let text=writing.value.trim(),out=$('#writingFeedback');if(text.length<8){out.className='feedback bad';out.textContent='Write at least a few words before asking for feedback.';return}out.className='feedback';out.textContent='Checking your writing…';try{let r=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,task:'daily routine'})});let d=await r.json();if(!r.ok)throw new Error(d.error||'Feedback service unavailable');out.textContent=d.feedback;complete(5)}catch(e){out.className='feedback';out.textContent='Basic writing tips: 1) Start each sentence with a capital letter. 2) Use a full stop (.) at the end. 3) Check subject + verb: “I go”, “She goes”. 4) Try to add one detail about when, where, or why. For personalised AI feedback, add your API key to the Vercel environment variables. ( '+e.message+' )'}};
function speak(text){if(!('speechSynthesis'in window)){alert('Text-to-speech is not supported in this browser.');return}speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.85;speechSynthesis.speak(u)}
$('#hearSample').onclick=()=>speak('Hello! My name is... I am from Bangladesh. I am learning English. I like reading books and listening to music.');
let recognition=null,recording=false;const Rec=window.SpeechRecognition||window.webkitSpeechRecognition;
$('#recordBtn').onclick=()=>{if(!Rec){$('#speechFeedback').textContent='Speech recognition is not available in this browser. Try a supported desktop browser or use the Hear example button.';return}if(recording){recognition.stop();return}recognition=new Rec();recognition.lang='en-US';recognition.interimResults=true;recognition.onresult=e=>{$('#transcript').textContent=[...e.results].map(x=>x[0].transcript).join(' ')};recognition.onend=()=>{recording=false;$('#recordBtn').textContent='● Start speaking';let t=$('#transcript').textContent;if(t&&t.length>15){$('#speechFeedback').className='feedback good';$('#speechFeedback').textContent='Nice effort! Try speaking slowly and clearly. Compare your words with the sample sentence.';complete(5)}};recognition.onerror=()=>{$('#speechFeedback').textContent='Microphone or speech recognition issue. Check browser permission and try again.';recording=false;$('#recordBtn').textContent='● Start speaking'};recognition.start();recording=true;$('#recordBtn').textContent='■ Stop speaking';$('#transcript').textContent='Listening…'};
const listeningText='Alex wakes up at seven o’clock every morning. He makes his bed and washes his face. Then he eats bread and drinks a glass of milk. After breakfast, he walks to the bus stop.';
$('#playAudio').onclick=()=>speak(listeningText);$('#showTranscript').onclick=()=>$('#audioTranscript').classList.toggle('hidden');$('#checkListening').onclick=()=>check(['l1','l2'],['b','c'],'#listeningFeedback','Great listening!');
$('#checkGrammar').onclick=()=>check(['g1'],['b'],'#grammarFeedback','Correct! “She” takes “goes”.');
const vocab=[['happy','feeling good or pleased','adjective'],['beautiful','very nice to look at','adjective'],['improve','to become better','verb'],['usually','most of the time','adverb'],['careful','giving attention to avoid mistakes','adjective'],['journey','the act of travelling','noun'],['choose','to decide between options','verb'],['simple','easy to understand','adjective'],['practice','to do something again to get better','verb']];
function renderVocab(){$('#vocabGrid').innerHTML=vocab.map(([w,m,t])=>`<article class="vocab-card"><small>${t.toUpperCase()}</small><h3>${w}</h3><p>${m}</p><button data-word="${w}">${saved.includes(w)?'✓ Saved':'＋ Save word'}</button></article>`).join('');$$('[data-word]').forEach(b=>b.onclick=()=>{let w=b.dataset.word;if(saved.includes(w))saved=saved.filter(x=>x!==w);else{saved.push(w);stats.words=saved.length}stats.words=saved.length;save();renderVocab();$('#savedWords').textContent=saved.length+' words saved'})}
renderVocab();$('#savedWords').textContent=saved.length+' words saved';$('#reviewWords').onclick=()=>alert(saved.length?'Your saved words: '+saved.join(', '):'Save a few words first, then review them here.');


// Real Talk: turn-based voice conversation with AI tutor
const chatWindow = document.querySelector('#chatWindow');
const chatInput = document.querySelector('#chatInput');
let chatHistory = [];
let chatBusy = false;
function addChatMessage(role, text, correction = '') {
  const row = document.createElement('div');
  row.className = 'chat-message ' + (role === 'user' ? 'user' : 'ai');
  const avatar = document.createElement('span');
  avatar.className = 'chat-avatar';
  avatar.textContent = role === 'user' ? 'A' : '✦';
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  const name = document.createElement('b');
  name.textContent = role === 'user' ? 'You' : 'Fluent AI';
  const p = document.createElement('p');
  p.textContent = text;
  bubble.append(name, p);
  if (correction) {
    const c = document.createElement('div');
    c.className = 'correction-box';
    c.textContent = correction;
    bubble.append(c);
  }
  row.append(avatar, bubble);
  chatWindow.append(row);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}
function setTalkStatus(message) { const el = document.querySelector('#talkStatus'); if (el) el.textContent = message; }
function sayReply(text) {
  if (!document.querySelector('#voiceReplies')?.checked || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 0.9;
  speechSynthesis.speak(utterance);
}
async function sendTalkMessage() {
  const message = chatInput.value.trim();
  if (!message || chatBusy) return;
  chatBusy = true;
  chatInput.value = '';
  addChatMessage('user', message);
  chatHistory.push({ role: 'user', content: message });
  setTalkStatus('Fluent AI is thinking…');
  const sendBtn = document.querySelector('#sendChat');
  sendBtn.disabled = true;
  try {
    const topic = document.querySelector('#talkTopic')?.value || 'daily life';
    const response = await fetch('/api/conversation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, topic, history: chatHistory.slice(-12) })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Conversation service is not ready.');
    const reply = data.reply || 'That is interesting! Can you tell me more?';
    const correction = data.correction || '';
    addChatMessage('ai', reply, correction);
    chatHistory.push({ role: 'assistant', content: reply + (correction ? '\n' + correction : '') });
    sayReply(reply + (correction ? '. ' + correction : ''));
    setTalkStatus(correction ? 'A small correction is shown below the reply. Keep going — you are learning!' : 'Nice work! Keep the conversation going.');
    complete(1);
  } catch (error) {
    addChatMessage('ai', 'I could not connect to the AI conversation service just now. Please check that the site is deployed with your API key, then try again.');
    setTalkStatus(error.message + ' Add your API key in Vercel Environment Variables to enable AI Real Talk.');
  } finally {
    chatBusy = false;
    sendBtn.disabled = false;
    chatInput.focus();
  }
}
document.querySelector('#sendChat')?.addEventListener('click', sendTalkMessage);
chatInput?.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendTalkMessage(); } });
document.querySelector('#newChat')?.addEventListener('click', () => {
  chatHistory = [];
  chatWindow.innerHTML = '';
  addChatMessage('ai', 'Welcome back! Let’s practice English. What did you do today?');
  setTalkStatus('New conversation started. You can type or use the microphone.');
  speechSynthesis?.cancel?.();
});
const chatMicButton = document.querySelector('#chatMic');
chatMicButton?.addEventListener('click', () => {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) { setTalkStatus('Speech recognition is not supported in this browser. You can type your answer instead.'); return; }
  const rec = new SpeechRec();
  rec.lang = 'en-US';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  chatMicButton.textContent = '● Listening…';
  setTalkStatus('Listening… Speak clearly in English.');
  rec.onresult = event => {
    const spoken = event.results[0][0].transcript;
    chatInput.value = (chatInput.value ? chatInput.value + ' ' : '') + spoken;
    setTalkStatus('I heard: “' + spoken + '” — press Send when you are ready.');
  };
  rec.onerror = () => setTalkStatus('Microphone issue. Check browser permission, or type your answer instead.');
  rec.onend = () => { chatMicButton.textContent = '🎙 Speak'; };
  rec.start();
});
