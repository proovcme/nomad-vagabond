import {node,loft} from '../park/eastKit.js';
import {fittings} from '../props/shipInteriors.js';
import {portraitFor,buildPortrait} from '../props/crewPortraits.js';
import {addGroundContact} from '../props/groundCrew.js';

const black='#24142b',ivory='#fff0d9',gold='#ffc16d',pink='#f9b9af';
const styles=[
  ['Люсьенна','#722e25','#c71a42','#fff2da'],
  ['Симона','#d9974d','#910f38','#ffd1ae'],
  ['Роз','#29172b','#ed2841','#fff1db'],
  ['Жинетт','#ab4127','#aa1433','#ffdfbb'],
  ['Клер','#361e22','#db253d','#ffecda'],
  ['Мадлен','#cf8543','#93153c','#ffd5b5'],
];

function contour(f,rows,tone){
  loft(f,rows.map(([y,w,r,z=0])=>Array.from({length:20},(_,i)=>{
    const a=i*Math.PI/10;
    return [w*Math.sin(a),y,z+r*Math.cos(a)];
  })),tone);
}

// Independent stage skeleton. Only the sculpted head is shared with the
// portrait system. Coordinates below are in metres, relative to each joint.
export function dancer(stage,i,material){
  const [name,hair,colour,stocking]=styles[i],scene=stage.getScene();
  const root=node(stage,name),torso=node(root,'Корсаж',0,.86,0),neck=node(torso,'Голова',0,.52,0);
  const a={root,torso,neck,legs:[],arms:[],colour};
  const profile={...portraitFor('traveller',i,['leonie','alice','editor'][i%3]),
    hair,hat:'plume',glasses:false,width:.93+.022*(i%3),smile:7+i%3,nose:i,slant:4};
  buildPortrait(a,material,profile,'rouge-dancer-'+i);
  function part(joint,draw){
    const f=fittings(scene,joint,name+' · '+joint.name);
    draw(f);
    const mesh=f.finish();mesh.material.dispose();mesh.material=material;
  }
  part(torso,f=>{
    contour(f,[[.28,.136,.096],[.385,.178,.113],[.453,.165,.079],[.485,.11,.056],[.506,.05,.043]],profile.skin);
    contour(f,[[-.032,.176,.124],[.07,.157,.111],[.155,.109,.081],[.211,.113,.09],[.296,.145,.116],[.353,.162,.137,.009],[.402,.16,.119,.007]],colour);
    contour(f,[[.132,.122,.094],[.158,.12,.09],[.182,.118,.098]],black);
    contour(f,[[.491,.061,.063],[.515,.061,.063]],black);
    f.oval(0,.499,.065,.028,.034,.02,gold);
    for(const s of [-1,1]){
      f.oval(s*.176,.407,0,.148,.144,.171,colour);
      for(let j=0;j<7;j++){
        const x=(j+.2)/7;
        f.oval(s*x*.153,.389+.036*Math.sin(Math.PI*x),.134*Math.sqrt(1-x*x),.045,.049,.043,ivory);
      }
      f.pipe([s*.07,.16,.078],[s*.105,.376,.112],.006,gold);
      f.pipe([s*.016,.16,.091],[s*.042,.374,.149],.004,black);
      f.oval(s*.043,.154,.094,.089,.059,.046,black,s*.3);
    }
    for(let j=0;j<4;j++)f.oval(0,.22+j*.04,.095+j*.019,.015,.015,.016,gold);
  });
  part(neck,f=>{
    f.oval(.017,.205,-.116,.212,.205,.152,hair);
    for(const s of [-1,1]){
      for(let j=0;j<5;j++)f.oval(s*(.087+j*.005),.109+j*.026,-.036+j*.009,.069,.085,.099,hair,-s*.42);
      f.oval(s*.1,.081,.017,.024,.049,.027,gold);
    }
    for(let j=-2;j<=2;j++){
      const tilt=j*.34+.21,dx=Math.sin(tilt),dy=Math.cos(tilt),h=.39-.049*Math.abs(j);
      const tone=j%2?ivory:colour;
      for(let k=0;k<8;k++){
        const q=k/8,r=.046+h*q;
        f.oval(-.048+dx*r,.227+dy*r,-.006-.12*q*q,.103*Math.sin(.31+2.7*q),.136,.045,tone,-tilt+.26*q);
      }
      f.pipe([-.048,.216,.054],[-.048+dx*h,.227+dy*h,-.097],.003,gold);
    }
    for(let j=-6;j<=6;j++)f.oval(j*.016,.223-.004*j,.111-.0011*j*j,.023,.023,.024,ivory);
    f.oval(-.047,.236,.123,.064,.061,.043,colour);
  });
  for(const side of [-1,1]){
    const arm=node(torso,'Плечо',side*.174,.41,0),elbow=node(arm,'Локоть',0,-.26,0);
    part(arm,f=>{
      contour(f,[[-.28,.034,.033],[-.205,.043,.045],[-.118,.051,.056],[0,.055,.052]],profile.skin);
      contour(f,[[-.266,.041,.046],[-.208,.049,.052]],black);
      contour(f,[[-.212,.05,.053],[-.2,.049,.052]],gold);
    });
    part(elbow,f=>{
      contour(f,[[-.25,.029,.026],[-.172,.032,.031],[-.058,.045,.048],[.018,.04,.042]],black);
      f.oval(0,-.28,.016,.075,.132,.055,black);
      f.oval(-side*.034,-.26,.029,.024,.067,.028,black,side*.37);
    });
    a.arms.push({arm,elbow,side});
    const hip=node(root,'Бедро',side*.077,.91,0),knee=node(hip,'Колено',0,-.426,0),foot=node(knee,'Туфля',0,-.384,0);
    part(hip,f=>{
      contour(f,[[-.436,.046,.048],[-.37,.053,.058],[-.28,.063,.071],[-.165,.079,.086],[-.04,.086,.093],[.048,.073,.083]],stocking);
      contour(f,[[-.155,.086,.094],[-.12,.098,.107],[-.068,.106,.114],[.067,.099,.108]],ivory);
      for(let j=0;j<12;j++)f.oval(.084*Math.sin(j*.524),-.149,.095*Math.cos(j*.524),.039,.042,.034,pink);
    });
    part(knee,f=>{
      f.oval(0,0,.002,.095,.102,.107,stocking);
      contour(f,[[-.389,.031,.034],[-.322,.029,.036],[-.251,.039,.043,-.004],[-.151,.054,.064,-.013],[-.08,.051,.055,-.007],[.012,.045,.049]],stocking);
      f.pipe([0,-.143,-.078],[0,-.35,-.037],.0025,black);
      contour(f,[[-.39,.043,.05],[-.316,.035,.041],[-.265,.046,.05]],black);
      contour(f,[[-.278,.048,.052],[-.263,.048,.052]],gold);
      for(let j=0;j<4;j++)f.oval(.024*side,-.287-j*.022,.037,.011,.011,.01,ivory);
    });
    part(foot,f=>{
      f.oval(0,-.022,.023,.097,.097,.161,black,-.04);
      f.oval(0,-.055,.091,.106,.071,.168,black);
      f.box(0,-.063,-.025,.046,.067,.044,black);
      f.oval(0,-.087,.097,.108,.019,.143,'#9b2534');
    });
    a.legs.push({hip,knee,foot,side});
  }
  addGroundContact(root,name,.63,.48);
  return a;
}
