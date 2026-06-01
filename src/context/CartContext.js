import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartAPI } from '../utils/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(null);

  const fetchCart = useCallback(async () => {
    if (!user || user.role === 'admin') { setCart(null); return; }
    try {
      const r = await cartAPI.getByUser(user.id);
      if (r.data.length) setCart(r.data[0]);
      else { const c = await cartAPI.create({ userId: user.id, items: [] }); setCart(c.data); }
    } catch(e) { setCart({ userId: user.id, items: [] }); }
  }, [user]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const save = async (items) => {
    if (!cart) return;
    const updated = { ...cart, items };
    try { if (cart.id) await cartAPI.update(cart.id, updated); } catch(e){}
    setCart(updated);
  };

  const addItem = async (book, qty = 1) => {
    const items = cart ? [...(cart.items||[])] : [];
    const i = items.findIndex(x => x.bookId === book.id);
    if (i >= 0) items[i] = { ...items[i], quantity: items[i].quantity + qty };
    else items.push({ bookId: book.id, title: book.title, author: book.author, price: book.price, image: book.image, quantity: qty });
    await save(items);
  };

  const updateQty = async (bookId, qty) => {
    if (!cart) return;
    await save(cart.items.map(x => x.bookId === bookId ? { ...x, quantity: qty } : x));
  };

  const removeItem = async (bookId) => {
    if (!cart) return;
    await save(cart.items.filter(x => x.bookId !== bookId));
  };

  const clearCart = async () => await save([]);

  const itemCount = cart?.items?.reduce((s,x) => s + x.quantity, 0) ?? 0;
  const total = cart?.items?.reduce((s,x) => s + x.price * x.quantity, 0) ?? 0;

  return (
    <CartContext.Provider value={{ cart, addItem, updateQty, removeItem, clearCart, itemCount, total }}>
      {children}
    </CartContext.Provider>
  );
}
export const useCart = () => useContext(CartContext);
