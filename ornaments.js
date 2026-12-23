/* Local stitch library. All motifs are constructed from paths in this file. */
(() => {
  "use strict";
  const library = [];
  const line = (d, w = 3.4) => '<path fill="none" stroke-width="'+w+'" d="'+d+'"/>';
  const solid = d => '<path fill-rule="evenodd" stroke="none" d="'+d+'"/>';
  const disk = (x,y,r) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="none"/>';
  const ring = (r, x = 0, y = 0, w = 3.4) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke-width="'+w+'"/>';
  const frame = (x,y,w,h,rx=0,sw=3.4) => '<rect fill="none" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" stroke-width="'+sw+'"/>';
  const g = (t,s) => '<g transform="'+t+'">'+s+'</g>';
  const at = (x,y,s) => g('translate('+x+' '+y+')',s);
  const rot = (a,s) => g('rotate('+a+')',s);
  const scale = (k,s) => g('scale('+k+')',s);
  const fan = (n,s,a=0) => Array.from({length:n},(_,i)=>rot(a+i*360/n,s)).join('');
  const both = s => s+g('scale(-1 1)',s);
  const diamond = (x,y,v,w=3.4) => at(x,y,line('M0 '+(-v)+'L'+v+' 0 0 '+v+' '+(-v)+' 0Z',w));
  const bloom = (n,r) => fan(n,disk(0,-r,r*.68)) + ring(r*.55,0,0,r*.7);
  const pathLeaf = solid('M0 -24Q14 -13 0 0Q-14 -13 0 -24Z');
  const leaf = (x,y,a=0,s=1) => at(x,y,rot(a,scale(s,pathLeaf)));
  const place = (x,y,s,k=1,a=0) => at(x,y,rot(a,scale(k,s)));
  const sq = (r,w=3.5)=>frame(-r,-r,r*2,r*2,0,w);
  const roundLeaf = line('M0 -42C-16 -28 -13 -17 0 -9C13 -17 16 -28 0 -42Z',3.7)+leaf(0,-14,0,.67);
  const scroll = line('M0 0 C-3 -22 4 -36 15 -37 C35 -40 34 -11 18 -13 C5 -14 9 -30 18 -27 Q25 -25 20 -21',3.7);
  const trefoil = line('M0 0C-16 2 -21 -17 -8 -17 C-12 -32 12 -32 8 -17C21 -17 16 2 0 0Z',3.9);
  const lotus = solid('M0 -42C-10 -31 -16 -17 0 -8C16 -17 10 -31 0 -42Z M0 -30Q-5 -22 0 -15Q5 -22 0 -30Z');
  function add(cat,id,name,art,w=112,h=w) {
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="'+[-w/2,-h/2,w,h].join(' ')+'"><g stroke="#000" fill="#000" stroke-linejoin="round" stroke-linecap="round">'+art+'</g></svg>';
    library.push({id:'o-'+id,cat,name,svg});
  }
  let seq=0;
  const cn=(name,art,w,h)=>add('中式','cn'+(++seq),name,art,w,h);
  const medallion = fan(8,solid('M0 -48Q8 -38 0 -31Q-8 -38 0 -48Z')+disk(0,-25,2.7),22.5);
  cn('宝相团花', fan(8,lotus)+medallion+ring(10)+disk(0,0,4),98);
  cn('梅开五福', fan(5,line('M0 -8C-30 -16 -25 -48 -7 -45Q0 -39 7 -45C25 -48 30 -16 0 -8Z',4)+
    both(line('M0 -9L7 -22',2.9)+disk(7,-23,3))+disk(0,-29,3.5))+ring(8)+disk(0,0,2.8));
  cn('方胜锦',fan(4,diamond(0,-25,24,4.6)+diamond(0,-25,14)+disk(0,-25,3.8))+
    fan(4,at(29,-29,bloom(4,8)))+diamond(0,0,9));
  cn('回纹锦',sq(47,4.3)+fan(4,line('M-36 -6V-36H-6V-17H-24V-25',4.2))+diamond(0,0,21,4)+diamond(0,0,10,4));
  cn('团寿纹',ring(48,0,0,4.3)+fan(2,line('M0 -46V-14M-17 -36H17M-30 -25H30M-37 -14H37M-40 0H-9V-14M-27 0V-14M-17 -25V-14',4.3))+disk(0,0,4.8));
  cn('莲心窗',rot(45,sq(34,4)+fan(4,line('M-25 -25H25V-12H12V-25M0 -34V-16',3.7)))+
    fan(4,leaf(0,-3,0,.72))+fan(4,at(35,35,bloom(4,7))));
  const cloud = line('M-46 4C-44 -8 -34 -14 -21 -11C-20 -27 -3 -31 9 -20C19 -27 34 -18 33 -8C50 -6 51 14 33 14H3C-12 14 -13 -6 0 -6C12 -6 10 6 3 6 M-21 -11Q-28 -1 -18 3M-46 4H-31 Q-25 24 0 24H36',4.6);
  cn('如意云',cloud+line('M-38 14Q-29 34 -3 34H8M21 34H24M16 -8Q30 -8 21 4',3.9)+disk(-34,-22,4.3),109,80);
  const wave= [7,15,23].map(r=>line('M'+(-r)+' 0a'+r+' '+r+' 0 0 1 '+2*r+' 0',4)).join('');
  cn('海上日出',both(at(24,12,wave)+at(24,43,wave))+at(0,21,wave)+disk(0,-26,14)+
    both(line('M22 -26H45M30 -36H39M-47 43H0',4)),112,98);
  const lucky=both(line('M0 -48C7 -32 28 -35 28 -22Q28 -12 17 -12C11 -12 9 -21 16 -21 M28 -22Q47 -22 47 0',4.3));
  cn('海棠如意',fan(2,lucky)+fan(2,at(9,0,rot(90,trefoil)))+ring(10)+disk(0,0,3.4)+fan(2,leaf(0,-9,0,.98)));
  cn('绣球结',fan(4,frame(-17,-46,34,62,16,4.5)+frame(-8,-37,16,45,8,3.8))+fan(4,disk(27,27,5)));
  cn('缠枝牡丹',ring(48)+fan(6,scale(.9,at(0,-8,scroll)))+fan(6,leaf(0,-5,0,.67))+disk(0,0,4));
  cn('八角锦窗',line('M-20 -47H20L47 -20V20L20 47H-20L-47 20V-20Z',4.5)+fan(8,
    line('M-15 -35H15L0 -19Z',3.7)+disk(0,-30,2.6))+fan(4,diamond(0,-11,10))+ring(5));
  const lit=frame(-31,-33,62,64,26,4.2)+frame(-16,-33,32,64,16,3.6)+frame(-17,-41,34,8,1,4)+frame(-17,31,34,8,1,4);
  cn('元宵灯',at(0,-10,lit+line('M0 -41V-53M0 40V63M-9 40V59M9 40V59M-31 -20H31M-31 19H31',4.4)+diamond(0,0,13,4)+disk(0,0,4)),76,142);
  cn('银杏扇',fan(3,solid('M0 3Q0 -13 -26 -31Q-22 -42 -9 -44L-4 -33L0 -49Q20 -46 26 -31Q3 -14 0 3Z M-4 -11L-16 -34L-11 -35Z M3 -10L8 -39L15 -37Z')+leaf(1,-9,59,.82))+ring(8),106);
  cn('飞燕衔春',both(solid('M0 18Q-36 4 -48 -35Q-24 -26 -6 -10L0 -14V16L-24 40L-8 12Z M-15 -4L-35 -23L-22 -4Z'))+disk(0,-14,7)+line('M1 -15L21 -28',3.9)+place(25,-30,bloom(5,5)),108,92);
  cn('双钱纹',fan(2,at(0,-20,ring(28,0,0,4)+ring(20,0,0,3.7)+sq(8,4)))+fan(2,line('M22 -4H35L46 7 35 18H29',4)+disk(35,7,3.9)));
  cn('云肩花开',fan(4,at(0,-15,scale(1.27,trefoil))+leaf(0,-12,0,.7)+disk(32,32,4.3)+rot(45,leaf(0,-12,0,.83)))+ring(11)+disk(0,0,4.4),118);
  cn('冰裂花窗',ring(47,0,0,4)+fan(6,line('M0 -46L-12 -32L0 -18L12 -32M0 -18L16 -9M-12 -32L-22 -38',3.9))+fan(3,diamond(0,-9,7,3)));
  const peak=both(line('M0 -42Q-12 -16 -42 -18L-29 -9H0M-17 -9V4L-43 32H0M-22 24V40M-10 24V40M-31 15H0',4.1));
  cn('重檐',peak+line('M0 -9V15M0 -42V-47M-30 41H30M-32 -9H32M-26 15H26M-14 14V-8M14 14V-8',4.2)+both(disk(33,-3,4.8)+line('M33 -3V10',3.6)));
  cn('折枝玉兰',line('M-34 46Q15 12 6 -44M-3 13Q20 -4 37 1M6 -8Q-6 -24 -28 -22',4.1)+
    leaf(-22,35,-64,1.15)+leaf(-12,40,69,1.4)+leaf(20,3,45,1.3)+leaf(-4,7,-59)+place(-22,-25,bloom(5,11))+place(15,-29,bloom(5,10)),114,108);
  cn('芙蓉出水',both(rot(34,lotus)+rot(69,lotus)+line('M0 6Q-22 24 -44 11Q-32 34 0 26M0 27V40M-26 40H0',4.3))+lotus+disk(0,0,6),106,96);
  cn('十锦格',sq(46,4.6)+fan(4,at(-22,-22,sq(15,4)+diamond(0,0,13,3)+disk(0,0,3))+line('M0 -46V-23',4.5))+diamond(0,0,22,4.1)+diamond(0,0,10));
  cn('对蝶',both(line('M3 -5Q18 -37 43 -35Q52 -9 24 0Q40 11 31 31Q12 31 3 10M0 0Q0 -39 14 -39',4.4)+
    leaf(10,-5,43,1.17)+disk(20,14,6)+disk(14,-39,4))+line('M0 -13V22',6),106,92);
  cn('瑞雪纹',fan(4,diamond(0,-31,17,4.2)+disk(0,-32,5)+line('M-7 -24H-32V-7H-24V-15M0 -14V-8',4.1))+ring(8));

  seq=0;
  const iron=(name,art,w=100,h=158)=>add('铁艺','fe'+(++seq),name,art,w,h);
  const arch = line('M-40 69V-30A40 40 0 0 1 40 -30V69Z',4.8);
  const point = line('M-40 69V-10Q-40 -43 0 -70Q40 -43 40 -10V69Z',4.8);
  const gate = frame(-40,-69,80,138,0,4.8);
  const bars = both(line('M13 -32V68 M27 -32V68',4.2));
  const fleur=solid('M0 -23Q-10 -11 -3 1 C-14 -22 -27 3 -12 6Q-16 -3 -4 4L0 18L4 4Q16 -3 12 6C27 3 14 -22 3 1Q10 -11 0 -23Z')+line('M-9 6H9',4.2);
  const pair=both(scroll);
  const lace=fan(2,pair);
  const sprig=both(line('M0 36Q30 5 29 -10Q29 -29 15 -29C-2 -29 -3 -6 13 -6Q23 -6 19 -17',4.6));
  iron('鸢尾拱窗',arch+bars+line('M-40 -30H40M0 -28V69',4.7)+place(0,-47,fleur,.84)+both(at(21,17,diamond(0,0,16,4.2))));
  iron('双瓣花门',point+at(0,20,sprig)+at(0,-8,sprig)+at(0,-30,sprig)+line('M0 -68V69',4.3)+both(disk(18,51,5.2)));
  iron('蔓生',gate+at(0,-25,lace)+at(0,26,lace)+line('M0 -69V69',5.2));
  iron('柳叶长窗',point+both(line('M0 -68V66 M-39 2 Q-21 -47 0 -43 Q-10 -19 -24 0V68M-39 48L0 9 M-39 15L0 55',4.7))+ring(8,0,-11,4.4));
  iron('日晷',arch+line('M-40 -30H40 M-40 51H40',4.5)+at(0,-30,both(line('M0 -40V0L28 -27 M0 0L34 -13',4.1)))+
    at(0,10,lace)+both(line('M-23 51V68 M-8 51V68',4.8)));
  iron('珍珠花格',frame(-40,-69,80,138,36,4.8)+[0,-34,34].map(y=>at(0,y,both(ring(17,17,0,4.6)+disk(17,0,5)))).join('')+
    fan(2,diamond(0,-55,12,4)));
  iron('黑百合',gate+fan(2,at(0,-41,fleur)+line('M0 -69V-22M-40 -12Q-20 -25 -24 -69M40 -12Q20 -25 24 -69',4.9))+
    diamond(0,0,24,4.8)+disk(0,0,8));
  iron('双音阶',arch+line('M0 -69V69',4.6)+[15,44,73].map(y=>at(0,y-12,pair)).join('')+both(disk(15,-46,7)));
  iron('玫瑰花窗',ring(47,0,0,4.5)+fan(8,line('M0 -8C27 -57 -27 -57 0 -8Z',3.5))+ring(9)+disk(0,0,3.8),108,108);
  iron('卷叶圆章',ring(47,0,0,3.6)+fan(4,place(0,0,scroll,.98)+leaf(0,-12,-12,.97))+diamond(0,0,9),108,108);
  iron('花珊',line('M-47 -47V47H47 M-47 35H47M-35 -47V47',4.2)+
    at(-35,35,rot(36,scale(1.4,scroll)))+at(-35,35,rot(72,scale(1.8,g('scale(-1 1)',scroll))))+place(-9,-29,fleur,.83,50),112,112);
  iron('水滴吊坠',both(line('M0 -70C-2 -42 -41 -17 -41 14Q-41 54 0 69',5.2))+
    at(0,24,pair)+line('M0 -68V68',4.5)+diamond(0,36,17,4)+disk(0,-25,6));
  iron('十字卷花',fan(4,place(0,-3,scroll,.81)+leaf(0,-19,0,1.2))+ring(9)+disk(0,0,4.2),106,106);
  iron('皇冠门楣',line('M-65 31V-17 Q-44 -5 -18 -31Q0 -51 18 -31 Q44 -5 65 -17V31ZM0 -38V31',4.6)+
    both(place(5,31,scroll,1.39)+place(63,31,g('scale(-1 1)',scroll),1.03))+disk(0,-39,5),150,103);
  iron('蕾丝窗楣',frame(-67,-30,134,60,30,4.6)+fan(2,place(-30,0,lace,.86,90))+ring(8),154,80);
  iron('十六叶窗',ring(48)+fan(8,place(0,-12,trefoil,1.22)+disk(0,-23,4.1))+ring(10)+disk(0,0,4),110,110);

  const heart=line('M0 20C-51 -9 -16 -39 0 -17C16 -39 51 -9 0 20Z',5);
  const heads=[
    ['王冠',solid('M-25 -18L-10 -7 0 -22 10 -7 25 -18 17 8H-17Z')+frame(-16,9,32,9,1,4.7)+disk(0,-22,5)+both(disk(25,-18,4.4))],
    ['三叶',at(0,16,scale(1.53,trefoil))+disk(0,-3,5.8)],
    ['心锁',heart+disk(0,-5,4.5)],
    ['花园',fan(6,ring(9,0,-17,4.4))+ring(6,0,0,5)],
    ['蔷薇',ring(25,0,0,5)+fan(4,diamond(0,-12,11,4))+disk(0,0,6)],
    ['琥珀',ring(22,0,0,6)+ring(11,0,0,4.4)+fan(4,disk(0,-24,5.2))],
    ['百合',scale(1.47,fleur)+both(disk(22,4,4.1))],
    ['星夜',diamond(0,0,25,5.5)+diamond(0,0,13,4.8)+fan(4,disk(0,-25,4))],
    ['莫奈',both(place(0,18,scroll,1))+line('M0 -25V19',4.8)+disk(0,-24,5.4)],
    ['太阳',fan(10,line('M0 -17V-27',5))+ring(16,0,0,5.4)+disk(0,0,5.5)],
    ['绣球',fan(4,ring(12,0,-14,5))],
    ['城堡',frame(-21,-19,42,38,5,6)+diamond(0,0,18,4.3)+disk(0,0,5.8)],
    ['琴弦',line('M0 22Q-34 0 -24 -21Q0 -12 24 -21Q34 0 0 22Z M0 -15V21 M-12 -17V9 M12 -17V9',5)],
    ['烛台',ring(14,0,-10,5)+both(ring(11,15,9,5))+line('M0 3V20',4.6)],
    ['月桂',fan(6,leaf(0,-6,0,.98))+ring(7,0,0,5)],
    ['王室',both(line('M0 22L-25 2V-14L-11 -16L0 -27 M0 22V-25M-25 -12L0 6',5.1))+disk(0,-26,5)]
  ];
  const wards=[
    'M0 37H23V45H15V54H22V63H0V55H8V46H0Z',
    'M0 37H24V62H16V53H9V62H0V45H14V42H0Z',
    'M0 35H11V43H20V35H26V52H15V62H0V54H8V46H0Z',
    'M0 38H23V45H8V53H23V62H0Z'
  ];
  heads.forEach(([name,head],i)=>{
    const collar=i%3===0?frame(-9,-21,18,10,2,4.6):line('M-10 -18H10 M-8 -9H8',4.8);
    const stem=i%4===1?line('M-4 -13V68M4 -13V68',4.2):line('M0 -16V68',7.5);
    const ferrule=i%2?line('M-6 22H6',5.6):disk(0,22,6.8);
    add('钥匙','key'+(i+1),name+'钥匙',at(0,-45,head)+line('M0 -32V-19',6.5)+collar+stem+ferrule+solid(wards[i%4]),78,i===6?174:162);
  });

  const branch=(y,len,w=4.1,dy=len)=>line('M-'+len+' '+(-y-dy)+'L0 '+(-y)+' '+len+' '+(-y-dy),w);
  const shaft=line('M0 0V-47',4.1), hex=ring(12,0,0,4.1);
  const hexagon=r=>line('M0 -'+r+'L'+(.866*r)+' '+(-.5*r)+'V'+(.5*r)+'L0 '+r+' '+(-.866*r)+' '+(.5*r)+'V'+(-.5*r)+'Z',3.9);
  const icicles=[
    ['初雪',shaft+branch(18,13)+branch(31,10)+disk(0,-47,3.3)],
    ['铃铛',shaft+branch(24,12)+ring(6,0,-42,3.7)+diamond(0,-15,8)],
    ['冰晶',shaft+diamond(0,-32,14,3.9),hexagon(17)],
    ['冬至',line('M0 -12V-44',5)+branch(26,12,5)+branch(36,8,4.6),hex+disk(0,0,4.1)],
    ['星芒',shaft+branch(22,12)+rot(30,leaf(0,-9,0,.93))+disk(0,-46,4.2)],
    ['寒露',shaft+branch(17,14)+branch(25,13)+branch(33,11)],
    ['晶花',line('M0 -12V-48',3.7)+both(leaf(0,-21,43,1.04))+disk(0,-46,3.3),hexagon(14)],
    ['融雪',shaft+branch(21,11)+branch(34,7)+rot(30,disk(0,-31,4.1)),hexagon(19)],
    ['雾凇',shaft+branch(20,12)+both(disk(12,-32,4.3))+disk(0,-45,4.8),ring(11)],
    ['小寒',line('M0 -16V-47',4.6)+branch(32,12,4.6),hexagon(16)+hexagon(26)],
    ['尾羽',shaft+line('M-8 -31H8 M-11 -23H11M-6 -39H6',4.2)],
    ['白夜',line('M0 0V-24',4.8)+diamond(0,-35,12,4)+rot(30,diamond(0,-20,8,3.6))],
    ['薄霜',line('M0 0V-46',3.8)+diamond(0,-17,10)+branch(28,12)+disk(0,-46,3.2)],
    ['松针',shaft+branch(14,14,3.9,20)+branch(27,9,3.8,15)],
    ['花灯',line('M0 -12V-41',4.3)+ring(10,0,-31,4.2)+disk(0,-46,4),hex],
    ['晴雪',shaft+branch(26,10)+diamond(0,-39,8)+rot(30,disk(0,-20,4.3))],
    ['银星',line('M0 -24V-47',4.5)+branch(32,11,4.3)+line('M0 -24L12 -12',3.6)+line('M0 -24L-12 -12',3.6),hexagon(11)],
    ['雪松',shaft+branch(20,14,4.7,7)+branch(29,11,4.7,6)+branch(38,8,4.7,5)],
    ['鹿角',shaft+branch(19,12)+both(line('M12 -31V-39M12 -31H19',4))+branch(33,7)],
    ['六瓣',line('M0 -10V-46',3.8)+both(line('M0 -15Q23 -29 0 -39',3.7)),hexagon(10)],
    ['霜华',shaft+branch(30,10,4.6)+rot(30,line('M0 -9V-27',4.1)+disk(0,-28,4))],
    ['结晶',shaft+branch(18,11,3.7)+branch(33,11,3.7)+ring(5,0,-44,3.7),hexagon(25)]
  ];
  icicles.forEach(([name,arm,center],i)=>add('雪花','snow'+(i+1),name,fan(6,arm)+(center||''),104,110));
  window.ornaments=library;
})();
