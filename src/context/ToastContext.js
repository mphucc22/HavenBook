import React, { createContext, useContext, useState, useCallback } from 'react';

const Ctx = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const add = useCallback((msg, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3000);
  }, []);

  const toast = {
    success: m => add(m, 'success'),
    error:   m => add(m, 'error'),
    info:    m => add(m, 'info'),
  };

  return (
    <Ctx.Provider value={toast}>
      {children}
      <div style={{ position:'fixed', top:20, right:20, zIndex:9999, display:'flex', flexDirection:'column', gap:8 }}>
        {toasts.map(t => (
          <div key={t.id} style={{
            display:'flex', alignItems:'center', gap:10,
            padding:'12px 20px', borderRadius:10, color:'#fff', minWidth:260,
            boxShadow:'0 4px 20px rgba(0,0,0,0.2)',
            background: t.type==='success'?'#16a34a': t.type==='error'?'#dc2626':'#0B1026',
            animation:'slideIn .3s ease'
          }}>
            <span>{t.type==='success'?'✓':t.type==='error'?'✕':'ℹ'}</span>
            <span style={{fontSize:'0.9rem'}}>{t.msg}</span>
          </div>
        ))}
      </div>
      <style>{`@keyframes slideIn{from{transform:translateX(110%);opacity:0}to{transform:translateX(0);opacity:1}}`}</style>
    </Ctx.Provider>
  );
}
export const useToast = () => useContext(Ctx);
