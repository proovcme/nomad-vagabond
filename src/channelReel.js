// Shots last seconds on the viewer's clock. Decisions use the port clock:
// at 16×, hold a shot long enough to read it and skip superseded dispatches.
export function channelReel(life,people,sky){
  const circuit=['town','cafe','slip','convoy','birds','ore','mine','carrier','cruiser','rail','boulogne','coaster','tower','duty','colossus','mail','rig','fuel','dover','feeder','mill','ferry','landing','hotel','balloon','yard'];
  let lastRead=-1,cursor=0,dwell=0,previous=null,waiting=null,round=0;
  function state(){
    const m=life.meridian;
    return {convoy:life.atlantic?.active.age??0,air:life.patrol?.age??0,show:life.aval.show(life.now),loading:life.aval.hold,entry:m.log.length,plates:m.panels,train:life.press.stopped,
      underway:m.departure!==null&&life.now<m.departure+360};
  }
  return {
    reset(){previous=state();cursor=round=dwell=0;waiting=null},
    next(dt,current,rate=1){
      const s=state(),before=previous;
      previous=s;
      dwell+=dt;
      // A ship can leave the frame in under two real seconds at 16×.
      // Cut on launch, then catch the return as it crosses the gantries.
      const age=life.now-life.meridian.departure;
      if(s.underway&&(!before.underway||age>=335&&age<360)){
        if(current!=='yard'){dwell=0;waiting=null;return ['yard',null]}
        if(age>=335||age<27)return;
      }
      if(current==='yard'&&s.underway&&age<27)return;
      if(!s.underway&&before.underway)waiting='hotel';
      else if(s.entry!==before.entry)waiting=({2:'post',3:'cafe',4:'town',5:'town',7:'tower',8:'town',10:'hotel'})[s.entry]||'hotel';
      else if(s.loading&&!before.loading)waiting='ferry';
      else if(s.show!==null&&s.show!==before.show)waiting='cinema';
      else if(s.train!==before.train)waiting='rail';
      else if(s.plates!==before.plates&&!s.underway)waiting='slip';
      // Catch the moving plane while the shot is still current. Do not
      // queue a takeoff behind a dispatch when running the clock at 16×.
      if(!waiting&&dwell>=6){
        const letter=life.atlantic?.reading;
        if(rate===1&&letter&&letter.time!==lastRead&&life.now-letter.time<12){
          const reader=people.find(p=>p.id===letter.id&&p.watch===letter.watch&&p.letter);
          if(reader){lastRead=letter.time;dwell=0;return [letter.id,reader]}
        }
        if(s.convoy>=94&&s.convoy<101&&before.convoy<94)waiting='escort';
        else if(s.convoy>=101&&s.convoy<108&&before.convoy<101)waiting='packet';
        else if(s.convoy>=110&&s.convoy<119&&before.convoy<110)waiting='convoy';
        else if(s.convoy>=140&&s.convoy<155&&before.convoy<140)waiting='customs';
        else if(rate===1&&sky?.festival&&life.now%90>=79&&life.now%90<83&&current!=='kites')waiting='kites';
        else if(s.air>=7&&s.air<17&&before.air<7)waiting='deck';
        else if(s.air>=18&&s.air<28&&before.air<18)waiting='patrol';
        else if(s.air>=88&&s.air<94&&before.air<88)waiting='patrol';
      }
      if(dwell<6)return;
      if(waiting==='cinema'&&s.show===null)waiting=null;
      const phase=life.now%90;
      if(current==='post'&&phase>=28&&phase<44&&dwell<20)return;
      if(!waiting&&current==='town'&&phase>=24&&phase<38)waiting='post';
      if(!waiting&&dwell<12&&!(current==='kites'&&!sky?.festival))return;
      let id=waiting;
      if(!id||id===current){
        do{
          id=circuit[cursor++];
          if(cursor===circuit.length){cursor=0;round++}
          if(id==='slip'&&s.underway)id='hotel';
        }while(id===current);
      }
      waiting=null;dwell=0;
      const worker=round%2&&life.sites[id]?people.find(p=>p.id===id&&p.watch===life.sites[id].shift):null;
      return [id,worker];
    }
  };
}
