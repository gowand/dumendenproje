const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const { nanoid } = require('nanoid');

const app = express();
const PORT = process.env.PORT || 3000;
const DB = path.join(__dirname, 'data', 'db.json');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({ secret: 'library-legends-demo-secret', resave: false, saveUninitialized: false }));

const rarityOrder = { Common: 1, Rare: 2, Epic: 3, Legendary: 4, Mythic: 5 };
function hash(p){ return bcrypt.hashSync(p, 10); }
function ensureDb(){
  if(!fs.existsSync(path.dirname(DB))) fs.mkdirSync(path.dirname(DB), {recursive:true});
  if(fs.existsSync(DB)) return;
  const pass = hash('123456');
  const libraries = [
    {id:'lib-gerger', slug:'gerger', name:'Adıyaman Gerger İlçe Halk Kütüphanesi', city:'Adıyaman', district:'Gerger', about:'Kral Samos ve Kımıl Dağı efsane kartlarının merkezi.', banner:'Gerger’in tarih ve dağ ruhu koleksiyonu'},
    {id:'lib-sincik', slug:'sincik', name:'Adıyaman Sincik İlçe Halk Kütüphanesi', city:'Adıyaman', district:'Sincik', about:'Karakuş Tümülüsü ve Cendere Köprüsü kartlarıyla tarih koridoru.', banner:'Sincik’in antik geçitleri'},
    {id:'lib-kahta', slug:'kahta', name:'Adıyaman Kahta İlçe Halk Kütüphanesi', city:'Adıyaman', district:'Kahta', about:'Nemrut, Arsemia ve Kahta Kalesi koleksiyonunun merkezi.', banner:'Kommagene’nin kalbi'},
    {id:'lib-samsat', slug:'samsat', name:'Adıyaman Samsat İlçe Halk Kütüphanesi', city:'Adıyaman', district:'Samsat', about:'Eski Samsat Kalesi kartının koruyucusu.', banner:'Fırat kıyısında kadim kale'},
    {id:'lib-celikhan', slug:'celikhan', name:'Adıyaman Çelikhan İlçe Halk Kütüphanesi', city:'Adıyaman', district:'Çelikhan', about:'Yüzen Adalar kartı ile doğa ve su elementi.', banner:'Suyun üstündeki efsane'}
  ];
  const users = [
    {id:'u-admin', role:'SUPER_ADMIN', name:'Sistem Admini', email:'admin@ktb.gov.tr', password:pass, tc:'00000000000', points:0, level:1, libraryId:null},
    {id:'u-il', role:'IL_ADMIN', name:'Adıyaman İl Admini', email:'iladmin@ktb.gov.tr', password:pass, tc:'11111111111', points:0, level:1, libraryId:null, city:'Adıyaman'},
    ...libraries.map((l,i)=>({id:'u-'+l.slug, role:'LIBRARY_ADMIN', name:l.district+' Kütüphane Admini', email:l.slug+'@ktb.gov.tr', password:pass, tc:'22'+String(i).padStart(9,'0'), points:0, level:1, libraryId:l.id})),
    {id:'u-zeynep', role:'USER', name:'Zeynep Çokokur', email:'zeynep@example.com', password:pass, tc:'12345678901', points:1320, level:8, libraryId:null},
    {id:'u-ali', role:'USER', name:'Ali Yeniüye', email:'ali@example.com', password:pass, tc:'23456789012', points:80, level:1, libraryId:null},
    {id:'u-mehmet', role:'USER', name:'Mehmet Ortaokur', email:'mehmet@example.com', password:pass, tc:'34567890123', points:530, level:5, libraryId:null}
  ];
  const books = [
    ['b1','lib-kahta','Nemrut ve Kommagene Tarihi','Adıyaman Araştırmaları','Tarih',50,true], ['b2','lib-kahta','Arsemia Yazıtları','Kültür Yayınları','Tarih',45,true], ['b3','lib-kahta','Kahta Kalesi Efsaneleri','Yerel Tarih','Tarih',35,true],
    ['b4','lib-gerger','Kral Samos ve Gerger','Kommagene Dizisi','Tarih',55,true], ['b5','lib-gerger','Kımıl Dağı Hikâyeleri','Yerel Kültür','Doğa',40,true],
    ['b6','lib-sincik','Cendere Köprüsü','Adıyaman Kültür','Mimari',45,true], ['b7','lib-sincik','Karakuş Tümülüsü','Arkeoloji Notları','Arkeoloji',40,true],
    ['b8','lib-samsat','Eski Samsat Kalesi','Fırat Tarihi','Tarih',45,true], ['b9','lib-celikhan','Yüzen Adalar','Doğa Atlası','Doğa',35,true],
    ['b10','lib-kahta','Gençler İçin Roman','Anonim','Roman',10,false], ['b11','lib-gerger','Okuma Saati Kitabı','Anonim','Roman',10,false], ['b12','lib-sincik','Bilim Çocuk Seçkisi','Anonim','Bilim',15,false]
  ].map(([id,libraryId,title,author,category,point,isSpecial])=>({id,libraryId,title,author,category,point,isSpecial,description:isSpecial?'Bu kitap özel/nadir kart şartlarında kullanılabilir.':'Standart puan kitabı.'}));
  const cards = [
    ['c1','lib-gerger','Kral Samos Kartı','Legendary','Krallık',200,1000,8,['b4'],96,91,'Kommagene’nin kadim krallık iradesini temsil eder.','royal','👑'],
    ['c2','lib-gerger','Kımıl Dağı Kartı','Epic','Dağ',100,500,5,['b5'],78,86,'Dağların sessiz koruyucusu; sabır ve direnç gücü verir.','mountain','⛰️'],
    ['c3','lib-sincik','Karakuş Tümülüsü Kartı','Rare','Gölge',50,250,3,['b7'],63,71,'Taşların altında saklı anıların bekçisi.','shadow','🪶'],
    ['c4','lib-sincik','Cendere Köprüsü Kartı','Epic','Koruma',100,500,5,['b6'],75,92,'Zamanın üzerinden geçen köprü; dayanıklılık bonusu verir.','stone','🌉'],
    ['c5','lib-kahta','Nemrut Dağı Kartı','Mythic','Ateş',300,1600,10,['b1'],99,94,'Güneşin doğduğu yerde uyanan efsanevi muhafız.','sun','☀️'],
    ['c6','lib-kahta','Arsemia Kartı','Legendary','Bilgelik',200,1000,8,['b2'],88,84,'Yazıtların ve gizli geçitlerin bilgeliğini taşır.','wisdom','📜'],
    ['c7','lib-kahta','Kahta Kalesi Kartı','Epic','Koruma',150,700,6,['b3'],80,90,'Sarp kayalıkların nöbetçisi.','castle','🏰'],
    ['c8','lib-samsat','Eski Samsat Kalesi Kartı','Epic','Tarih',150,700,6,['b8'],82,87,'Fırat’ın hafızasını koruyan kale ruhu.','river','🛡️'],
    ['c9','lib-celikhan','Yüzen Adalar Kartı','Rare','Su',50,220,2,['b9'],61,76,'Suyun üzerinde sakince hareket eden doğa kartı.','water','💧']
  ].map(([id,libraryId,title,rarity,element,requiredBooks,requiredPoints,requiredLevel,requiredSpecialBookIds,attack,defense,lore,theme,icon])=>({id,libraryId,title,city:'Adıyaman',district:libraries.find(l=>l.id===libraryId).district,rarity,element,requiredBooks,requiredPoints,requiredLevel,requiredSpecialBookIds,power:attack+defense,attack,defense,lore,theme,icon,status:'approved'}));
  const loans=[]; function addLoans(userId, bookIds, count){ for(let i=0;i<count;i++){ const bookId=bookIds[i%bookIds.length]; loans.push({id:nanoid(8), userId, libraryId:books.find(b=>b.id===bookId).libraryId, bookId, createdAt:new Date(Date.now()-i*86400000).toISOString(), qr:'QR-'+nanoid(10)}); } }
  addLoans('u-zeynep',['b1','b2','b3','b4','b5','b6','b7','b8','b9','b10'],215);
  addLoans('u-mehmet',['b1','b2','b3','b10','b12'],83);
  addLoans('u-ali',['b10','b11','b12'],8);
  const db={ users,libraries,books,cards,cardSuggestions:[],loans,collections:[],notifications:[],trades:[],visits:[],tasks:[{id:'t1',title:'Haftalık 3 kitap ödünç al',reward:'50 puan + rozet'},{id:'t2',title:'Bir özel kültür kitabı oku',reward:'Nadir kart şartı'}] };
  recalcAll(db); fs.writeFileSync(DB, JSON.stringify(db,null,2));
}
function load(){ ensureDb(); return JSON.parse(fs.readFileSync(DB,'utf8')); }
function save(db){ fs.writeFileSync(DB, JSON.stringify(db,null,2)); }
function level(points){ if(points>=2000) return 12; if(points>=1000) return 8; if(points>=500) return 5; if(points>=250) return 3; if(points>=100) return 2; return 1; }
function userStats(db,userId){ const loans=db.loans.filter(l=>l.userId===userId); const points=loans.reduce((s,l)=>s+(db.books.find(b=>b.id===l.bookId)?.point||0),0); return {bookCount:loans.length, points, level:level(points), specialBookIds:[...new Set(loans.map(l=>l.bookId).filter(id=>db.books.find(b=>b.id===id)?.isSpecial))]}; }
function eligible(db,userId,card){ const st=userStats(db,userId); const hasSpecial=(card.requiredSpecialBookIds||[]).every(id=>st.specialBookIds.includes(id)); return {ok: st.bookCount>=card.requiredBooks && st.points>=card.requiredPoints && st.level>=card.requiredLevel && hasSpecial, st, missingBooks:Math.max(0,card.requiredBooks-st.bookCount), missingPoints:Math.max(0,card.requiredPoints-st.points), missingLevel:Math.max(0,card.requiredLevel-st.level), missingSpecial:(card.requiredSpecialBookIds||[]).filter(id=>!st.specialBookIds.includes(id))}; }
function recalcAll(db){ db.users.filter(u=>u.role==='USER').forEach(u=>{ const st=userStats(db,u.id); u.points=st.points; u.level=st.level; }); db.cards.filter(c=>c.status==='approved').forEach(c=>{ db.users.filter(u=>u.role==='USER').forEach(u=>{ if(eligible(db,u.id,c).ok && !db.collections.some(x=>x.userId===u.id&&x.cardId===c.id)){ db.collections.push({id:nanoid(8),userId:u.id,cardId:c.id,createdAt:new Date().toISOString()}); db.notifications.push({id:nanoid(8),userId:u.id,text:`${c.title} kartı açıldı!`,createdAt:new Date().toISOString()}); } }); }); }
function requireLogin(req,res,next){ if(!req.session.userId) return res.redirect('/login'); next(); }
function requireRole(...roles){ return (req,res,next)=>{ const db=load(); const u=db.users.find(x=>x.id===req.session.userId); if(!u||!roles.includes(u.role)) return res.status(403).send('Yetkisiz erişim'); req.user=u; req.db=db; next(); }; }
app.use((req,res,next)=>{ const db=load(); const me=db.users.find(u=>u.id===req.session.userId); res.locals.me=me; res.locals.db=db; next(); });

app.get('/',(req,res)=>{ const db=load(); recalcAll(db); save(db); res.render('home',{db}); });
app.get('/login',(req,res)=>res.render('login',{error:null}));
app.post('/login',(req,res)=>{ const db=load(); const u=db.users.find(x=>x.email===req.body.email); if(!u||!bcrypt.compareSync(req.body.password,u.password)) return res.render('login',{error:'Email veya şifre hatalı'}); req.session.userId=u.id; res.redirect('/dashboard'); });
app.get('/logout',(req,res)=>req.session.destroy(()=>res.redirect('/')));
app.get('/dashboard',requireLogin,(req,res)=>{ const db=load(); const u=db.users.find(x=>x.id===req.session.userId); if(u.role==='SUPER_ADMIN') return res.redirect('/admin'); if(u.role==='IL_ADMIN') return res.redirect('/il-admin'); if(u.role==='LIBRARY_ADMIN') return res.redirect('/library-admin'); res.redirect('/user-panel'); });
app.get('/cards',(req,res)=>{ const db=load(); res.render('cards',{db,user:null}); });
app.get('/leaderboard',(req,res)=>{ const db=load(); recalcAll(db); save(db); const users=db.users.filter(u=>u.role==='USER').sort((a,b)=>b.points-a.points); res.render('leaderboard',{db,users}); });
app.get('/library/:slug',(req,res)=>{ const db=load(); const lib=db.libraries.find(l=>l.slug===req.params.slug); if(!lib) return res.status(404).send('Kütüphane bulunamadı'); res.render('library',{db,lib}); });
app.get('/presentation',(req,res)=>res.render('presentation',{db:load()}));
app.get('/map',(req,res)=>res.render('map',{db:load()}));
app.get('/tasks',(req,res)=>res.render('tasks',{db:load()}));

app.get('/user-panel', requireRole('USER'), (req,res)=>{ const db=req.db; recalcAll(db); save(db); const u=db.users.find(x=>x.id===req.user.id); res.render('user-panel',{db,user:u,eligible}); });

app.get('/library-admin', requireRole('LIBRARY_ADMIN'), (req,res)=>{ const db=req.db; const lib=db.libraries.find(l=>l.id===req.user.libraryId); res.render('library-admin',{db,lib,msg:req.query.msg}); });
app.post('/library-admin/profile', requireRole('LIBRARY_ADMIN'), (req,res)=>{ const db=req.db; const lib=db.libraries.find(l=>l.id===req.user.libraryId); lib.about=req.body.about; lib.banner=req.body.banner; save(db); res.redirect('/library-admin?msg=Kütüphane sayfası güncellendi'); });
app.get('/library-admin/books', requireRole('LIBRARY_ADMIN'), (req,res)=>{ const db=req.db; const lib=db.libraries.find(l=>l.id===req.user.libraryId); res.render('library-books',{db,lib}); });
app.post('/library-admin/books/add', requireRole('LIBRARY_ADMIN'), (req,res)=>{ const db=req.db; db.books.push({id:nanoid(8),libraryId:req.user.libraryId,title:req.body.title,author:req.body.author,category:req.body.category,point:Number(req.body.point||10),isSpecial:req.body.isSpecial==='on',description:req.body.description||''}); save(db); res.redirect('/library-admin/books'); });
app.get('/library-admin/loan', requireRole('LIBRARY_ADMIN'), (req,res)=>{ const db=req.db; const lib=db.libraries.find(l=>l.id===req.user.libraryId); res.render('loan',{db,lib,result:null,error:null}); });
app.post('/library-admin/loan', requireRole('LIBRARY_ADMIN'), (req,res)=>{ const db=req.db; const lib=db.libraries.find(l=>l.id===req.user.libraryId); const user=db.users.find(u=>u.tc===req.body.tc&&u.role==='USER'); if(!user) return res.render('loan',{db,lib,result:null,error:'Bu TC ile kullanıcı bulunamadı'}); const book=db.books.find(b=>b.id===req.body.bookId&&b.libraryId===req.user.libraryId); if(!book) return res.render('loan',{db,lib,result:null,error:'Kitap bulunamadı'}); const loan={id:nanoid(8), userId:user.id, libraryId:req.user.libraryId, bookId:book.id, createdAt:new Date().toISOString(), qr:'QR-'+nanoid(10)}; db.loans.push(loan); db.notifications.push({id:nanoid(8),userId:user.id,text:`${lib.name}: ${book.title} ödünç işlendi. +${book.point} puan`,createdAt:new Date().toISOString()}); recalcAll(db); save(db); res.render('loan',{db,lib,result:{user,book,loan},error:null}); });
app.get('/library-admin/card-suggestions', requireRole('LIBRARY_ADMIN'), (req,res)=>{ const db=req.db; const lib=db.libraries.find(l=>l.id===req.user.libraryId); res.render('suggestions',{db,lib}); });
app.post('/library-admin/card-suggestions/add', requireRole('LIBRARY_ADMIN'), (req,res)=>{ const db=req.db; const lib=db.libraries.find(l=>l.id===req.user.libraryId); db.cardSuggestions.push({id:nanoid(8),libraryId:lib.id,title:req.body.title,rarity:req.body.rarity,element:req.body.element,requiredBooks:Number(req.body.requiredBooks),requiredPoints:Number(req.body.requiredPoints),requiredLevel:Number(req.body.requiredLevel),requiredSpecialBookIds:Array.isArray(req.body.requiredSpecialBookIds)?req.body.requiredSpecialBookIds:(req.body.requiredSpecialBookIds?[req.body.requiredSpecialBookIds]:[]),attack:Number(req.body.attack||50),defense:Number(req.body.defense||50),lore:req.body.lore,icon:req.body.icon||'✨',theme:req.body.theme||'royal',status:'pending',createdAt:new Date().toISOString()}); save(db); res.redirect('/library-admin/card-suggestions'); });

app.get('/il-admin', requireRole('IL_ADMIN'), (req,res)=>res.render('il-admin',{db:req.db}));
app.get('/admin', requireRole('SUPER_ADMIN'), (req,res)=>res.render('admin',{db:req.db}));
app.post('/admin/card-suggestions/:id/approve', requireRole('SUPER_ADMIN'), (req,res)=>{ const db=req.db; const s=db.cardSuggestions.find(x=>x.id===req.params.id); if(s){ const lib=db.libraries.find(l=>l.id===s.libraryId); const duplicate=db.cards.some(c=>c.city===lib.city && c.title.toLowerCase()===s.title.toLowerCase()); if(!duplicate){ db.cards.push({id:nanoid(8),libraryId:s.libraryId,title:s.title,city:lib.city,district:lib.district,rarity:s.rarity,element:s.element,requiredBooks:s.requiredBooks,requiredPoints:s.requiredPoints,requiredLevel:s.requiredLevel,requiredSpecialBookIds:s.requiredSpecialBookIds,power:s.attack+s.defense,attack:s.attack,defense:s.defense,lore:s.lore,theme:s.theme,icon:s.icon,status:'approved'}); s.status='approved'; } else { s.status='rejected'; s.note='Aynı il içinde aynı kart adı var.'; } } recalcAll(db); save(db); res.redirect('/admin'); });
app.post('/admin/card-suggestions/:id/reject', requireRole('SUPER_ADMIN'), (req,res)=>{ const db=req.db; const s=db.cardSuggestions.find(x=>x.id===req.params.id); if(s) s.status='rejected'; save(db); res.redirect('/admin'); });
app.post('/trade/mock', requireLogin, (req,res)=>res.redirect('/user-panel'));

app.get('/reports',(req,res)=>{ const db=load(); recalcAll(db); save(db); res.render('reports',{db}); });
app.get('/privacy',(req,res)=>res.render('privacy',{db:load()}));
app.get('/integration',(req,res)=>res.render('integration',{db:load()}));
app.get('/trades', requireRole('USER'), (req,res)=>res.render('trades',{db:req.db}));
app.post('/trades/create', requireRole('USER'), (req,res)=>{ const db=req.db; const card=db.cards.find(c=>c.id===req.body.cardId); const owns=db.collections.some(c=>c.userId===req.user.id && c.cardId===req.body.cardId); if(card&&owns){ db.trades=db.trades||[]; db.trades.push({id:nanoid(8),userId:req.user.id,cardId:card.id,status:['Legendary','Mythic'].includes(card.rarity)?'admin_onayi_bekliyor':'aktif',createdAt:new Date().toISOString()}); db.notifications.push({id:nanoid(8),userId:req.user.id,text:`${card.title} takasa açıldı.`,createdAt:new Date().toISOString()}); save(db); } res.redirect('/trades'); });

ensureDb();
app.listen(PORT,()=>console.log('Library Legends çalışıyor: http://localhost:'+PORT));
