// Original local classroom puzzle. Passwords exist only in the current simulated tab.
const passwordForge = (() => {
  const TOTAL = 30, atlas = "assets/password-challenge-atlas.jpg";
  const stages = ["Getting started", "Brain power", "Things get weird", "Chaos mode"];
  const stageOf = n => n <= 5 ? 0 : n <= 12 ? 1 : n <= 20 ? 2 : 3;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rand = (a,b) => a + Math.floor(Math.random() * (b-a+1));
  const incl = (s,w) => s.toLowerCase().includes(w.toLowerCase());
  const any = (s,words) => words.some(w => incl(s,w));
  const foods = ["sandwich","pizza","pasta","salad","sushi","noodles","wrap","burger","rice","chicken","chips","apple","banana","orange","pear","taco","burrito","bread","toast","soup","egg","cheese","yoghurt","yogurt","fruit","carrot","crackers","pie","sausage","fish","falafel","dumpling","meat","steak","avocado","mango","potato","tomato","cucumber","muffin","cake","biscuit","curry","ramen","onigiri","bagel","hummus","beans","lentils","tofu","quesadilla","pancake","waffle","popcorn","corn","ham","tuna","hotdog","hot dog","nachos"];
  const syllables = ["banana","computer","elephant","hamburger","bicycle","beautiful","adventure","holiday","galaxy","potato","tomato","cucumber","butterfly","dinosaur","animal","wonderful","fantastic","volcano","kangaroo","octopus","energy","yesterday","tomorrow","remember","umbrella","pineapple","strawberry","kangaroo","celery","broccoli","hospital","exercise","unicorn","together","another","imagine","important","September","December","October","Australia","tornado","gorilla"];
  const palindromes = ["level","radar","civic","kayak","madam","racecar","refer","rotor","stats","noon","deed","peep","wow","mom","mum","dad","pop","eye","tenet","solos","reviver","redder","repaper","minim"];
  const supplies = ["water","bottle","rope","knife","tent","torch","flashlight","matches","lighter","compass","map","radio","food","blanket","sunscreen","hat","first aid","firstaid","fishing","net","book","phone","solar","shelter","bag","tool","mirror","soap","clothes","shoes","boots","tarp","axe","saw","whistle","flint","bucket","shovel","pan","pot","medicine","snorkel","raft","boat","paddle","coconut","seed","canteen","filter","lantern","sleeping bag","backpack","multitool"];
  const vowelless = ["rhythm","rhythms","myth","myths","crypt","crypts","gym","gyms","hymn","hymns","lynx","glyph","glyphs","nymph","nymphs","sky","skys","dry","shy","fly","fry","cry","why","try","sly","spry","wry","sync","sylph","tryst","cyst","pygmy"];
  const riddles = [["🦁 👑","lion king"],["🧊 🍦","ice cream"],["🌙 🚶","moonwalk"],["🌧️ 🎀","rainbow"],["⭐ 🐟","starfish"],["🔥 🐶","hot dog"]];
  const funny = [["Why did the computer visit the doctor? It had a _____.","virus"],["The maths book was sad because it had too many _____.","problems"],["A sleeping dinosaur is called a dino-_____.","snore"],["What do you call cheese that isn't yours? _____ cheese.","nacho"]];
  const robots = [["TAC","A pet that says meow","cat"],["GOD","A pet that barks","dog"],["PAM","It helps you find your way","map"],["NEP","You write with it","pen"],["NUS","It lights up the day","sun"]];
  const logic = [["I have four legs, but I cannot walk. You can eat dinner at me.","table"],["What has hands and a face, but no arms or legs?","clock"],["Two fathers and two sons share three apples. Each gets one. How many people are there?","3"],["What gets wetter the more it dries?","towel"]];
  const flags = ["France","Japan","Germany","Italy","Ukraine"];
  const emojiKey = {S:"⭐",T:"🌴",A:"🍎",R:"🌈",W:"🌊",V:"🎻",E:"🐘",M:"🍄",I:"🍦",N:"🌙"};
  const escape = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const button = (action,label,extra="") => '<button type="button" class="forgeAction '+extra+'" data-action="'+action+'">'+label+'</button>';
  let sessions = new WeakMap();
  const liveStates = new Set();
  function fresh() {
    const a=rand(3,12), b=rand(3,9), multiply=Math.random()<.4;
    const country=pick(flags), robot=pick(robots), blocks=Array.from({length:5},()=>rand(1,4));
    return {value:"",unlocked:1,selected:1,hint:false,done:false,painted:new Set(),aliens:false,corrupt:false,
      maths:{question:a+(multiply?" × ":" + ")+b,answer:String(multiply?a*b:a+b)}, backward:pick(["rocket","puzzle","school","dragon","secret","ocean"]),
      riddle:pick(riddles), funny:pick(funny), blocks, country, emojiWord:pick(["STAR","WAVE","MINT"]), hero:"", heroDraft:"",
      rpsWon:false,rpsMessage:"", robot, logic:pick(logic), catchCode:"zoom"+rand(100,999), caught:false,
      sound:pick(["doorbell","siren","whistle"]), soundPlayed:false, soundMessage:"", vault:"", finalCode:"finish"+rand(100,999), deadline:0, expired:false, verified:false};
  }
  function session(tab) {
    if(!sessions.has(tab)){const s=fresh();sessions.set(tab,s);liveStates.add(s);}
    return sessions.get(tab);
  }
  const caps = s => [...s.value].map((c,i)=>/[A-Z]/.test(c)?i:-1).filter(i=>i>=0);
  const vaultCode = s => "vault"+s.maths.answer+s.country[0].toLowerCase()+s.robot[2][0];
  function setValue(s,value) {
    const before=[...s.value], after=[...value];let start=0,end=0;
    while(start<before.length&&start<after.length&&before[start]===after[start])start++;
    while(end<before.length-start&&end<after.length-start&&before[before.length-1-end]===after[after.length-1-end])end++;
    s.painted=new Set([...s.painted].flatMap(i=>i<start?[i]:i>=before.length-end?[i+after.length-before.length]:[]));
    s.value=value;
  }
  function rules(s) {
    const r=(name,detail,test,hint,extra="")=>({name,detail,test,hint,extra});
    const yes=w=>incl(s.value,w);
    const flag='<div class="forgeFlag flag-'+s.country.toLowerCase()+'" role="img" aria-label="Mystery country flag"><span></span></div>';
    const blocks='<div class="forgeBlocks" aria-label="Count every block in these five stacks">'+s.blocks.map(n=>'<div class="forgeStack">'+Array.from({length:n},()=>'<span></span>').join("")+'</div>').join("")+'</div>';
    const photo=(kind,label)=>'<div class="forgePhoto '+kind+'" role="img" aria-label="'+label+'" style="background-image:url(\''+atlas+'\')"></div>';
    return [
      r("Make a password","Create a password with at least 6 characters.",[...s.value].length>=6,"Start with any invented text. Do not use a real password."),
      r("Capital letter","Include at least one capital letter.",/[A-Z]/.test(s.value),"Try adding an uppercase letter such as A."),
      r("Odd number","Include an odd number.",/[13579]/.test(s.value),"The digits 1, 3, 5, 7 and 9 are odd."),
      r("Punctuation","Include a punctuation symbol.",/[^\w\s\p{L}\p{N}\p{Emoji_Presentation}]/u.test(s.value)||/[_!?.,:;'"()\-]/.test(s.value),"Try !, ?, . or #."),
      r("Lunch time","Include the name of a food you would eat at lunch.",any(s.value,foods),"Try sandwich, sushi, pizza or another common lunch food."),
      r("Quick maths","Solve the maths question and include the answer.",yes(s.maths.answer),"Calculate the result and add its digits.",'<div class="forgePuzzle forgeMath">'+s.maths.question+' = ?</div>'),
      r("Backwards message","Decode the backwards word and include it in your password.",yes(s.backward),"Read the letters from right to left.",'<div class="forgePuzzle forgeCode">'+[...s.backward].reverse().join("")+'</div>'),
      r("Solar system","Include the name of a planet.",any(s.value,["mercury","venus","earth","mars","jupiter","saturn","uranus","neptune"]),"Earth, Mars and Neptune are examples."),
      r("Mystery animal","Identify the animal in this close-up and include its name.",yes("zebra"),"Look at the pattern in its fur.",photo("animal","Close-up of an animal's striped fur and eye")),
      r("Emoji riddle","Decode the emoji riddle and include the answer (spaces optional).",s.value.toLowerCase().replace(/\s/g,"").includes(s.riddle[1].replace(/ /g,"")),"Think of the word or phrase the pictures describe.",'<div class="forgePuzzle forgeEmoji">'+s.riddle[0]+'</div>'),
      r("Palindrome","Include a word that reads the same forwards and backwards.",any(s.value,palindromes),"Try radar, kayak or level."),
      r("Funny sentence","Guess the missing word and include it.",yes(s.funny[1]),"Read the joke out loud and think of a word that fits.",'<div class="forgePuzzle">'+escape(s.funny[0])+'</div>'),
      r("Alien invasion","Your password has been invaded! Remove every 👽 symbol.",s.aliens&&!s.value.includes("👽"),"Find each alien in your password and delete only the aliens.",'<div class="forgePuzzle forgeEmoji">👽 &nbsp; 👽 &nbsp; 👽</div>'),
      r("Superhero identity","Invent a fictional superhero name, register it, then include it in your password.",!!s.hero&&yes(s.hero),"Choose any made-up superhero name with 2–30 characters.",'<div class="forgeHero"><label for="forgeHeroName">Your superhero name</label><div><input id="forgeHeroName" data-hero maxlength="30" autocomplete="off" placeholder="e.g. Captain Comet" value="'+escape(s.heroDraft)+'">'+button("hero","Register")+'</div>'+(s.hero?'<p>Registered: <strong>'+escape(s.hero)+'</strong></p>':"")+'</div>'),
      r("Three syllables","Include a word with exactly three syllables.",any(s.value,syllables),"Try clapping out the syllables in banana, computer or dinosaur."),
      r("Block builder","Count every cube in these original block stacks and include the total.",yes(String(s.blocks.reduce((a,b)=>a+b,0))),"Count each stack from bottom to top, then add the stacks.",blocks),
      r("Flag finder","Identify the country from its flag and include its name.",yes(s.country),"Think about the colours and their arrangement.",flag),
      r("Emoji alphabet","Use the emoji alphabet to decode the message and include the word.",yes(s.emojiWord),"Match each picture to the letter beside it.",'<div class="forgePuzzle forgeEmoji">'+[...s.emojiWord].map(c=>emojiKey[c]).join(" ")+'</div><div class="forgeAlphabet">'+Object.entries(emojiKey).map(([k,v])=>'<span>'+v+' = '+k+'</span>').join("")+'</div>'),
      r("Desert island","Include something you would bring to a deserted island.",any(s.value,supplies),"Think about something useful for survival: water, rope, tent, or torch."),
      r("Rock · paper · scissors","Beat the computer, then add the winning code to your password.",s.rpsWon&&yes("rpswin"),"Rock beats scissors; scissors beats paper; paper beats rock. Keep trying!",'<div class="forgeChoices">'+button("rps-rock","✊ Rock")+button("rps-paper","✋ Paper")+button("rps-scissors","✌️ Scissors")+'</div><p class="forgeMiniStatus">'+escape(s.rpsWon?"You won! Add rpswin.":s.rpsMessage||"Choose your move.")+'</p>'),
      r("Robot scramble","Unscramble the three letters and include the word.",yes(s.robot[2]),"Clue: "+s.robot[1]+".",'<div class="forgePuzzle forgeCode">'+s.robot[0]+'</div><p class="forgeMiniStatus">'+s.robot[1]+'</p>'),
      r("Classroom detective","Find the small yellow toy hidden in the classroom. Click the toy, or use the object choices, then include its name.",s.found===true&&yes("duck"),"Look on the shelves near the books.",'<div class="forgeScene">'+photo("classroom","Classroom with desks, bookshelves, bags and several objects")+'<button class="forgeHotspot" data-action="found" aria-label="Inspect yellow toy on the shelf" title="Inspect object"></button></div><div class="forgeChoices">'+button("object-book","Book")+button("object-duck","Rubber duck")+button("object-pencil","Pencil")+'</div><p class="forgeMiniStatus">'+escape(s.found?"Found it! Include duck.":s.objectMessage||"Find the toy in the picture.")+'</p>'),
      r("Blue capitals","Make every capital letter blue in the colour preview below the password.",caps(s).length>0&&caps(s).every(i=>s.painted.has(i)),"Click individual capital letters or use Paint capitals blue. New capital letters must also be painted.",button("paint","Paint capitals blue")),
      r("Logic lab","Solve the short logic puzzle and include the answer.",yes(s.logic[1]),"Think about the wording rather than overcomplicating it.",'<div class="forgePuzzle">'+escape(s.logic[0])+'</div>'),
      r("Catch the emoji","Catch the moving emoji to reveal your secret code, then include it.",s.caught&&yes(s.catchCode),"Click the moving star; you can also Tab to it and press Enter.",s.caught?'<div class="forgePuzzle forgeCode">'+s.catchCode+'</div>':'<div class="forgeCatch"><button type="button" data-action="catch" aria-label="Catch the moving star">🌟</button></div>'),
      r("No vowels","Include a word containing no A, E, I, O or U.",any(s.value,vowelless),"Y is allowed in this puzzle. Try rhythm, myth or gym."),
      r("Mystery sound","Play the sound, identify it, and include its name.",s.soundSolved===true&&yes(s.sound),"Listen for a chime, a rising and falling warning, or a high whistle.",'<div class="forgeChoices">'+button("sound","▶ Play mystery sound")+button("sound-clue","Visual sound clue")+'</div><div class="forgeChoices">'+["doorbell","siren","whistle"].map(w=>button("guess-"+w,w)).join("")+'</div><p class="forgeMiniStatus">'+escape(s.soundSolved?"Sound identified! Include "+s.sound+".":s.soundMessage||"Three possible sounds.")+'</p>'),
      r("Unlock the vault","Build a code using your answers from three previous levels, then include it.",yes(vaultCode(s)),"Use vault + the maths answer + the first letter of the flag country + the first letter of the robot word, all together.",'<div class="forgeVault">vault<span>Maths · L6</span><span>Flag initial · L17</span><span>Robot initial · L21</span></div>'),
      r("Corrupted password","A damaged section appeared in your password. Replace the entire ⟦ERR⟧ marker with restored.",s.corrupt&&!s.value.includes("⟦ERR⟧")&&yes("restored"),"Delete the whole damaged marker and type restored in its place.",'<div class="forgePuzzle forgeCorruption">⟦ERR⟧ &nbsp; → &nbsp; restored</div>'),
      r("Final security system","Start the 60-second challenge, include the final code and verify all thirty rules before time runs out.",s.verified,"Keep earlier rules satisfied. You may retry the timer without starting over.",'<div class="forgeFinal"><strong data-forge-timer>'+ (s.verified?"Verified":s.expired?"Time expired":s.deadline?"Time remaining":"60 seconds")+'</strong>'+(s.deadline&&!s.expired&&!s.verified?'<div class="forgePuzzle forgeCode">'+s.finalCode+'</div>'+button("verify","Verify password") : !s.verified?button("start",s.expired?"Try again":"Start 60-second challenge"):"")+'<p class="forgeMiniStatus">'+escape(s.finalMessage||"")+'</p></div>')
    ];
  }
  function advance(s) {
    let all=rules(s);
    while(s.unlocked<TOTAL&&all.slice(0,s.unlocked).every(r=>r.test)){
      s.unlocked++; s.selected=s.unlocked;s.hint=false;
      if(s.unlocked===13&&!s.aliens){s.aliens=true;setValue(s,s.value+"👽👽👽");}
      if(s.unlocked===29&&!s.corrupt){s.corrupt=true;setValue(s,s.value+"⟦ERR⟧");}
      all=rules(s);
    }
    s.done=s.unlocked===TOTAL&&all.every(r=>r.test);
    return all;
  }
  function verifyFinal(s, now=Date.now()) {
    if(!s.deadline||s.expired||now>=s.deadline){s.finalMessage="Time expired. Try again.";return false;}
    if(!incl(s.value,s.finalCode)){s.finalMessage="Include the displayed final code.";return false;}
    if(!rules(s).slice(0,29).every(r=>r.test)){s.finalMessage="Repair the earlier broken rules first.";return false;}
    s.verified=true;s.finalMessage="";return true;
  }
  function render(){
    return '<div class="forgePage"><div class="forgeShell"><header class="forgeHeader"><div class="forgeBrand">'+icon("ShieldCheck",20)+' <span>CTRL ACADEMY &nbsp;·&nbsp; PASSWORD FORGE</span></div><button type="button" class="forgeReset" data-forge-reset>'+icon("RotateCcw",15)+' Restart</button></header><div class="forgeIntro"><div class="forgeHeroIcon">'+icon("LockKeyhole",27)+'</div><h1>The Ultimate Year 7 Password Challenge</h1><p>One password. Thirty challenges. Can you keep every rule satisfied?</p></div><section class="forgeEditor"><div class="forgeStageRow"><div><span class="forgeStage" data-forge-stage></span><h2 data-forge-level></h2></div><div class="forgeProgressNumber" data-forge-meter></div></div><div class="forgeProgress" role="progressbar" aria-valuemin="0" aria-valuemax="30" aria-label="Rules satisfied"><div data-forge-progress></div></div><div class="forgeStageDots" data-forge-stages></div><label class="forgeLabel" for="forgeMainPassword">Your challenge password</label><textarea id="forgeMainPassword" class="forgeInput" rows="3" maxlength="600" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Start typing any invented password…"></textarea><div class="forgeInputMeta"><span data-forge-total role="status"></span><span data-forge-length></span></div><div class="forgePaint" data-forge-paint hidden><div><strong>Capital colour preview</strong>'+button("paint","Paint capitals blue")+'</div><div data-forge-colors class="forgeColorText"></div></div><div class="forgeWarning" data-forge-warning role="alert" hidden></div><div class="forgeWin" data-forge-win hidden>'+icon("Trophy",32)+'<div><h2>Challenge complete!</h2><p>All thirty rules satisfied. You defeated the security system!</p></div></div></section><div class="forgeColumns"><section class="forgeActive" data-forge-active></section><section class="forgeTracker"><div class="forgeTrackerHead"><h2>Rule tracker</h2><span data-forge-tracker-count></span></div><p>Select any unlocked rule to revisit it.</p><div class="forgeRules" data-forge-rules></div></section></div><footer>Practice only — never enter a real password. Nothing you type is saved or sent.</footer></div></div>';
  }
  function playSound(type){
    const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return false;
    try {
      const ctx=new Audio(), t=ctx.currentTime;
      ctx.resume().catch(()=>{});
      const tone=(freq,end,offset,duration,type="sine")=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,t+offset);o.frequency.linearRampToValueAtTime(end,t+offset+duration);g.gain.setValueAtTime(0,t+offset);g.gain.linearRampToValueAtTime(.14,t+offset+.03);g.gain.exponentialRampToValueAtTime(.001,t+offset+duration);o.connect(g);g.connect(ctx.destination);o.start(t+offset);o.stop(t+offset+duration+.01);};
      if(type==="doorbell"){tone(660,660,0,.45);tone(440,440,.48,.65);}
      else if(type==="siren"){tone(400,950,0,.65,"triangle");tone(950,400,.66,.65,"triangle");tone(400,950,1.32,.65,"triangle");}
      else{tone(1500,1850,0,.7);tone(1850,1500,.85,.65);}
      setTimeout(()=>ctx.close().catch(()=>{}),2400);return true;
    }catch{return false;}
  }
  function bind(root,tab){
    let s=session(tab), interval=null;const get=k=>root.querySelector("[data-forge-"+k+"]"), input=root.querySelector(".forgeInput");
    let activeSignature="", trackerSignature="", warningSignature=null;
    const focusRule=n=>{s.selected=n;s.hint=false;update();};
    function update(fromInput=false){
      const previous=s.unlocked,all=advance(s), reached=all.slice(0,s.unlocked),passed=reached.filter(r=>r.test).length;
      const broken=reached.map((r,i)=>!r.test&&i+1<s.unlocked?i+1:0).filter(Boolean);
      if(fromInput&&broken.length){s.selected=broken[0];s.hint=false;}
      else if(fromInput&&previous!==s.unlocked)s.selected=s.unlocked;
      else if(fromInput&&reached[s.selected-1]?.test&&s.selected!==s.unlocked){s.selected=s.unlocked;s.hint=false;}
      if(input.value!==s.value)input.value=s.value;
      input.readOnly=s.done;
      const stage=stageOf(s.unlocked);
      get("stage").textContent="Stage "+(stage+1)+" · "+stages[stage];
      get("level").textContent=s.done?"All levels complete":"Level "+s.unlocked+" of "+TOTAL;
      get("meter").textContent=Math.round(100*passed/TOTAL)+"%";
      get("progress").style.width=100*passed/TOTAL+"%";get("progress").parentElement.setAttribute("aria-valuenow",String(passed));
      get("stages").innerHTML=stages.map((name,i)=>'<span class="'+(i<=stage?"reached":"")+'"><i></i>'+escape(name)+'</span>').join("");
      get("length").textContent=[...s.value].length+" characters";
      get("total").textContent=passed+" / "+s.unlocked+" unlocked rules satisfied";
      get("tracker-count").textContent=passed+" passed";
      get("paint").hidden=s.unlocked<23;
      if(s.unlocked>=23){
        get("colors").innerHTML=[...s.value].map((c,i)=>/[A-Z]/.test(c)?'<button type="button" data-action="color-'+i+'" class="'+(s.painted.has(i)?"blue":"unpainted")+'" aria-label="'+(s.painted.has(i)?"Blue ":"Paint ")+escape(c)+'">'+escape(c)+'</button>':'<span>'+escape(c)+'</span>').join("");
      }
      const ws=broken.join(",");
      if(warningSignature!==ws){warningSignature=ws;get("warning").innerHTML=broken.length?'<div>'+icon("TriangleAlert",21)+'<div><strong>Earlier '+(broken.length===1?"rule":"rules")+' broken!</strong><p>Fix '+broken.map(n=>"level "+n).join(", ")+' before you can move on.</p></div></div><div class="forgeWarningActions">'+broken.map(n=>button("rule-"+n,"Fix level "+n)).join("")+'</div>':"";}
      get("warning").hidden=!broken.length;
      get("win").hidden=!s.done;
      const active=all[s.selected-1], status=active.test?"Satisfied":"Needs attention";
      const signature=[s.selected,active.test,s.hint,active.extra,s.done].join("|");
      if(activeSignature!==signature){
        activeSignature=signature;
        get("active").innerHTML='<div class="forgeActiveTop"><span class="forgePill">LEVEL '+s.selected+'</span><span class="forgeState '+(active.test?"met":"pending")+'">'+icon(active.test?"CheckCircle2":"TriangleAlert",16)+' '+status+'</span></div><h2>'+escape(active.name)+'</h2><p class="forgeInstruction">'+escape(active.detail)+'</p>'+active.extra+'<div class="forgeActiveActions">'+button("hint",icon("Lightbulb",16)+(s.hint?" Hide clue":" Show clue"),"secondary")+(s.selected!==s.unlocked?button("rule-"+s.unlocked,"Latest level","secondary"):"")+'</div>'+(s.hint?'<div class="forgeHint">'+escape(active.hint)+'</div>':"");
      }
      const ts=reached.map(r=>r.test?1:0).join("")+":"+s.selected;
      if(trackerSignature!==ts){trackerSignature=ts;get("rules").innerHTML=reached.map((r,i)=>'<button type="button" class="forgeRule '+(r.test?"met":"pending")+(s.selected===i+1?" selected":"")+'" data-action="rule-'+(i+1)+'" data-condition="'+(i+1)+'" data-met="'+r.test+'"><span class="forgeRuleIcon">'+icon(r.test?"CheckCircle2":"TriangleAlert",17)+'</span><span><small>Level '+(i+1)+'</small><strong>'+escape(r.name)+'</strong></span><span class="forgeRuleMark">'+(r.test?"✓":"!")+'</span></button>').reverse().join("");}
      timerTick();
    }
    function timerTick(){
      if(s.deadline&&!s.verified&&!s.expired&&Date.now()>=s.deadline){s.expired=true;s.finalMessage="Time ran out. Retry when ready.";update();return;}
      const timer=get("timer");if(timer&&s.deadline&&!s.expired&&!s.verified){const secs=Math.max(0,Math.ceil((s.deadline-Date.now())/1000));timer.textContent=Math.floor(secs/60)+":"+String(secs%60).padStart(2,"0")+" remaining";}
    }
    function reset(){if(s.value&&!window.confirm("Restart this challenge and clear your invented password?"))return;liveStates.delete(s);s.value="";s=fresh();sessions.set(tab,s);liveStates.add(s);input.value="";activeSignature=trackerSignature=warningSignature="";update();input.focus();}
    input.value=s.value;
    input.oninput=()=>{setValue(s,input.value);update(true);};
    input.onkeydown=e=>{e.stopPropagation();if(e.key==="Enter"&&!e.isComposing)e.preventDefault();};
    for(const event of ["copy","cut","paste","contextmenu","dragstart","drop"]) input.addEventListener(event,e=>{e.preventDefault();e.stopPropagation();});
    root.addEventListener("input",e=>{if(e.target.matches("[data-hero]"))s.heroDraft=e.target.value;});
    root.addEventListener("keydown",e=>{if(e.target.matches("input,textarea,button"))e.stopPropagation();});
    get("reset").onclick=reset;
    root.addEventListener("click",e=>{
      const target=e.target.closest("[data-action]");if(!target||!root.contains(target))return;e.stopPropagation();
      const act=target.dataset.action;
      if(act.startsWith("rule-")){focusRule(+act.slice(5));return;}
      if(s.done)return;
      if(act==="hint"){s.hint=!s.hint;update();return;}
      if(act==="hero"&&s.unlocked>=14){const name=s.heroDraft.trim();if(name.length>=2&&name.length<=30)s.hero=name;else {const field=root.querySelector("[data-hero]");field?.setCustomValidity("Enter a fictional name of at least two characters.");field?.reportValidity();setTimeout(()=>field?.setCustomValidity(""),1000);return;}}
      if(act.startsWith("rps-")&&s.unlocked>=20&&!s.rpsWon){const move=act.slice(4),opp=pick(["rock","paper","scissors"]);s.rpsWon=({rock:"scissors",paper:"rock",scissors:"paper"})[move]===opp;s.rpsMessage="Computer chose "+opp+". "+(opp===move?"Draw!":s.rpsWon?"You won!":"Try again!");}
      if(s.unlocked>=22&&(act==="found"||act.startsWith("object-"))){if(act==="found"||act==="object-duck")s.found=true;else s.objectMessage="Not quite. Look for the little yellow toy.";}
      if(s.unlocked>=23&&act==="paint")s.painted=new Set(caps(s));
      if(s.unlocked>=23&&act.startsWith("color-")){const i=+act.slice(6);if(caps(s).includes(i)){if(s.painted.has(i))s.painted.delete(i);else s.painted.add(i);}}
      if(act==="catch"&&s.unlocked>=25)s.caught=true;
      if(s.unlocked>=27&&act==="sound"){s.soundPlayed=playSound(s.sound);s.soundMessage=s.soundPlayed?"Listen, then pick the matching sound.":"Audio is unavailable. Use the visual clue.";}
      if(s.unlocked>=27&&act==="sound-clue"){s.soundPlayed=true;s.soundMessage=({doorbell:"Two distinct notes, high then low.",siren:"A warning tone repeatedly rises and falls.",whistle:"A high, airy rising note, followed by a falling note."})[s.sound];}
      if(s.unlocked>=27&&act.startsWith("guess-")){if(!s.soundPlayed)s.soundMessage="Play the sound or view the visual clue first.";else if(act.slice(6)===s.sound)s.soundSolved=true;else s.soundMessage="Not quite — listen again.";}
      if(s.unlocked===30&&act==="start"){s.deadline=Date.now()+60000;s.expired=false;s.finalMessage="";s.finalCode="finish"+rand(100,999);}
      if(s.unlocked===30&&act==="verify")verifyFinal(s);
      update();
    });
    interval=setInterval(()=>{if(!root.isConnected||!liveStates.has(s)){clearInterval(interval);return;}timerTick();},250);
    update();
  }
  function forget(tab){const s=sessions.get(tab);if(s){s.value="";s.hero=s.heroDraft="";s.painted.clear();liveStates.delete(s);}sessions.delete(tab);}
  function clear(){for(const s of liveStates){s.value="";s.hero=s.heroDraft="";s.painted.clear();}liveStates.clear();sessions=new WeakMap();for(const input of document.querySelectorAll(".forgeInput"))input.value="";}
  window.addEventListener("pagehide",clear);
  window.addEventListener("pageshow",e=>{if(e.persisted&&lab&&pc)for(const id of ["browser","edgeOther"])if(web.model(id).tabs.length)web.render(id);});
  return {render,bind,forget,clear};
})();
