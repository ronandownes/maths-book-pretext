(() => {
const chapters=["jc-looking-at-numbers","chapter-number-introduction","first-year-fractions","chapter-probability","first-year-decimals","chapter-sets","first-year-percentages","algebra-vocabulary","first-year-measure","jc-geometry-reference-entry","first-year-ratio","jc-statistics-probability","first-year-coordinates","first-year-equations","first-year-triangles","first-year-presenting","first-year-transformations"], lessons=["looking-where-numbers-come-from","chapter-number-introduction-start","first-year-fractions-first","sample-spaces-experiments","first-year-decimals-start","sets-first-look","first-year-percentages-start","algebra-first-equations","first-year-measure-start","jc-geometry-reference-start","first-year-ratio-start","jc-statistics-probability-start","first-year-coordinates-start","first-year-equations-start","first-year-triangles-start","first-year-presenting-start","first-year-transformations-start"];
const page=location.pathname.split('/').pop().replace(/\.html$/,'');
const i=page==='looking-counting'?0:Math.max(chapters.indexOf(page),lessons.indexOf(page));
const root=document.querySelector('main');
if(page==='looking-review' && root){
 const end=root.querySelector('#looking-review')||root;
 const map=document.createElement('div');
 map.className='wc-explore wc-map';
 const links=[
 ['Counting','How could you check that 36 players have exactly enough jerseys?','Give each player one jersey. Every player has one and none are left.'],
 ['Place value','What does the 3 in 36 count?','Three tens. Six more ones give 30 + 6 = 36.'],
 ['Factors','How many different rectangles have 36 tiles? Count rotations once.','Five. The side lengths are 1 × 36, 2 × 18, 3 × 12, 4 × 9 and 6 × 6.'],
 ['Multiples','How does the 4 by 9 rectangle show that 36 is a multiple of 9?','Four rows of nine give 36. The same picture shows that 9 is a factor of 36.'],
 ['Prime factors','Split 36 into 4 × 9 and again into 6 × 6. What do the two routes share?','Both end with two twos and two threes. Their product is 36.'],
 ['Square roots','Which rectangle has equal sides? What does its side length tell you?','The 6 by 6 square has area 36 square units. The square root of 36 is 6.']
 ];
 map.innerHTML='<h3>How does 36 connect these ideas?</h3><p>Choose a branch. Explain the link in your own words, then check it.</p><div class="wc-branches">'+links.map(([name])=>'<button type="button" aria-pressed="false">'+name+'</button>').join('')+'<b>36</b></div><p aria-live="polite"></p><details hidden><summary>Check the connection</summary><p></p></details><p>Now draw your own map for 24. Which branches change? Can you still make a square with every tile?</p>';
 const buttons=map.querySelectorAll('button'),details=map.querySelector('details');
 buttons.forEach((b,j)=>b.onclick=()=>{
  buttons.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
  details.open=false;details.hidden=false;
  map.querySelector('[aria-live]').textContent=links[j][1];
  details.querySelector('p').textContent=links[j][2];
 });
 end.append(map);
 return;
}
if(i<0||!root||root.querySelector('.wc-explore'))return;
const repeat=(n,f)=>Array.from({length:n},(_,k)=>f(k)).join('');
const ink='#114d78', teal='#007868',gold='#bd5027';
const line=(x,y,u,v,c=ink)=>'<path d="M'+x+' '+y+' L'+u+' '+v+'" stroke="'+c+'" stroke-width="2"/>';
const dot=(x,y,c=teal,r=6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const label=(x,y,s)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+ink+'" font-size="14">'+s+'</text>';
const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="'+ink+'"/>';
const axis=(n,start=0)=>line(30,124,390,124)+repeat(13,k=>line(30+30*k,119,30+30*k,129)+label(30+30*k,147,k+start))+dot(30+30*(n-start),124,gold);
const grid=(n,m,size,fill)=>repeat(n*m,k=>rect(210-n*size/2+k%n*size,80-Math.floor(k/n)*size+m*size/2-size,size,size,fill(k)));
const plot=(x,y)=>repeat(11,k=>line(110+20*k,12,110+20*k,132,'#d7e3ed'))+repeat(7,k=>line(110,132-20*k,310,132-20*k,'#d7e3ed'))+line(110,132,320,132)+line(110,132,110,8)+label(101,148,0)+label(328,136,'x')+label(99,13,'y')+line(110,132,110+x*20,132,gold)+line(110+x*20,132,110+x*20,132-y*20,gold)+dot(110+x*20,132-y*20);
const tasks=[
['match one jersey to each player','Jerseys',0,10,4,n=>[
repeat(6,k=>dot(60+k*60,16,ink,8)+rect(50+k*60,26,20,16,ink)+line(60+k*60,44,60+k*60,60,k<n?teal:'#bbcbd5'))+
repeat(n,k=>'<path transform="translate('+(k<6?60+k*60:60+(k-6)*60)+' '+(k<6?62:92)+')" fill="'+teal+'" d="M-6 0 Q0 8 6 0 L17 6 13 13 9 10 9 23 -9 23 -9 10 -13 13 -17 6Z"/>')+
repeat(n,k=>dot(60+30*k,114,ink,3))+axis(n),'6 players · '+n+' jerseys','How many players still need a jersey?',Math.max(0,6-n),n===6?'One each. Nothing left over.':n<6?'Each empty space belongs to one player.':(n-6)+' spare. Every player has one.']],
['use a number line to move below zero','Starting floor',-3,6,2,n=>[axis(n,-6)+line(210+n*30,85,120+n*30,85,gold)+label(165+n*30,68,'← 3 floors down'),'Start on floor '+n,'Which floor is three floors lower?',n-3,'Move three spaces left from the starting point.']],
['connect equal parts to a fraction','Eighths shaded',0,8,3,n=>[grid(8,1,42,k=>k<n?teal:'white'),n+' of 8 equal parts are shaded.','How many eighths are unshaded?',8-n,'The two counts must add to eight.']],
['compare favourable outcomes with all possible outcomes','Blue tickets',0,10,3,n=>[grid(10,1,32,k=>k<n?ink:'#f6ce85'),n+' blue tickets out of 10. Each ticket is equally likely.','What is the chance of drawing blue, as a percentage?',10*n,'Every ticket accounts for 10% of the chance.']],
['connect tenths and hundredths','Tenths',0,10,8,n=>[grid(10,10,14,k=>k<10*n?teal:'white'),(n/10).toFixed(1)+' of one square','How many hundredths are shaded?',n*10,'Each full row represents ten hundredths.']],
['identify which numbers belong to a set','Highest number',2,12,8,n=>[repeat(n,k=>dot(45+30*k,80,k%2?'#a2e3cd':'#fff',14)+label(45+30*k,85,k+1)),'Choose the even numbers from 1 to '+n+'.','How many members does this set have?',Math.floor(n/2),'Each complete pair of consecutive numbers contributes one even number, starting with 1 and 2.']],
['find a percentage of a quantity','Percentage',0,100,35,n=>[grid(10,10,14,k=>k<n?teal:'white'),n+'% of €200','How many euro does the shaded part represent?',2*n,'One hundred equal shares of €200 gives €2 per square.']],
['evaluate an expression for a chosen value','Value of x',0,10,3,n=>[repeat(3,j=>repeat(n,k=>dot(85+24*k,38+34*j)))+dot(355,72,gold)+dot(379,72,gold),'3x + 2 when x = '+n,'What is the value of the expression?',3*n+2,'Count three groups of x and two extra dots.']],
['distinguish area from perimeter','Width',1,10,4,n=>[grid(n,3,32,()=> '#b4e6d9'),'Width '+n+' cm · height 3 cm · area '+3*n+' cm²','What is the perimeter in centimetres?',2*n+6,'Add both widths and both heights.']],
['find the angle needed for a straight line','Angle in degrees',0,180,60,n=>[line(45,133,375,133)+line(210,133,210+115*Math.cos(n*Math.PI/180),133-115*Math.sin(n*Math.PI/180),gold)+dot(210,133),n+'° from the right-hand ray','How many more degrees make a straight angle?',180-n,'A straight angle measures 180°.']],
['scale a recipe without changing the ratio','Batches',1,5,2,n=>[grid(5,n,27,k=>k%5? '#b5def7':gold),n+' cups of cordial · 4 cups of water per cup of cordial','How many cups of water are needed?',4*n,'Each row is a batch with four blue cups of water.']],
['compare two groups in a sample','Pupils who walk',0,10,4,n=>[repeat(10,k=>dot(48+36*k,65,k<n?teal:ink,13))+label(210,109,'Green = walk     Blue = bus'),'Ten pupils each chose one way to travel.','How many pupils take the bus?',10-n,'The two groups together make ten. Would a different sample give the same result?']],
['use the horizontal coordinate first','Horizontal coordinate',0,9,3,n=>[plot(n,2),'Point ('+n+', 2)','How many units right must you move to reach (10, 2)?',10-n,'The height stays fixed. Count horizontal spaces.']],
['solve an equation and check the result','Total counters',5,32,17,n=>[repeat(3,k=>rect(60+72*k,40,56,70,'#d1e8f7')+label(88+72*k,80,'x'))+dot(305,75)+dot(327,75)+label(375,80,'= '+n),'3x + 2 = '+n,'How many counters are in each bag?',(n-2)/3,'Remove the two loose counters, then share equally among three bags.']],
['use the angle sum of a triangle','Top angle',20,120,40,n=>{const a=n*Math.PI/360,h=Math.min(110,168/Math.tan(a)),w=h*Math.tan(a);return [line(210,18,210-w,18+h)+line(210,18,210+w,18+h)+line(210-w,18+h,210+w,18+h)+label(210,14,n+'°'),'The two base angles are equal.','How many degrees are in each base angle?',(180-n)/2,'Subtract the top angle from 180° and halve the remainder.']}],
['read a dot plot','Journeys taking 15 minutes',1,6,3,n=>[line(80,129,340,129)+[2,n,1].map((v,j)=>label(130+j*80,148,10+j*5)+repeat(v,k=>dot(130+j*80,115-18*k))).join(''),'Journey time in minutes · one dot per journey','How many journeys are shown altogether?',n+3,'Add the counts in all three stacks.']],
['describe a translation','Steps right',0,8,3,n=>[plot(n+2,4)+dot(150,92,gold)+line(150,92,150+20*n,52,ink),'Move (2, 2) right '+n+' units and up 2 units.','What is the new horizontal coordinate?',n+2,'Only the horizontal movement changes the first coordinate.']]
];

const [goal,name,min,max,start,draw]=tasks[i],step=i===13?3:i===14?2:1;
const box=document.createElement('section');
box.className='wc-explore';
box.innerHTML='<h3>Try it</h3><p>I can '+goal+'.</p><label>'+name+' <input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+start+'"> <input aria-label="'+name+' in figures" type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+start+'"></label><svg viewBox="0 0 420 158" role="img"></svg><strong></strong><form><label><span></span> <input aria-label="Your answer" type="number" step="any" required></label> <button>Check</button> <button type="button">Reset</button></form><div role="status"></div><details><summary>Explain it to a partner</summary>Change one value. What changed in the picture? What stayed the same? Explain how you could predict the next answer.</details>';
const [slider,entry,answer]=box.querySelectorAll('input'),svg=box.querySelector('svg'),status=box.querySelector('[role=status]');
let correct,hint;
function render(n){
 const [picture,caption,question,value,reason]=draw(n);
 correct=value;hint=reason;
 slider.value=entry.value=n;
 svg.innerHTML=picture;
 svg.setAttribute('aria-label',caption);
 box.querySelector('strong').textContent=caption;
 box.querySelector('span').textContent=question;
 status.textContent=answer.value='';
}
slider.oninput=()=>render(+slider.value);
entry.oninput=()=>{if(entry.value!==''&&entry.validity.valid)render(+entry.value)};
entry.onchange=()=>{entry.value=slider.value};
box.querySelector('form').onsubmit=e=>{
 e.preventDefault();
 const right=answer.valueAsNumber===correct;
 status.textContent=(right?'Correct. '+correct+'. ':'Try again. ')+hint;
 status.style.color=right?'#0c694f':'#154f99';
};
box.querySelector('[type=button]').onclick=()=>render(start);
render(start);
const anchor=root.querySelector('.summary-links,nav.summary-links,.introduction');
if(anchor)anchor.before(box);else {const heading=root.querySelector('h1,h2'); if(heading)heading.after(box);else root.prepend(box)}
})();