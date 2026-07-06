/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Clock,
  Sparkles,
  MapPin,
  TrendingUp,
  Leaf,
  CheckCircle,
  Phone,
  User,
  ShoppingBag as BagIcon,
  ChevronRight,
  ClipboardList,
  AlertCircle,
  Check
} from 'lucide-react';
import { Product, CartItem, Order } from './types';
import { CATEGORIES, PRODUCTS } from './data';

const COLOR_MAP: Record<string, { bg: string; text: string; border: string; accentBg: string; lightText: string }> = {
  rose: { bg: 'bg-rose-50/70', text: 'text-rose-750', border: 'border-rose-100', accentBg: 'bg-rose-520', lightText: 'text-rose-600' },
  emerald: { bg: 'bg-emerald-50/70', text: 'text-emerald-750', border: 'border-emerald-100', accentBg: 'bg-emerald-520', lightText: 'text-emerald-600' },
  green: { bg: 'bg-green-50/70', text: 'text-green-750', border: 'border-green-100', accentBg: 'bg-green-520', lightText: 'text-green-600' },
  red: { bg: 'bg-red-50/70', text: 'text-red-750', border: 'border-red-100', accentBg: 'bg-red-520', lightText: 'text-red-600' },
  amber: { bg: 'bg-amber-50/70', text: 'text-amber-750', border: 'border-amber-100', accentBg: 'bg-amber-520', lightText: 'text-amber-600' },
  orange: { bg: 'bg-orange-50/70', text: 'text-orange-750', border: 'border-orange-100', accentBg: 'bg-orange-520', lightText: 'text-orange-600' },
  sky: { bg: 'bg-sky-50/70', text: 'text-sky-750', border: 'border-sky-100', accentBg: 'bg-sky-520', lightText: 'text-sky-600' },
  cyan: { bg: 'bg-cyan-50/70', text: 'text-cyan-750', border: 'border-cyan-100', accentBg: 'bg-cyan-520', lightText: 'text-cyan-600' },
  yellow: { bg: 'bg-yellow-50/70', text: 'text-yellow-750', border: 'border-yellow-100', accentBg: 'bg-yellow-520', lightText: 'text-yellow-600' },
  stone: { bg: 'bg-stone-50/70', text: 'text-stone-750', border: 'border-stone-100', accentBg: 'bg-stone-520', lightText: 'text-stone-600' },
  teal: { bg: 'bg-teal-50/70', text: 'text-teal-750', border: 'border-teal-100', accentBg: 'bg-teal-520', lightText: 'text-teal-600' },
  lime: { bg: 'bg-lime-50/70', text: 'text-lime-800', border: 'border-lime-200', accentBg: 'bg-lime-620', lightText: 'text-lime-700' },
  indigo: { bg: 'bg-indigo-50/70', text: 'text-indigo-750', border: 'border-indigo-100', accentBg: 'bg-indigo-520', lightText: 'text-indigo-600' },
};

export default function App() {
  // Navigation, Search, Category filters
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);

  // Checkout inputs
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [orderType, setOrderType] = useState<'pickup' | 'delivery'>('pickup');
  const [deliveryAddress, setDeliveryAddress] = useState<string>('');
  const [orderNotes, setOrderNotes] = useState<string>('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Placed Order state
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [orderProgressPercent, setOrderProgressPercent] = useState<number>(10);
  const [pastOrders, setPastOrders] = useState<Order[]>([]);
  const [showPastOrdersModal, setShowPastOrdersModal] = useState<boolean>(false);

  // Load past orders from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('zoomfresh_orders');
    if (saved) {
      try {
        setPastOrders(JSON.parse(saved));
      } catch (err) {
        console.error('Error parsing cached orders', err);
      }
    }
  }, []);

  // Simulate active order progression
  useEffect(() => {
    if (!activeOrder) return;

    // Simulate progress updates for delivery/pickup orders
    const interval = setInterval(() => {
      setActiveOrder((prevOrder) => {
        if (!prevOrder) return null;
        
        let nextStatus: Order['status'] = prevOrder.status;
        let percent = 10;

        if (prevOrder.status === 'received') {
          nextStatus = 'preparing';
          percent = 45;
        } else if (prevOrder.status === 'preparing') {
          nextStatus = 'ready';
          percent = 80;
        } else if (prevOrder.status === 'ready') {
          nextStatus = 'completed';
          percent = 100;
        }

        setOrderProgressPercent(percent);

        if (nextStatus !== prevOrder.status) {
          const updatedOrder = { ...prevOrder, status: nextStatus };
          
          // Update order in historical storage too
          setPastOrders((prevPast) => {
            const updatedPast = prevPast.map(o => o.id === prevOrder.id ? updatedOrder : o);
            localStorage.setItem('zoomfresh_orders', JSON.stringify(updatedPast));
            return updatedPast;
          });

          return updatedOrder;
        }
        return prevOrder;
      });
    }, 15000); // changes every 15 seconds for realistic pacing

    return () => clearInterval(interval);
  }, [activeOrder]);

  // Handle category change
  const handleCategorySelect = (id: string) => {
    setSelectedCategory(id);
  };

  // Filter products based on search and category
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            product.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Cart operations
  const addToCart = (product: Product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === productId);
      if (!existing) return prevCart;
      
      if (existing.quantity === 1) {
        return prevCart.filter((item) => item.product.id !== productId);
      }
      
      return prevCart.map((item) =>
        item.product.id === productId ? { ...item, quantity: item.quantity - 1 } : item
      );
    });
  };

  const removeEntireItem = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  const getProductQuantity = (productId: string) => {
    const item = cart.find((i) => i.product.id === productId);
    return item ? item.quantity : 0;
  };

  // Pricing calculations
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }, [cart]);

  const tax = useMemo(() => {
    return subtotal * 0.05; // 5% Grocery Tax
  }, [subtotal]);

  const deliveryFee = useMemo(() => {
    return orderType === 'delivery' ? 200.00 : 0;
  }, [orderType]);

  const total = useMemo(() => {
    return subtotal + tax + deliveryFee;
  }, [subtotal, tax, deliveryFee]);

  // Form submission / Order placement
  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validations
    const errors: Record<string, string> = {};
    if (!customerName.trim()) {
      errors.name = 'Full Name is required';
    }
    if (!customerPhone.trim()) {
      errors.phone = 'Phone Number is required';
    } else if (!/^\+?[\d\s-]{7,15}$/.test(customerPhone.trim())) {
      errors.phone = 'Please provide a valid phone number';
    }
    if (orderType === 'delivery' && !deliveryAddress.trim()) {
      errors.address = 'Delivery address is required for home deliveries';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});

    // Create order object
    const newOrder: Order = {
      id: `ZOOM-${Math.floor(100000 + Math.random() * 900000)}`,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      notes: orderNotes.trim(),
      items: [...cart],
      totalAmount: parseFloat(total.toFixed(2)),
      status: 'received',
      type: orderType,
      address: orderType === 'delivery' ? deliveryAddress.trim() : undefined,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Save order to state and localStorage
    const updatedPast = [newOrder, ...pastOrders];
    setPastOrders(updatedPast);
    localStorage.setItem('zoomfresh_orders', JSON.stringify(updatedPast));

    // Focus on active order screen
    setOrderProgressPercent(15);
    setActiveOrder(newOrder);
    
    // Clear cart details
    setCart([]);
  };

  const handleStartNewOrder = () => {
    setActiveOrder(null);
    setOrderProgressPercent(10);
  };

  const clearPastOrders = () => {
    if (window.confirm('Are you sure you want to clear your order history?')) {
      setPastOrders([]);
      localStorage.removeItem('zoomfresh_orders');
    }
  };

  return (
    <div className="min-h-screen bg-mesh text-slate-805 font-sans antialiased selection:bg-orange-100 selection:text-orange-850">
      {/* Dynamic Promo Ribbon */}
      <div className="bg-slate-900 text-white text-xs px-4 py-2 font-medium flex items-center justify-between shadow-xs border-b-2 border-slate-900">
        <div className="flex items-center gap-1.5 mx-auto">
          <Sparkles className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
          <span>Welcome to <strong className="text-orange-300">ZoomFresh</strong>! Order organic greens, fresh bakes & meats with 15-min instant prep!</span>
        </div>
      </div>

      {/* Main Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b-2 sm:border-b-4 border-slate-900 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
            {/* Logo */}
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="bg-green-500 p-1.5 sm:p-2.5 rounded-xl sm:rounded-2xl vibrant-shadow border-2 border-slate-900 flex items-center justify-center text-white">
                <Leaf className="w-4 h-4 sm:w-5 sm:h-5 fill-current text-white" />
              </div>
              <div>
                <span className="text-base sm:text-2xl font-black tracking-tight text-slate-800">
                  Zoom<span className="text-green-600">Fresh</span>
                </span>
                <p className="text-[8px] sm:text-[9px] text-slate-500 font-bold tracking-wider uppercase">Vibrant Neighborhood Supermarket</p>
              </div>
            </div>

            {/* Quick stats & History Action */}
            <div className="flex items-center gap-1.5 sm:gap-3">
              <button
                id="past-orders-btn"
                onClick={() => setShowPastOrdersModal(true)}
                className="inline-flex items-center gap-1 px-2.5 sm:px-4 py-1.5 text-[10px] sm:text-xs text-slate-800 bg-orange-400 border-2 border-slate-900 shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:bg-orange-500 rounded-lg sm:rounded-xl font-bold transition-all shrink-0 active:translate-y-0.5"
              >
                <ClipboardList className="w-3.5 h-3.5" />
                <span>My Orders ({pastOrders.length})</span>
              </button>

              <div className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1.5 rounded-lg border border-slate-250">
                <Clock className="w-3.5 h-3.5 text-orange-500" />
                <span>Closes at 10 PM</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Banner / Quick Intro */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 sm:mt-6">
        <div className="relative overflow-hidden rounded-2xl sm:rounded-[2rem] bg-slate-900 text-white p-4.5 sm:p-8 border-2 sm:border-4 border-slate-900 shadow-[4px_4px_0px_#F97316] sm:shadow-[8px_8px_0px_#F97316]">
          <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/15 rounded-full -mr-20 -mt-20 blur-2xl" />
          <div className="absolute bottom-0 left-12 w-48 h-48 bg-orange-500/15 rounded-full -mb-16 -ml-16 blur-xl" />
          
          <div className="relative max-w-xl">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-black bg-green-500/20 text-green-300 border border-green-500/30 mb-2 sm:mb-3 uppercase tracking-wider">
              <TrendingUp className="w-3 h-3" /> Farm to Supermarket Grid
            </span>
            <h1 className="text-xl sm:text-3xl lg:text-3.5xl font-black tracking-tight leading-tight sm:leading-none text-white">
              Supermarket Menu <br className="hidden sm:block" />
              Direct to Your Kitchen
            </h1>
            <p className="text-slate-350 text-[11px] sm:text-sm mt-1.5 sm:mt-2 max-w-md font-medium">
              Select wholesome groceries daily curated. Simply assemble your container, enter your details, and dispatch a rapid order.
            </p>
          </div>
        </div>
      </div>

      {/* Main Single-Screen Content Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div id="grid-layout-root" className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 items-start">
          
          {/* LEFT: Product Directory (8 columns of width on large screens) */}
          <section className="lg:col-span-8 space-y-4 sm:space-y-6">
            
            {/* Filter and Search Bar Container */}
            <div className="bg-white p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border-2 sm:border-4 border-slate-900 shadow-[4px_4px_0px_rgba(0,0,0,0.05)] sm:shadow-[6px_6px_0px_rgba(0,0,0,0.05)] space-y-3 sm:space-y-4">
              <div className="relative flex items-center">
                <Search className="absolute left-3 sm:left-4 w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500" />
                <input
                  id="search-input"
                  type="text"
                  placeholder="Search rice, sugar, oil, tomatoes, bananas..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 sm:pl-11 pr-12 py-2.5 sm:py-3.5 rounded-full border-2 sm:border-4 border-slate-800 bg-white focus:outline-hidden text-xs sm:text-base font-bold text-slate-800 placeholder:text-slate-400 brutalist-input-shadow transition-all duration-150"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 bg-slate-100 hover:bg-slate-200 text-[10px] sm:text-xs text-slate-600 hover:text-slate-900 font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Slider of Categories */}
              <div className="flex items-center gap-1.5 sm:gap-2.5 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    id={`cat-badge-${cat.id}`}
                    onClick={() => handleCategorySelect(cat.id)}
                    className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2.5 rounded-xl sm:rounded-2xl text-[11px] sm:text-xs font-black whitespace-nowrap transition-all duration-200 shrink-0 border-2 ${
                      selectedCategory === cat.id
                        ? 'bg-green-500 text-white border-slate-900 shadow-[2px_2px_0px_rgba(0,0,0,1)] sm:shadow-[3px_3px_0px_rgba(0,0,0,1)]'
                        : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200 hover:border-orange-400'
                    }`}
                  >
                    <span className="text-xs sm:text-sm">{cat.emoji}</span>
                    <span>{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Catalog Info Banner */}
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span id="filtered-items-count">
                Showing {filteredProducts.length} premium products
                {selectedCategory !== 'all' ? ` in ${CATEGORIES.find(c => c.id === selectedCategory)?.name}` : ''}
              </span>
              <span>Available in Aisle 1-4</span>
            </div>

            {/* Catalog/Products Grid */}
            {filteredProducts.length > 0 ? (
              <div id="products-catalog-grid" className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
                <AnimatePresence mode="popLayout">
                  {filteredProducts.map((product) => {
                    const quantityInCart = getProductQuantity(product.id);
                    const designStyle = COLOR_MAP[product.color] || COLOR_MAP.emerald;

                    return (
                      <motion.div
                        key={product.id}
                        id={`product-card-${product.id}`}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.2 }}
                        className="bg-white rounded-xl sm:rounded-[2rem] border-2 border-slate-200/80 hover:border-green-500 hover:shadow-[5px_5px_0px_rgba(34,197,94,1)] p-3 sm:p-5 relative flex flex-col justify-between transition-all overflow-hidden group"
                      >
                        {/* Popular Badge */}
                        {product.popular && (
                          <span className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 inline-flex items-center gap-0.5 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[8px] sm:text-[10px] font-black bg-amber-400 text-slate-900 border sm:border-2 border-slate-900 shadow-[1px_1px_0px_rgba(0,0,0,1)]">
                            <Sparkles className="w-2 sm:w-2.5 h-2 sm:h-2.5 animate-pulse text-amber-955 fill-amber-955" />
                            <span>POPULAR</span>
                          </span>
                        )}

                        <div>
                          {/* Aspect ratio layout container */}
                          <div className={`w-full aspect-square ${designStyle.bg} rounded-lg sm:rounded-2xl mb-2 sm:mb-4 flex items-center justify-center text-4xl sm:text-6xl border-2 border-slate-100 transition-transform duration-250 group-hover:scale-105`}>
                            {product.emoji}
                          </div>

                          {/* Product Details */}
                          <div className="space-y-0.5 sm:space-y-1">
                            <h3 className="font-extrabold text-slate-800 line-clamp-1 group-hover:text-green-600 text-xs sm:text-base" title={product.name}>
                              {product.name}
                            </h3>
                            <p className="text-slate-405 text-[10px] sm:text-xs font-semibold uppercase tracking-wider flex items-center gap-1">
                              <span>{product.unit}</span>
                              <span>•</span>
                              <span className="text-orange-500 font-bold">{CATEGORIES.find(c => c.id === product.category)?.name}</span>
                            </p>
                            <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-2 pt-0.5 sm:pt-1 font-medium leading-normal sm:leading-relaxed min-h-[2rem] sm:min-h-[2.5rem]">
                              {product.description}
                            </p>
                          </div>
                        </div>

                        {/* Price & Cart Actions footer */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pt-2.5 sm:pt-4 mt-2 sm:mt-3 border-t sm:border-t-2 border-slate-50 gap-2">
                          <div className="flex flex-col">
                            <span className="text-[8px] sm:text-[9px] text-slate-400 font-black uppercase tracking-wider">Price</span>
                            <span className="text-sm sm:text-xl font-black text-slate-900 tracking-tight leading-tight">
                              {product.price.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} <span className="text-[10px] sm:text-xs font-bold text-slate-505">ETB</span>
                            </span>
                          </div>

                          <div className="self-end sm:self-auto">
                            {quantityInCart === 0 ? (
                              <button
                                id={`btn-add-to-cart-${product.id}`}
                                onClick={() => addToCart(product)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:px-4 sm:py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-black transition-all border sm:border-2 border-slate-900 shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] sm:shadow-[2px_2px_0px_rgba(0,0,0,1)] active:scale-95 active:translate-y-0.5"
                              >
                                <Plus className="w-3 sm:w-3.5 h-3 sm:h-3.5 stroke-[3]" />
                                <span>Add</span>
                              </button>
                            ) : (
                              <div className="flex items-center bg-orange-50 rounded-lg sm:rounded-xl p-0.5 sm:p-1 border sm:border-2 border-orange-400 shadow-xxs">
                                <button
                                  id={`btn-cart-remove-${product.id}`}
                                  onClick={() => removeFromCart(product.id)}
                                  className="w-5 h-5 sm:w-7 sm:h-7 bg-white text-slate-700 hover:text-rose-600 rounded-md sm:rounded-lg flex items-center justify-center shadow-xs transition-colors border border-slate-200"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5" />
                                </button>
                                <span className="px-1.5 sm:px-3 text-[10px] sm:text-xs font-black text-slate-800" id={`cart-qty-${product.id}`}>
                                  {quantityInCart}
                                </span>
                                <button
                                  id={`btn-cart-add-${product.id}`}
                                  onClick={() => addToCart(product)}
                                  className="w-5 h-5 sm:w-7 sm:h-7 bg-white text-orange-600 hover:text-orange-700 rounded-md sm:rounded-lg flex items-center justify-center shadow-xs transition-colors border border-slate-200"
                                  aria-label="Increase quantity"
                                >
                                  <Plus className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm">
                <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-slate-800">No supermarket items found</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  We couldn't find anything matching "{searchQuery}". Check spelling or select another food shelf category.
                </p>
                <button
                  onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                  className="mt-4 px-4 py-2 text-xs text-emerald-700 bg-emerald-50 rounded-xl font-bold hover:bg-emerald-100 transition-colors"
                >
                  Reset Shelves
                </button>
              </div>
            )}
          </section>

          {/* RIGHT SIDEBAR: Order Checkout panel or Active Order Receipt */}
          <section id="checkout-panel" className="lg:col-span-4 lg:sticky lg:top-24 scroll-mt-6 mt-4 lg:mt-0">
            <AnimatePresence mode="wait">
                           {/* STATUS 1: Displaying the Live Order Progress Receipt Tracker */}
              {activeOrder ? (
                <motion.div
                  key="receipt-active"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white rounded-2xl sm:rounded-[2rem] border-2 sm:border-4 border-slate-900 p-4 sm:p-6 card-shadow space-y-4 sm:space-y-5 overflow-hidden relative"
                >
                  {/* Confetti-like design ribbon */}
                  <div className="absolute top-0 inset-x-0 h-2 bg-green-500" />

                  {/* Receipt Header info */}
                  <div className="text-center pt-2">
                    <div className="w-12 h-12 bg-green-100 text-green-700 rounded-full flex items-center justify-center mx-auto mb-2 border-2 border-slate-900 shadow-[2px_2px_0px_rgba(0,0,0,1)]">
                      <CheckCircle className="w-6 h-6 shrink-0" />
                    </div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-extrabold">Order Placed Successfully</span>
                    <h2 className="text-xl font-black text-slate-900 tracking-tight">{activeOrder.id}</h2>
                    <p className="text-xs text-slate-500 mt-0.5 font-bold">Thank you, {activeOrder.customerName}!</p>
                  </div>

                  {/* Progress Tracker Widget */}
                  <div className="bg-slate-50/80 rounded-2xl p-4 border-2 border-slate-900/10 space-y-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold text-slate-700">Track Fulfillment</span>
                      <span className="font-mono text-[11px] font-black text-slate-800 bg-orange-400 border-2 border-slate-900 px-2.5 py-1 rounded-full uppercase tracking-tight shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)]">
                        {activeOrder.status === 'received' && '1. Placed'}
                        {activeOrder.status === 'preparing' && '2. Picking'}
                        {activeOrder.status === 'ready' && '3. Ready'}
                        {activeOrder.status === 'completed' && '4. Collected'}
                      </span>
                    </div>

                    {/* Progress slider bar */}
                    <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden relative border-2 border-slate-900">
                      <motion.div
                        className="h-full bg-green-500 rounded-full"
                        style={{ width: `${orderProgressPercent}%` }}
                        layoutId="active-progress-bar"
                        transition={{ duration: 0.4 }}
                      />
                    </div>

                    {/* Step by step labels */}
                    <div className="space-y-2.5 pt-1 text-xs">
                      {/* Step 1 */}
                      <div className="flex items-start gap-2.5">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] text-white font-extrabold shrink-0 border-2 border-slate-905 mt-0.5 ${
                          ['received', 'preparing', 'ready', 'completed'].includes(activeOrder.status) ? 'bg-green-500' : 'bg-slate-300'
                        }`}>
                          ✓
                        </div>
                        <div className="leading-tight">
                          <p className="font-extrabold text-slate-800 text-xs">Order Received</p>
                          <p className="text-[10px] text-slate-400 font-bold">Time: {activeOrder.createdAt}</p>
                        </div>
                      </div>

                      {/* Step 2 */}
                      <div className="flex items-start gap-2.5">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] text-white font-extrabold shrink-0 border-2 border-slate-905 mt-0.5 ${
                          ['preparing', 'ready', 'completed'].includes(activeOrder.status) ? 'bg-green-500' : 'bg-slate-300'
                        }`}>
                          {['ready', 'completed'].includes(activeOrder.status) ? '✓' : '2'}
                        </div>
                        <div className="leading-tight">
                          <p className={`font-extrabold text-xs ${activeOrder.status === 'preparing' ? 'text-green-600 font-black' : 'text-slate-800'}`}>
                            Hand-picking Fresh Items
                            {activeOrder.status === 'preparing' && <span className="inline-block w-2 h-2 ml-1.5 rounded-full bg-green-500 animate-ping inline-flex" />}
                          </p>
                          <p className="text-[10px] text-slate-400 font-bold">Selecting crisp produce & chilled items</p>
                        </div>
                      </div>

                      {/* Step 3 */}
                      <div className="flex items-start gap-2.5">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] text-white font-extrabold shrink-0 border-2 border-slate-905 mt-0.5 ${
                          ['ready', 'completed'].includes(activeOrder.status) ? 'bg-green-500' : 'bg-slate-300'
                        }`}>
                          {activeOrder.status === 'completed' ? '✓' : '3'}
                        </div>
                        <div className="leading-tight">
                          <p className={`font-extrabold text-xs ${activeOrder.status === 'ready' ? 'text-green-600 font-black' : 'text-slate-800'}`}>
                            {activeOrder.type === 'pickup' ? 'Ready for Supermarket Pickup' : 'Dispatching for Delivery'}
                            {activeOrder.status === 'ready' && <span className="inline-block w-2 h-2 ml-1.5 rounded-full bg-green-500 animate-ping inline-flex" />}
                          </p>
                          <p className="text-[10px] text-slate-400 font-bold">
                            {activeOrder.type === 'pickup' 
                              ? 'Aisle 1 pick up counter counter' 
                              : `Delivering to ${activeOrder.address}`}
                          </p>
                        </div>
                      </div>

                      {/* Step 4 */}
                      <div className="flex items-start gap-2.5">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] text-white font-extrabold shrink-0 border-2 border-slate-905 mt-0.5 ${
                          activeOrder.status === 'completed' ? 'bg-green-500' : 'bg-slate-300'
                        }`}>
                          4
                        </div>
                        <div className="leading-tight">
                          <p className={`font-extrabold text-xs ${activeOrder.status === 'completed' ? 'text-green-600 font-black' : 'text-slate-800'}`}>
                            Order Completed
                          </p>
                          <p className="text-[10px] text-slate-400 font-bold">Enjoy fresh grocery produce from ZoomFresh</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Summary of ordered basket */}
                  <div className="border-t-2 border-dashed border-slate-200 pt-4">
                    <h4 className="text-xs font-extrabold text-slate-700 uppercase mb-2 tracking-wide">Item Checklist</h4>
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {activeOrder.items.map((item) => (
                        <div key={item.product.id} className="flex justify-between items-center text-xs text-slate-600">
                          <span className="flex items-center gap-1.5">
                            <span className="text-sm">{item.product.emoji}</span>
                            <span className="line-clamp-1 font-bold">{item.product.name}</span>
                          </span>
                          <span className="font-mono font-black shrink-0 text-slate-950 bg-slate-100 border border-slate-200 px-1.5 rounded">
                            {item.quantity}x
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Financials in active tracker */}
                  <div className="border-t-2 border-slate-100 pt-3 flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-semibold">Paid Total ({activeOrder.type === 'pickup' ? 'Pickup' : 'Delivery'})</span>
                    <span className="font-black font-sans text-lg text-slate-900">{activeOrder.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ETB</span>
                  </div>

                  {/* Back to Shopping button */}
                  <button
                    onClick={handleStartNewOrder}
                    className="w-full py-3.5 bg-slate-900 hover:bg-black text-white text-xs font-black rounded-xl transition-all border-2 border-slate-900 shadow-[3px_3px_0px_rgba(0,0,0,1)] active:translate-y-0.5"
                  >
                    Return to Shopping
                  </button>
                </motion.div>
              ) : (

                /* STATUS 2: Normal Cart & Grocery Order Form */
                <motion.div
                  key="checkout-flow"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl sm:rounded-[2rem] border-2 sm:border-4 border-slate-905 p-4 sm:p-6 card-shadow space-y-4 sm:space-y-6"
                >
                  <div className="flex items-center justify-between border-b-2 sm:border-b-4 border-slate-900 pb-3 sm:pb-4">
                    <h2 className="text-sm sm:text-base font-black text-slate-800 flex items-center gap-1.5 sm:gap-2">
                      <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                      <span>Shopping Bag</span>
                    </h2>
                    <span className="px-2 py-0.5 sm:px-3 sm:py-1 bg-green-500 text-white font-black border sm:border-2 border-slate-900 rounded-full text-[9px] sm:text-[10px] tracking-wide shadow-[1px_1px_0px_rgba(0,0,0,1)] sm:shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] uppercase">
                      {cart.reduce((sum, item) => sum + item.quantity, 0)} ITEMS
                    </span>
                  </div>

                  {/* Cart items list */}
                  {cart.length > 0 ? (
                    <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1 scrollbar-thin">
                      <AnimatePresence initial={false}>
                        {cart.map((item) => (
                          <motion.div
                            key={item.product.id}
                            layout
                            exit={{ opacity: 0, x: -15 }}
                            className="flex items-center justify-between gap-1.5 sm:gap-2 bg-slate-50 rounded-xl sm:rounded-2xl p-2 sm:p-3 border sm:border-2 border-slate-900/10 hover:border-slate-805 relative group transition-colors"
                          >
                            <div className="flex items-center gap-1.5 sm:gap-2">
                              <span className="text-xl sm:text-2xl w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-white flex items-center justify-center border-2 border-slate-100 shadow-xxs">
                                {item.product.emoji}
                              </span>
                              <div className="leading-tight">
                                <h4 className="text-xs font-extrabold text-slate-800 line-clamp-1">{item.product.name}</h4>
                                <span className="text-[9px] sm:text-[10px] text-slate-400 font-bold">
                                  {item.product.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ETB / {item.product.unit}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                              {/* Decr */}
                              <button
                                onClick={() => removeFromCart(item.product.id)}
                                className="w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-white hover:bg-slate-100 text-slate-800 flex items-center justify-center border sm:border-2 border-slate-900 shadow-[1px_1px_0px_rgba(0,0,0,1)] font-black transition-all"
                              >
                                <Minus className="w-2.5 h-2.5" />
                              </button>
                              <span className="text-[11px] sm:text-xs font-black text-slate-800 w-3.5 text-center">
                                {item.quantity}
                              </span>
                              {/* Incr */}
                              <button
                                onClick={() => addToCart(item.product)}
                                className="w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-white hover:bg-slate-100 text-orange-600 flex items-center justify-center border sm:border-2 border-slate-900 shadow-[1px_1px_0px_rgba(0,0,0,1)] font-black transition-all"
                              >
                                <Plus className="w-2.5 h-2.5" />
                              </button>
                              
                              {/* Delete */}
                              <button
                                onClick={() => removeEntireItem(item.product.id)}
                                className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors ml-0.5"
                                title="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  ) : (
                    <div className="py-8 text-center bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-200">
                      <div className="w-12 h-12 bg-white text-slate-350 rounded-full flex items-center justify-center mx-auto mb-2 border-2 border-slate-100 shadow-xxs">
                        <ShoppingBag className="w-5.5 h-5.5 text-slate-400" />
                      </div>
                      <h3 className="text-xs font-bold text-slate-600">Your shopping bag is empty</h3>
                      <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Choose healthy fresh food from the shelf catalog</p>
                    </div>
                  )}

                  {/* Calculations Pricing */}
                  {cart.length > 0 && (
                    <div className="space-y-2.5 border-t-2 border-slate-50 pt-4 text-xs">
                      {/* Subtotal */}
                      <div className="flex justify-between text-slate-500 font-semibold">
                        <span>Items Subtotal</span>
                        <span className="font-bold text-slate-800">{subtotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ETB</span>
                      </div>

                      {/* Tax */}
                      <div className="flex justify-between text-slate-500 font-semibold">
                        <span>Grocery Tax (5%)</span>
                        <span className="font-bold text-slate-800">{tax.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ETB</span>
                      </div>

                      {/* Delivery Toggle */}
                      <div className="bg-slate-50 rounded-2xl p-3 border-2 border-slate-900/10 space-y-2 mt-1">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Fulfillment Method</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setOrderType('pickup')}
                            className={`py-2 rounded-xl text-xs font-black border-2 transition-all text-center ${
                              orderType === 'pickup'
                                ? 'bg-green-500 border-slate-900 text-white shadow-[2px_2px_0px_rgba(0,0,0,1)]'
                                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-150'
                            }`}
                          >
                            🏪 Store Pickup
                          </button>
                          <button
                            type="button"
                            onClick={() => setOrderType('delivery')}
                            className={`py-2 rounded-xl text-xs font-black border-2 transition-all text-center ${
                              orderType === 'delivery'
                                ? 'bg-green-500 border-slate-900 text-white shadow-[2px_2px_0px_rgba(0,0,0,1)]'
                                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-150'
                            }`}
                          >
                            🛵 Delivery (200.00 ETB)
                          </button>
                        </div>
                      </div>

                      {/* Final Total */}
                      <div className="flex justify-between items-center text-slate-800 pt-3 border-t-2 border-slate-100">
                        <span className="font-black text-sm text-slate-900 uppercase tracking-wide">Grand Total</span>
                        <span className="text-2xl font-black text-green-600">{total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ETB</span>
                      </div>
                    </div>
                  )}

                  {/* Supermarket Checkout Form Details */}
                  {cart.length > 0 && (
                    <form onSubmit={handlePlaceOrder} className="space-y-3 pt-4 border-t-2 border-slate-100">
                      <h3 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2">Customer Details</h3>
                      
                      {/* Name Details */}
                      <div>
                        <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1" htmlFor="input-name">Full Name *</label>
                        <div className="relative">
                          <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-650 z-10" />
                          <input
                            id="input-name"
                            type="text"
                            placeholder="John Doe"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-white border-2 border-slate-800 rounded-xl text-xs font-bold focus:outline-hidden focus:border-green-500 brutalist-input-shadow text-slate-805 placeholder:text-slate-400 transition-all"
                          />
                        </div>
                        {formErrors.name && (
                          <span className="text-[10px] text-rose-600 font-extrabold flex items-center gap-1 mt-1">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            {formErrors.name}
                          </span>
                        )}
                      </div>

                      {/* Phone details */}
                      <div>
                        <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1" htmlFor="input-phone">Phone Number *</label>
                        <div className="relative">
                          <Phone className="absolute left-3.5 top-3 w-4 h-4 text-slate-650 z-10" />
                          <input
                            id="input-phone"
                            type="tel"
                            placeholder="(555) 019-2834"
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-white border-2 border-slate-800 rounded-xl text-xs font-bold focus:outline-hidden focus:border-green-500 brutalist-input-shadow text-slate-805 placeholder:text-slate-400 transition-all"
                          />
                        </div>
                        {formErrors.phone && (
                          <span className="text-[10px] text-rose-600 font-extrabold flex items-center gap-1 mt-1">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            {formErrors.phone}
                          </span>
                        )}
                      </div>

                      {/* Delivery Address (only if delivery chosen) */}
                      {orderType === 'delivery' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1" htmlFor="input-address">Delivery Address *</label>
                          <div className="relative">
                            <MapPin className="absolute left-3.5 top-3 w-4 h-4 text-slate-650 z-10" />
                            <input
                              id="input-address"
                              type="text"
                              placeholder="123 Orchard Lane, Freshville"
                              value={deliveryAddress}
                              onChange={(e) => setDeliveryAddress(e.target.value)}
                              className="w-full pl-10 pr-4 py-3 bg-white border-2 border-slate-800 rounded-xl text-xs font-bold focus:outline-hidden focus:border-green-500 brutalist-input-shadow text-slate-805 placeholder:text-slate-400 transition-all"
                            />
                          </div>
                          {formErrors.address && (
                            <span className="text-[10px] text-rose-600 font-extrabold flex items-center gap-1 mt-1">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              {formErrors.address}
                            </span>
                          )}
                        </motion.div>
                      )}

                      {/* Note option */}
                      <div>
                        <label className="block text-[10px] text-slate-500 font-bold uppercase mb-1" htmlFor="input-notes">Notes / Special Instructions (Optional)</label>
                        <textarea
                          id="input-notes"
                          placeholder="e.g., Leave on doorstep, text upon arrival..."
                          value={orderNotes}
                          onChange={(e) => setOrderNotes(e.target.value)}
                          rows={2}
                          className="w-full p-3 bg-white border-2 border-slate-800 rounded-xl text-xs font-bold focus:outline-hidden focus:border-green-500 brutalist-input-shadow text-slate-805 placeholder:text-slate-400 resize-none transition-all"
                        />
                      </div>

                      {/* Submit Dispatch Action */}
                      <button
                        id="btn-place-order"
                        type="submit"
                        className="w-full py-3 sm:py-4 bg-green-500 hover:bg-green-600 text-white border-2 sm:border-4 border-slate-900 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-black shadow-[2px_2px_0px_rgba(0,0,0,1)] sm:shadow-[4px_4px_0px_rgba(0,0,0,1)] transition-all active:translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        <span>Place Zoom Order ({total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ETB)</span>
                      </button>
                    </form>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>
      </main>

      {/* Historical Orders Slide Over Modal */}
      <AnimatePresence>
        {showPastOrdersModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            {/* Backdrop */}
            <div className="flex items-end sm:items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowPastOrdersModal(false)}
                className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
              />

              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

              {/* Modal Box */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative inline-block align-bottom bg-white rounded-2xl sm:rounded-[2rem] border-2 sm:border-4 border-slate-900 text-left overflow-hidden shadow-[4px_4px_0px_#F97316] sm:shadow-[8px_8px_0px_#F97316] transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full p-4 sm:p-6 text-slate-805"
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b-2 sm:border-b-4 border-slate-900 pb-3 sm:pb-4 mb-3 sm:mb-4">
                  <div className="flex items-center gap-2.5">
                    <ClipboardList className="text-green-600 w-5.5 h-5.5" />
                    <div>
                      <h3 className="text-sm sm:text-base font-black text-slate-900 leading-tight">My ZoomFresh Orders</h3>
                      <p className="text-[10px] text-slate-500 font-bold">Stored securely right in your browser state</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowPastOrdersModal(false)}
                    className="text-xs font-black text-slate-800 bg-orange-400 hover:bg-orange-500 border-2 border-slate-900 shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] px-3 py-1.5 rounded-xl transition-all active:translate-y-0.5"
                  >
                    Close
                  </button>
                </div>

                {/* Content */}
                {pastOrders.length > 0 ? (
                  <div className="space-y-4 max-h-[24rem] overflow-y-auto pr-1">
                    {pastOrders.map((o) => (
                      <div key={o.id} className="bg-slate-50/60 rounded-2xl p-4 border-2 border-slate-900/10 space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] font-mono select-all font-black text-slate-800 bg-white border-2 border-slate-900 px-2 py-1 rounded-md shadow-[1px_1px_0px_rgba(0,0,0,1)]">
                              {o.id}
                            </span>
                            <p className="text-[10px] text-slate-400 font-black mt-2">Placed at {o.createdAt}</p>
                          </div>
                          <div className="text-right">
                            <span className="font-black text-base text-slate-900 tracking-tight">{o.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ETB</span>
                            <div className="mt-1">
                              <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase border-2 border-slate-900 shadow-[1px_1px_0px_rgba(0,0,0,1)] ${
                                o.status === 'received' ? 'bg-amber-400 text-slate-900' :
                                o.status === 'preparing' ? 'bg-indigo-300 text-slate-900' :
                                o.status === 'ready' ? 'bg-teal-300 text-slate-900' :
                                'bg-green-400 text-slate-900'
                              }`}>
                                {o.status}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Items listed */}
                        <div className="text-[11px] text-slate-750 bg-white rounded-xl p-3 border-2 border-slate-100 relative">
                          <div className="space-y-1">
                            {o.items.map((item) => (
                              <div key={item.product.id} className="flex justify-between items-center">
                                <span className="line-clamp-1 font-bold">{item.product.emoji} {item.product.name}</span>
                                <span className="font-mono font-black shrink-0 text-slate-500">{item.quantity}x</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Actions regarding this order */}
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => {
                              setActiveOrder(o);
                              setShowPastOrdersModal(false);
                            }}
                            className="px-3 py-1.5 text-[10px] bg-green-500 text-white font-black rounded-xl border-2 border-slate-900 shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] hover:bg-green-600 transition-all active:translate-y-0.5"
                          >
                            Track Live Progress
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 space-y-3">
                    <div className="w-12 h-12 bg-slate-50 text-slate-350 rounded-full flex items-center justify-center mx-auto border-2 border-slate-150">
                      <ClipboardList className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-700">No supermarket orders placed yet</p>
                      <p className="text-[10px] text-slate-500 mt-0.5 font-bold">Your receipt documents will show up here.</p>
                    </div>
                  </div>
                )}

                {/* Footer Controls */}
                {pastOrders.length > 0 && (
                  <div className="border-t-2 border-slate-100 pt-4 mt-4 flex justify-between">
                    <button
                      onClick={clearPastOrders}
                      className="px-3.5 py-2 text-[10px] text-rose-600 font-extrabold bg-rose-50 rounded-xl hover:bg-rose-100 border border-rose-250 transition-colors"
                    >
                      Clear History
                    </button>
                    <button
                      onClick={() => setShowPastOrdersModal(false)}
                      className="px-4.5 py-2 text-xs bg-slate-900 text-white font-black rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:bg-slate-800 transition-all active:translate-y-0.5"
                    >
                      Dismiss View
                    </button>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Floating Cart Button */}
      {cart.length > 0 && !activeOrder && (
        <div className="fixed bottom-4 right-4 z-40 lg:hidden">
          <button
            onClick={() => {
              const el = document.getElementById('checkout-panel');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="flex items-center gap-1.5 px-4 py-3 bg-green-500 hover:bg-green-600 text-white font-black rounded-full border-2 border-slate-900 shadow-[3px_3px_0px_rgba(0,0,0,1)] text-[11px] uppercase tracking-wider transition-transform active:scale-95 active:translate-y-0.5 animate-bounce"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Go to Bag ({cart.reduce((sum, item) => sum + item.quantity, 0)})</span>
          </button>
        </div>
      )}

      {/* Modern Compact Minimal Footer */}
      <footer className="border-t-2 border-slate-900 bg-white py-8 text-center text-slate-500 text-[10px] sm:text-xs font-black uppercase tracking-wider">
        <p>© {new Date().getFullYear()} ZoomFresh Supermarket Inc. All Rights Reserved.</p>
        <p className="mt-1.5 text-green-600">Handpacked Freshly • Direct Store-to-Home Delivery Network</p>
      </footer>
    </div>
  );
}
