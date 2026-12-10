// ---- Four explicit functions ----
function add(x,y){return x+y;}
function subtract(x,y){return x-y;}
function multiply(x,y){return x*y;}
function divide(x,y){return x/y;}

const inputA=document.getElementById('a');
const inputB=document.getElementById('b');
const resultBox=document.getElementById('result');
const exprBox=document.getElementById('expr');
const tagBox=document.getElementById('tag');
const historyList=document.getElementById('historyList');
const historyEmpty=document.getElementById('historyEmpty');

let lastOp='+';        // used by the Enter key
let lastAnswer=null;   // used by "Use Ans" and "Copy"
let history=[];

const symbols={'+':'+','-':'\u2212','*':'\u00D7','/':'\u00F7'};

// Round to 10 decimals so 0.1 + 0.2 shows 0.3, not 0.30000000000000004
function tidy(n){return String(Math.round(n*1e10)/1e10);}

// Little animation: remove the class, force a reflow, add it again
function animate(cls){
  resultBox.classList.remove('ok','error');
  void resultBox.offsetWidth;
  resultBox.classList.add(cls);
}

function showError(text){
  exprBox.textContent='Oops';
  resultBox.textContent=text;
  tagBox.textContent='';
  animate('error');
}

// A small fun label about the answer
function describe(n){
  if(n===0)return 'Zero';
  const parts=[n<0?'Negative':'Positive'];
  parts.push(Number.isInteger(n)?(n%2===0?'even number':'odd number'):'decimal number');
  return parts.join(' ');
}

// ---- Main calculation ----
function calculate(op){
  lastOp=op;
  const a=inputA.value.trim(),b=inputB.value.trim();

  // 1. Blank check (before Number(), because Number('') is 0)
  if(a===''||b===''){showError('Please enter both numbers.');return;}

  // 2. Both must be real numbers
  const x=Number(a),y=Number(b);
  if(!Number.isFinite(x)||!Number.isFinite(y)){showError('Please enter valid numbers only.');return;}

  // 3. Choose the operation (no eval)
  let answer;
  switch(op){
    case '+':answer=add(x,y);break;
    case '-':answer=subtract(x,y);break;
    case '*':answer=multiply(x,y);break;
    case '/':
      if(y===0){showError('Cannot divide by zero.');return;}
      answer=divide(x,y);
      break;
    default:showError('Unknown operation.');return;
  }

  const line=tidy(x)+' '+symbols[op]+' '+tidy(y);
  lastAnswer=Math.round(answer*1e10)/1e10;
  exprBox.textContent=line+' =';
  resultBox.textContent=tidy(answer);
  tagBox.textContent=describe(lastAnswer);
  animate('ok');
  addHistory(line+' = '+tidy(answer));
}

// ---- History (saved in the browser) ----
try{
  const saved=JSON.parse(localStorage.getItem('calc-history')||'[]');
  if(Array.isArray(saved))history=saved.filter(x=>typeof x==='string').slice(0,5);
}catch{}

function addHistory(text){
  history.unshift(text);
  history=history.slice(0,5);   // keep the last 5
  saveHistory();
  renderHistory();
}
function saveHistory(){
  try{localStorage.setItem('calc-history',JSON.stringify(history));}catch{}
}
function renderHistory(){
  historyList.replaceChildren();
  history.forEach(item=>{
    const li=document.createElement('li');
    li.textContent=item;
    historyList.append(li);
  });
  historyEmpty.hidden=history.length>0;
  document.getElementById('clearHistory').hidden=history.length===0;
}

// ---- Buttons ----
document.getElementById('operations').onclick=e=>{
  const btn=e.target.closest('button');
  if(!btn||!btn.dataset.op)return;
  calculate(btn.dataset.op);
};

document.getElementById('swap').onclick=()=>{
  const t=inputA.value;
  inputA.value=inputB.value;
  inputB.value=t;
};

document.getElementById('ans').onclick=()=>{
  if(lastAnswer===null){showError('No answer yet. Do a calculation first.');return;}
  inputA.value=lastAnswer;
  inputB.focus();
};

document.getElementById('copy').onclick=async ()=>{
  if(lastAnswer===null){showError('Nothing to copy yet.');return;}
  const btn=document.getElementById('copy');
  try{
    await navigator.clipboard.writeText(String(lastAnswer));
    btn.textContent='Copied!';
  }catch{
    btn.textContent='Copy failed';
  }
  setTimeout(()=>{btn.textContent='Copy';},1200);
};

function clearAll(){
  inputA.value='';inputB.value='';
  exprBox.textContent='Ready';
  resultBox.textContent='0';
  resultBox.classList.remove('ok','error');
  tagBox.textContent='';
  lastAnswer=null;
  inputA.focus();
}
document.getElementById('clear').onclick=clearAll;

document.getElementById('clearHistory').onclick=()=>{
  history=[];saveHistory();renderHistory();
};

// ---- Keyboard: Enter repeats the last operation, Esc clears ----
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'){e.preventDefault();calculate(lastOp);}
  else if(e.key==='Escape'){clearAll();}
});

// ---- Light / dark theme (remembered) ----
const root=document.documentElement;
try{
  const t=localStorage.getItem('calc-theme');
  if(t==='dark'||t==='light')root.dataset.theme=t;
}catch{}
document.getElementById('theme').onclick=()=>{
  const isDark=root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme=isDark?'light':'dark';
  try{localStorage.setItem('calc-theme',root.dataset.theme);}catch{}
};

renderHistory();