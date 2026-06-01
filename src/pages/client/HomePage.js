import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { booksAPI, categoriesAPI } from '../../utils/api';
import { formatCurrency } from '../../utils/helpers';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../../components/BrandLogo';

const ACCENTS = ['#D6A84F','#C89534','#B98A2F','#F2C66D','#8A6A28','#D6A84F','#C89534','#F2C66D'];

function CategoryIcon({ type, color }) {
  const c = { width:42, height:42, viewBox:'0 0 24 24', fill:'none', stroke:color||'#0B1026', strokeWidth:1.65, strokeLinecap:'round', strokeLinejoin:'round' };
  const icons = {
    literature:<svg {...c}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z"/><path d="M8 6h8"/><path d="M8 10h6"/></svg>,
    economy:<svg {...c}><path d="M3 21h18"/><path d="M7 17V9"/><path d="M12 17V5"/><path d="M17 17v-7"/></svg>,
    psychology:<svg {...c}><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 3"/></svg>,
    history:<svg {...c}><path d="M3 21h18"/><path d="M5 21V10"/><path d="M19 21V10"/><path d="M12 3 3 8h18l-9-5Z"/></svg>,
    technology:<svg {...c}><rect x="4" y="5" width="16" height="11" rx="2"/><path d="M8 21h8"/><path d="M12 16v5"/></svg>,
    children:<svg {...c}><circle cx="12" cy="8" r="3"/><path d="M6.5 21a5.5 5.5 0 0 1 11 0"/></svg>,
    philosophy:<svg {...c}><path d="M12 21s-6-4-6-10a6 6 0 1 1 12 0c0 6-6 10-6 10Z"/><path d="M12 7v4l2.5 2"/></svg>,
    music:<svg {...c}><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>,
    health:<svg {...c}><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/></svg>,
    food:<svg {...c}><path d="M4 10h16"/><path d="M6 10a6 6 0 0 1 12 0"/><path d="M5 14h14"/></svg>,
    manga:<svg {...c}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z"/><path d="M8 7h8"/><path d="M8 11h8"/></svg>,
    language:<svg {...c}><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15 15 0 0 1 0 18"/></svg>,
  };
  return icons[type]||icons.literature;
}

function FeatureIcon({ type }) {
  const color='#D6A84F';
  const c={width:46,height:46,viewBox:'0 0 24 24',fill:'none',stroke:color,strokeWidth:1.75,strokeLinecap:'round',strokeLinejoin:'round'};
  const icons={
    delivery:<svg {...c}><path d="M3 7h11v10H3z"/><path d="M14 10h3l3 3v4h-6"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>,
    original:<svg {...c}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z"/><path d="m9 10 2 2 4-4"/></svg>,
    return:<svg {...c}><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v6h6"/></svg>,
  };
  return icons[type];
}



function LineIcon({ type, size=22, color='currentColor' }) {
  const c={width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:color,strokeWidth:1.9,strokeLinecap:'round',strokeLinejoin:'round'};
  const icons={
    book:<svg {...c}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z"/><path d="M8 6h8"/><path d="M8 10h6"/></svg>,
    truck:<svg {...c}><path d="M3 7h11v10H3z"/><path d="M14 10h3l3 3v4h-6"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>,
    graduate:<svg {...c}><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/><path d="M22 10v6"/></svg>,
    star:<svg {...c}><path d="m12 2 2.9 6 6.6.9-4.8 4.7 1.1 6.6L12 17l-5.8 3.2 1.1-6.6-4.8-4.7 6.6-.9L12 2Z"/></svg>,
    users:<svg {...c}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    search:<svg {...c}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>,
    spark:<svg {...c}><path d="M13 2 4 14h7l-1 8 10-13h-7l0-7Z"/></svg>,
    cart:<svg {...c}><path d="M6 6h15l-2 8H8L6 6Z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>,
    pen:<svg {...c}><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"/></svg>,
    fire:<svg {...c}><path d="M8.5 14.5A4.5 4.5 0 0 0 17 12c0-4-4-6-4-10-2 2-3 4-3 6-1.5-.6-2-2-2-2s-3 2.2-3 6a7 7 0 0 0 14 0"/></svg>
  };
  return icons[type]||icons.book;
}

function BookCard({ book, onAddCart, idx=0 }) {
  const stars='★'.repeat(Math.round(book.rating||0))+'☆'.repeat(5-Math.round(book.rating||0));
  const ac=ACCENTS[idx%ACCENTS.length];
  return (
    <div style={{background:'#FFFFFF',borderRadius:16,overflow:'hidden',boxShadow:'0 2px 14px rgba(26,10,46,0.08)',border:'1px solid #E7DDCB',transition:'transform .22s,box-shadow .22s,border-color .22s',cursor:'pointer',position:'relative'}}
      onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-6px)';e.currentTarget.style.boxShadow='0 16px 40px rgba(26,10,46,0.16)';e.currentTarget.style.borderColor=ac+'66';}}
      onMouseLeave={e=>{e.currentTarget.style.transform='';e.currentTarget.style.boxShadow='0 2px 14px rgba(26,10,46,0.08)';e.currentTarget.style.borderColor='#E7DDCB';}}>
      <div style={{height:4,background:`linear-gradient(90deg,${ac},${ac}99)`}}/>
      <div style={{position:'relative',overflow:'hidden'}}>
        <img src={book.image} alt={book.title} style={{width:'100%',height:210,objectFit:'cover',background:'#EFE6D6',display:'block',transition:'transform .3s'}}
          onMouseEnter={e=>e.currentTarget.style.transform='scale(1.05)'}
          onMouseLeave={e=>e.currentTarget.style.transform=''}
          onError={e=>{e.target.onerror=null;e.target.src=`https://picsum.photos/seed/${book.id}/300/220`;}}/>
        <div style={{position:'absolute',top:10,right:10,background:ac,color:'#fff',fontSize:'0.65rem',fontWeight:700,padding:'3px 8px',borderRadius:20,boxShadow:`0 2px 8px ${ac}66`}}>★ {book.rating}</div>
      </div>
      <div style={{padding:'14px 16px'}}>
        <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:'1rem',fontWeight:600,color:'#0B1026',marginBottom:4,lineHeight:1.3,display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden'}}>{book.title}</h3>
        <p style={{fontSize:'0.8rem',color:'#6B7280',marginBottom:10,display:'flex',alignItems:'center',gap:6}}><LineIcon type="pen" size={14} color={ac}/> {book.author}</p>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12}}>
          <span style={{fontSize:'1.08rem',fontWeight:800,color:ac}}>{formatCurrency(book.price)}</span>
          <span style={{color:'#f59e0b',fontSize:'0.78rem',letterSpacing:1}}>{stars}</span>
        </div>
        <div style={{display:'flex',gap:6}}>
          <Link to={`/books/${book.id}`} style={{flex:1,padding:'9px',background:'#0B1026',color:'#F2C66D',border:'none',borderRadius:8,fontSize:'0.78rem',fontWeight:700,cursor:'pointer',textDecoration:'none',textAlign:'center'}}>Chi tiết</Link>
          {onAddCart&&<button style={{flex:1,padding:'9px',background:'linear-gradient(135deg,#D6A84F,#F2C66D)',color:'#0B1026',border:'none',borderRadius:8,fontSize:'0.78rem',fontWeight:800,cursor:'pointer',boxShadow:'0 3px 10px rgba(214,168,79,0.32)',display:'inline-flex',alignItems:'center',justifyContent:'center',gap:6}} onClick={()=>onAddCart(book)}><LineIcon type="cart" size={15} color="#0B1026"/> Thêm</button>}
        </div>
      </div>
    </div>
  );
}

const CAT_STYLES=[
  {icon:'literature',color:'#5b4bb2',bg:'linear-gradient(135deg,#f5f1ff,#FFFFFF)'},
  {icon:'economy',color:'#c98721',bg:'linear-gradient(135deg,#fff7e8,#FFFFFF)'},
  {icon:'psychology',color:'#c84d7f',bg:'linear-gradient(135deg,#fff0f4,#fffafa)'},
  {icon:'history',color:'#3f7a45',bg:'linear-gradient(135deg,#f0faef,#fbfff9)'},
  {icon:'technology',color:'#356aa8',bg:'linear-gradient(135deg,#eef6ff,#fbfdff)'},
  {icon:'children',color:'#c26b28',bg:'linear-gradient(135deg,#fff3e8,#fffaf5)'},
  {icon:'philosophy',color:'#6652b5',bg:'linear-gradient(135deg,#f7f3ff,#FFFFFF)'},
  {icon:'music',color:'#b64b75',bg:'linear-gradient(135deg,#fff1f5,#fffafa)'},
  {icon:'health',color:'#168a9a',bg:'linear-gradient(135deg,#eefcff,#fbffff)'},
  {icon:'food',color:'#c99028',bg:'linear-gradient(135deg,#fff8e7,#fffdf8)'},
  {icon:'manga',color:'#b45f3c',bg:'linear-gradient(135deg,#fff2ec,#fffaf7)'},
  {icon:'language',color:'#394ea0',bg:'linear-gradient(135deg,#f0f3ff,#fbfcff)'},
];

export default function HomePage() {
  const [books,setBooks]=useState([]);
  const [categories,setCategories]=useState([]);
  const [heroSlide,setHeroSlide]=useState(1);
  const {addItem}=useCart();
  const toast=useToast();
  const {user}=useAuth();

  useEffect(()=>{
    booksAPI.getAll().then(r=>setBooks(r.data));
    categoriesAPI.getAll().then(r=>setCategories(r.data));
  },[]);

  useEffect(()=>{
    const t=setInterval(()=>setHeroSlide(s=>(s+1)%3),4000);
    return ()=>clearInterval(t);
  },[]);

  const handleAddCart=async(book)=>{
    if(!user){toast.error('Vui lòng đăng nhập để mua hàng!');return;}
    await addItem(book,1);
    toast.success(`Đã thêm "${book.title}" vào giỏ hàng!`);
  };

  const heroSlides=[
    {bg:'https://picsum.photos/seed/hero3read/1400/600',title:'Đọc sách —',highlight:'mở ra thế giới',sub:'Từ tiểu thuyết lãng mạn đến sách kỹ năng sống, chúng tôi có tất cả cho bạn.'},
    {bg:'https://picsum.photos/seed/hero2lib/1400/600',title:'Thiên đường sách của',highlight:'bạn',sub:'Khám phá hàng ngàn đầu sách chất lượng. Từ văn học kinh điển đến kiến thức hiện đại.'},
    {bg:'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1600&q=80',title:'Tri thức là',highlight:'sức mạnh',sub:'Mỗi cuốn sách là một hành trình mới. Hãy để HavenBook đồng hành cùng bạn.'},
  ];
  const features=[
    {type:'delivery',title:'Giao hàng nhanh',desc:'Giao hàng toàn quốc trong 2–5 ngày làm việc',accent:'#D6A84F'},
    {type:'original',title:'Sách chính hãng',desc:'100% sách có nguồn gốc rõ ràng, chất lượng đảm bảo',accent:'#0B1026'},
    {type:'return',title:'Đổi trả dễ dàng',desc:'Đổi trả trong 7 ngày nếu sách bị lỗi hoặc hư hỏng',accent:'#C89534'},
  ];
  const slide=heroSlides[heroSlide];

  return (
    <div>
      {/* HERO */}
      <section style={{position:'relative',minHeight:'500px',overflow:'hidden',background:'#0B1026'}}>
        {heroSlides.map((s,i)=>(
          <div key={i} style={{position:'absolute',inset:0,backgroundImage:`url(${s.bg})`,backgroundSize:'cover',backgroundPosition:'center',opacity:i===heroSlide?1:0,transition:'opacity 1s ease'}}/>
        ))}
        <div style={{position:'absolute',inset:0,background:'linear-gradient(90deg,rgba(5,8,22,0.88) 0%,rgba(11,16,38,0.62) 48%,rgba(5,8,22,0.70) 100%)'}}/>
        <div style={{position:'absolute',inset:0,background:'linear-gradient(135deg,rgba(214,168,79,0.20) 0%,transparent 48%,rgba(11,16,38,0.30) 100%)'}}/>
        <div style={{position:'relative',height:'100%',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',textAlign:'center',padding:'0 44px',maxWidth:1240,margin:'0 auto'}}>
          <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:'clamp(2rem,5vw,3.2rem)',color:'#F7F3EA',marginBottom:16,lineHeight:1.2}}>
            {slide.title} <span style={{background:'linear-gradient(135deg,#F2C66D,#D6A84F)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>{slide.highlight}</span>
          </h1>
          <p style={{color:'rgba(250,246,240,0.82)',fontSize:'1.05rem',maxWidth:720,margin:'0 auto 32px',lineHeight:1.7}}>{slide.sub}</p>
          <div style={{display:'flex',gap:14,flexWrap:'wrap',justifyContent:'center',marginBottom:20}}>
            <Link to="/books" style={{padding:'13px 32px',background:'linear-gradient(135deg,#D6A84F,#F2C66D)',color:'#0B1026',borderRadius:10,fontWeight:700,fontSize:'1rem',textDecoration:'none',boxShadow:'0 4px 20px rgba(201,147,58,0.5)'}}><span style={{display:'inline-flex',alignItems:'center',gap:8}}><LineIcon type="search" size={18} color="#0B1026"/> Khám phá ngay</span></Link>
            {!user&&<Link to="/register" style={{padding:'13px 32px',background:'rgba(11,16,38,0.42)',border:'1px solid rgba(242,198,109,0.42)',color:'#fff',border:'none',borderRadius:10,fontWeight:700,fontSize:'1rem',textDecoration:'none',boxShadow:'0 4px 20px rgba(11,16,38,0.28)'}}><span style={{display:'inline-flex',alignItems:'center',gap:8}}><LineIcon type="spark" size={18} color="#fff"/> Đăng ký miễn phí</span></Link>}
          </div>
          <div style={{position:'absolute',bottom:-16,display:'flex',gap:8}}>
               {heroSlides.map((_,i)=>(
            <button
                key={i}
                onClick={()=>setHeroSlide(i)}
                style={{
                  width:i===heroSlide?24:8,
                  height:8,
                  borderRadius:4,
                  background:i===heroSlide?'#F2C66D':'rgba(255,255,255,0.4)',
                  border:'none',
                  cursor:'pointer',
                  transition:'all .3s'
      }}
    />
  ))}
</div>
        </div>
      </section>

      {/* STATS */}
      <section style={{background:'#F7F3EA',padding:'28px 24px 32px'}}>
        <div style={{maxWidth:1120,margin:'0 auto',position:'relative',zIndex:3,display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',background:'#FFFFFF',border:'1px solid #E7DDCB',borderRadius:16,boxShadow:'0 14px 34px rgba(11,16,38,0.10)',overflow:'hidden'}}>
          {[
            {v:'1,000+',l:'Đầu sách',type:'book',desc:'Kho sách phong phú'},
            {v:'50K+',l:'Khách hàng',type:'users',desc:'Đã tin tưởng và lựa chọn'},
            {v:'4.8',l:'Đánh giá',type:'star',desc:'Đánh giá tích cực từ khách hàng'},
            {v:'Free',l:'Ship từ 299K',type:'truck',desc:'Miễn phí vận chuyển cho đơn từ 299K'},
          ].map((s,i)=>(
            <div key={s.l} style={{display:'flex',alignItems:'center',gap:18,padding:'26px 30px',borderRight:i<3?'1px solid #EFE6D6':'none',background:'#FFFFFF'}}>
              <div style={{width:58,height:58,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',background:'#FFF5DC',border:'1px solid #EAD39A',color:'#D6A84F',flexShrink:0}}><LineIcon type={s.type} size={30} color="#D6A84F"/></div>
              <div>
                <div style={{fontSize:'1.35rem',fontWeight:900,color:'#D6A84F',lineHeight:1}}>{s.v}</div>
                <div style={{fontSize:'0.9rem',color:'#0B1026',fontWeight:800,marginTop:4}}>{s.l}</div>
                <div style={{fontSize:'0.76rem',color:'#6B7280',lineHeight:1.45,marginTop:4}}>{s.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ƯU ĐÃI HỌC SINH */}
      <section style={{background:'#F7F3EA',padding:'8px 24px 32px',overflow:'hidden'}}>
        <div style={{maxWidth:1240,margin:'0 auto',borderRadius:16,overflow:'hidden',display:'grid',gridTemplateColumns:'0.9fr 1.3fr',alignItems:'stretch',minHeight:255,background:'#f6ede4',boxShadow:'0 8px 30px rgba(26,10,46,0.08)'}}>
          <div style={{padding:'36px 36px 34px',display:'flex',flexDirection:'column',justifyContent:'center',position:'relative',zIndex:2}}>
            <div style={{display:'inline-flex',alignItems:'center',gap:8,background:'rgba(11,16,38,0.42)',border:'1px solid rgba(242,198,109,0.42)',borderRadius:18,padding:'7px 14px',marginBottom:16,width:'fit-content',boxShadow:'0 4px 14px rgba(11,16,38,0.25)'}}>
              <LineIcon type="graduate" size={18} color="#fff"/>
              <span style={{color:'#fff',fontSize:'0.78rem',fontWeight:700,textTransform:'uppercase',letterSpacing:1}}>Ưu đãi đặc biệt</span>
            </div>
            <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:'clamp(1.45rem,3vw,2.2rem)',color:'#0B1026',marginBottom:12,lineHeight:1.22}}>
              Học sinh • Sinh viên<br/><span style={{background:'linear-gradient(135deg,#D6A84F,#F2C66D)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>Giảm ngay 10%</span>
            </h2>
            <p style={{color:'#3f3150',fontSize:'0.93rem',lineHeight:1.65,marginBottom:22}}>Havenbook đồng hành cùng hành trình học tập của bạn.<br/>Chỉ cần chọn ưu đãi khi thanh toán — không cần chứng minh.</p>
            <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
              <Link to="/books" style={{padding:'10px 26px',background:'linear-gradient(135deg,#D6A84F,#F2C66D)',color:'#0B1026',borderRadius:8,fontWeight:700,textDecoration:'none',fontSize:'0.9rem',boxShadow:'0 3px 10px rgba(201,147,58,0.35)'}}>Mua sách ngay</Link>
              {!user&&<Link to="/register" style={{padding:'10px 26px',background:'rgba(11,16,38,0.42)',border:'1px solid rgba(242,198,109,0.42)',color:'#fff',border:'none',borderRadius:8,fontWeight:700,textDecoration:'none',fontSize:'0.9rem',boxShadow:'0 3px 10px rgba(102,126,234,0.35)'}}>Đăng ký tài khoản</Link>}
            </div>
          </div>
          <div style={{position:'relative',overflow:'hidden',minHeight:255,background:'#f6ede4'}}>
            <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1600&auto=format&fit=crop" alt="SV"
              style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'center',opacity:0.88,filter:'saturate(0.9) brightness(1.05)'}}/>
            <div style={{position:'absolute',inset:0,background:'linear-gradient(to right, #f6ede4 0%, rgba(246,237,228,0.72) 10%, rgba(246,237,228,0.06) 38%, rgba(246,237,228,0.10) 100%)'}}/>
            <div style={{position:'absolute',top:'50%',right:54,transform:'translateY(-50%)',background:'linear-gradient(135deg,#0B1026,#D6A84F)',borderRadius:'50%',width:112,height:112,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',boxShadow:'0 8px 32px rgba(201,147,58,0.35)'}}>
              <span style={{fontSize:'1.85rem',fontWeight:900,color:'#fff',lineHeight:1}}>10%</span>
              <span style={{fontSize:'0.7rem',color:'rgba(255,255,255,0.95)',fontWeight:700}}>GIẢM GIÁ</span>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section style={{padding:'64px 24px',background:'linear-gradient(180deg,#F7F3EA,#F2ECDF)'}}>
        <div style={{maxWidth:1240,margin:'0 auto'}}>
          <div style={{textAlign:'center',marginBottom:36}}>
            <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:'clamp(1.45rem,3vw,2rem)',color:'#0B1026',marginBottom:8}}>Tại sao chọn Havenbook?</h2>
            <p style={{color:'#8b7a9c'}}>Trải nghiệm mua sách tin cậy, chỉn chu và dễ dàng hơn</p>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:22}}>
            {features.map(f=>(
              <div key={f.title} style={{position:'relative',overflow:'hidden',borderRadius:18,background:'#FFFFFF',border:'1px solid #e7dccd',boxShadow:'0 10px 30px rgba(26,10,46,0.07)',minHeight:210,padding:'34px 28px',textAlign:'center',transition:'transform .2s,box-shadow .2s'}}
                onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-4px)';e.currentTarget.style.boxShadow=`0 20px 44px ${f.accent}30`;}}
                onMouseLeave={e=>{e.currentTarget.style.transform='';e.currentTarget.style.boxShadow='0 10px 30px rgba(26,10,46,0.07)';}}>
                <div style={{position:'absolute',inset:'0 0 auto 0',height:5,background:`linear-gradient(90deg,${f.accent},${f.accent}88)`}}/>
                <div style={{position:'absolute',inset:0,opacity:.06,background:`radial-gradient(circle at 50% 0%,${f.accent},transparent 55%)`}}/>
                <div style={{position:'relative'}}>
                  <div style={{width:86,height:86,margin:'0 auto 18px',borderRadius:'50%',background:'linear-gradient(135deg,#FFFFFF,#F7F3EA)',border:`2px solid ${f.accent}44`,display:'flex',alignItems:'center',justifyContent:'center',boxShadow:`0 8px 24px ${f.accent}22`}}>
                    <FeatureIcon type={f.type}/>
                  </div>
                  <h3 style={{fontSize:'1.18rem',color:'#0B1026',marginBottom:10,fontWeight:800}}>{f.title}</h3>
                  <div style={{width:42,height:3,borderRadius:4,background:`linear-gradient(90deg,${f.accent},${f.accent}88)`,margin:'0 auto 14px'}}/>
                  <p style={{color:'#6f607d',fontSize:'0.92rem',lineHeight:1.65,margin:0}}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section style={{padding:'0 24px 64px',maxWidth:1240,margin:'0 auto'}}>
        <div style={{display:'flex',alignItems:'flex-end',justifyContent:'space-between',marginBottom:30,gap:18}}>
          <div>
            <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:'clamp(1.55rem,3vw,2.15rem)',color:'#0B1026',marginBottom:6}}>Khám phá theo danh mục</h2>
            <p style={{color:'#8b7a9c',margin:0}}>Tìm cuốn sách phù hợp với sở thích của bạn</p>
          </div>
          <Link to="/categories" style={{color:'#D6A84F',fontWeight:700,textDecoration:'none',fontSize:'0.92rem',whiteSpace:'nowrap'}}>Xem tất cả →</Link>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))',gap:18}}>
          {categories.map((cat,i)=>{
            const s=CAT_STYLES[i%CAT_STYLES.length];
            return (
              <Link key={cat.id} to={`/books?categoryId=${cat.id}`} style={{position:'relative',borderRadius:16,overflow:'hidden',minHeight:142,textDecoration:'none',display:'flex',alignItems:'center',justifyContent:'center',background:s.bg,border:`1px solid ${s.color}22`,boxShadow:'0 8px 24px rgba(26,10,46,0.06)',transition:'transform .2s,box-shadow .2s,border-color .2s'}}
                onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-4px)';e.currentTarget.style.boxShadow=`0 14px 34px ${s.color}30`;e.currentTarget.style.borderColor=`${s.color}55`;}}
                onMouseLeave={e=>{e.currentTarget.style.transform='';e.currentTarget.style.boxShadow='0 8px 24px rgba(26,10,46,0.06)';e.currentTarget.style.borderColor=`${s.color}22`;}}>
                <div style={{position:'absolute',inset:'0 0 auto 0',height:3,background:`linear-gradient(90deg,${s.color},${s.color}66)`}}/>
                <div style={{position:'absolute',right:-22,top:-22,width:92,height:92,borderRadius:'50%',background:`${s.color}0F`}}/>
                <div style={{position:'relative',display:'flex',flexDirection:'column',alignItems:'center',gap:12,padding:18,textAlign:'center'}}>
                  <div style={{width:74,height:74,borderRadius:'50%',background:'rgba(255,255,255,.68)',border:`1px solid ${s.color}30`,display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 8px 20px rgba(26,10,46,.07)'}}>
                    <CategoryIcon type={s.icon} color={s.color}/>
                  </div>
                  <div style={{color:'#15132a',fontWeight:800,fontSize:'0.96rem',lineHeight:1.35}}>{cat.name}</div>
                  <div style={{width:42,height:3,borderRadius:4,background:s.color}}/>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED BOOKS */}
      <section style={{padding:'0 24px 64px',maxWidth:1240,margin:'0 auto'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:32}}>
          <div>
            <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:'1.8rem',color:'#0B1026',marginBottom:4}}>Sách nổi bật</h2>
            <p style={{color:'#6B7280'}}>Được độc giả yêu thích nhất</p>
          </div>
          <Link to="/books?sort=rating" style={{padding:'8px 18px',background:'linear-gradient(135deg,#0B1026,#151A33)',color:'#F2C66D',fontWeight:600,textDecoration:'none',fontSize:'0.88rem',borderRadius:8}}>Xem tất cả →</Link>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:20}}>
          {books.map((b,i)=><BookCard key={b.id} book={b} idx={i} onAddCart={user?.role!=='admin'?handleAddCart:null}/>)}
        </div>
      </section>

      {/* BANNER */}
      <section style={{position:'relative',overflow:'hidden',margin:'0 0 64px'}}>
        <img src="https://picsum.photos/seed/readbanner/1400/400" alt="Banner" style={{width:'100%',height:280,objectFit:'cover',objectPosition:'center 30%'}}/>
        <div style={{position:'absolute',inset:0,background:'linear-gradient(135deg,rgba(26,10,46,0.82),rgba(11,16,38,0.62))',display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',textAlign:'center',padding:'0 24px'}}>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:'clamp(1.4rem,3vw,2rem)',color:'#F7F3EA',marginBottom:10}}>"Một cuốn sách tốt là người bạn đồng hành tốt nhất"</h2>
          <p style={{color:'rgba(250,246,240,0.7)',marginBottom:24}}>Bắt đầu bộ sưu tập của bạn ngay hôm nay</p>
          <Link to="/books" style={{padding:'12px 30px',background:'linear-gradient(135deg,#D6A84F,#F2C66D)',color:'#0B1026',borderRadius:9,fontWeight:700,textDecoration:'none',boxShadow:'0 4px 16px rgba(201,147,58,0.4)'}}>Mua sách ngay</Link>
        </div>
      </section>

      {/* CTA */}
      {!user&&(
        <section style={{background:'linear-gradient(135deg,#0B1026,#151A33,#0B1026)',padding:'60px 24px',textAlign:'center',position:'relative',overflow:'hidden'}}>
          <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at 30% 50%,rgba(214,168,79,0.13),transparent 60%),radial-gradient(ellipse at 70% 50%,rgba(201,147,58,0.08),transparent 60%)'}}/>
          <div style={{maxWidth:600,margin:'0 auto',position:'relative'}}>
            <BrandLogo size="md" style={{ justifyContent:'center', marginBottom:12 }} />
            <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:'2rem',color:'#F7F3EA',marginBottom:12}}>Bắt đầu hành trình đọc sách</h2>
            <p style={{color:'rgba(250,246,240,0.7)',marginBottom:10}}>Đăng ký miễn phí để trải nghiệm đầy đủ tính năng</p>
            <p style={{color:'#F2C66D',fontWeight:600,marginBottom:28}}>Học sinh/Sinh viên giảm ngay 10% mỗi đơn hàng!</p>
            <div style={{display:'flex',gap:12,justifyContent:'center',flexWrap:'wrap'}}>
              <Link to="/register" style={{padding:'14px 36px',background:'linear-gradient(135deg,#D6A84F,#F2C66D)',color:'#0B1026',borderRadius:10,fontWeight:700,fontSize:'1.05rem',textDecoration:'none',boxShadow:'0 4px 18px rgba(201,147,58,0.4)'}}>Đăng ký ngay →</Link>
              <Link to="/books" style={{padding:'14px 36px',background:'rgba(11,16,38,0.42)',border:'1px solid rgba(242,198,109,0.42)',color:'#fff',borderRadius:10,fontWeight:700,fontSize:'1.05rem',textDecoration:'none',boxShadow:'0 4px 18px rgba(102,126,234,0.4)'}}>Khám phá sách</Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}