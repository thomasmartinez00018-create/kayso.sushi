
import React, { useState, useEffect } from 'react';
import { MessageCircle, ShoppingBag, ArrowRight } from 'lucide-react';
import { WHATSAPP_NUMBER } from '../constants';
import { trackAndRedirectToWhatsApp } from '../services/trackingService';
import { useCart } from '../contexts/CartContext';

interface FloatingWhatsAppProps {
  onRedirect: (url: string) => void;
}

export const FloatingWhatsApp: React.FC<FloatingWhatsAppProps> = ({ onRedirect }) => {
  const [visible, setVisible] = useState(false);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);
  const { count, subtotal, openDrawer } = useCart();
  const hasCart = count > 0;

  // Se esconde mientras un CTA de la página esté visible (no pisar botones del hero/sucursales/CTA final)
  const [ctaVisible, setCtaVisible] = useState(false);

  // (03-dic-2026) En la primera pantalla del celular el botón con texto tapaba "4,7 en Google, +180 reseñas".
  // Mientras se ve la primera pantalla va solo el círculo con el ícono; al bajar vuelve el texto.
  const [compacto, setCompacto] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 1500);
    const handleScroll = () => {
      if (window.scrollY > 300) setVisible(true);
      setCompacto(window.scrollY < window.innerHeight * 0.6);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    const anchors = document.querySelectorAll('[data-cta-anchor]');
    if (anchors.length === 0) return;
    const shown = new Set<Element>();
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(e => {
          if (e.isIntersecting) shown.add(e.target);
          else shown.delete(e.target);
        });
        setCtaVisible(shown.size > 0);
      },
      { rootMargin: '-55% 0px 0px 0px' }
    );
    anchors.forEach(a => observer.observe(a));
    return () => observer.disconnect();
  }, []);

  const handleWhatsApp = () => {
    const url = trackAndRedirectToWhatsApp(
      'Hola! Estoy mirando los combos en la web. Quiero hacer un pedido. ¿Hacen delivery a mi zona?',
      WHATSAPP_NUMBER,
      { resumen: 'Botón flotante WhatsApp', zona: 'San Miguel/Muñiz/Bella Vista' }
    );
    onRedirect(url);
    setFallbackUrl(url);
  };

  const handleViewCart = () => {
    openDrawer();
  };

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 transition-all duration-500 ${
        visible && (hasCart || !ctaVisible) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      {hasCart ? (
        // CART-AWARE MODE: primary CTA drives to checkout, not to WhatsApp
        <button
          onClick={handleViewCart}
          className="relative flex items-center gap-3 bg-kayso-orange-deep hover:bg-red-700 text-white rounded-full shadow-2xl transition-all duration-200 hover:scale-105 active:scale-95 pl-4 pr-5 py-3"
          style={{ boxShadow: '0 4px 24px rgba(255,34,0,0.5)' }}
          aria-label={`Ver tu pedido — ${count} productos`}
        >
          <span className="absolute inset-0 rounded-full bg-kayso-orange animate-ping opacity-25 pointer-events-none"></span>
          <div className="relative z-10 flex items-center gap-2.5">
            <div className="relative">
              <ShoppingBag size={20} className="flex-shrink-0" />
              <span className="absolute -top-2 -right-2 bg-white text-kayso-orange-deep border-2 border-kayso-orange text-[10px] font-black rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                {count}
              </span>
            </div>
            <div className="flex flex-col items-start leading-tight">
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-90">Tu pedido</span>
              <span className="text-sm font-black whitespace-nowrap">${subtotal.toLocaleString('es-AR')} · Finalizar</span>
            </div>
            <ArrowRight size={16} className="ml-1" />
          </div>
        </button>
      ) : (
        // EMPTY CART: classic WhatsApp CTA
        <button
          onClick={handleWhatsApp}
          className={`relative flex items-center justify-center gap-2.5 bg-[#0B7A3E] hover:bg-[#096632] text-white rounded-full shadow-2xl transition-all duration-200 hover:scale-105 active:scale-95 ${compacto ? 'w-14 h-14' : 'px-5 py-3.5'}`}
          style={{ boxShadow: '0 4px 24px rgba(37,211,102,0.45)' }}
          aria-label="Pedí por WhatsApp"
        >
          <span className="absolute inset-0 rounded-full bg-[#0B7A3E] animate-ping opacity-25 pointer-events-none"></span>
          <MessageCircle size={compacto ? 26 : 20} className="flex-shrink-0 relative z-10" />
          {!compacto && <span className="font-black text-sm whitespace-nowrap relative z-10">Pedí por WhatsApp</span>}
        </button>
      )}

      {fallbackUrl && !hasCart && (
        <a
          href={fallbackUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block text-center text-[10px] text-[#25D366] underline mt-1.5 opacity-80"
        >
          ¿No se abrió? Tocá acá
        </a>
      )}
    </div>
  );
};
