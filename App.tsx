import React, { useEffect, useRef, useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Instagram, ArrowDown, CheckCircle2, Zap, Layout, X, Send } from 'lucide-react';

interface Spark {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
}

interface Plan {
  name: string;
  description: string;
  price: string;
  features: string[];
  icon: React.ReactNode;
}

export default function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const sparkIdCounter = useRef(0);

  const [scrollPercent, setScrollPercent] = useState(0);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isOrderSuccess, setIsOrderSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    plan: '',
    description: '',
    domain: ''
  });

  // Scroll-scrubbing video logic
  useEffect(() => {
    const handleScroll = () => {
      if (!videoRef.current) return;
      const scroll = window.scrollY;
      const max = document.body.scrollHeight - window.innerHeight;
      const percent = Math.min(Math.max(scroll / max, 0), 1);
      setScrollPercent(percent);
      
      if (videoRef.current.duration) {
        videoRef.current.currentTime = videoRef.current.duration * percent;
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Spark effect logic
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const newSparks: Spark[] = [];
      for (let i = 0; i < 15; i++) {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 150 + 50;
        newSparks.push({
          id: sparkIdCounter.current++,
          x: e.clientX,
          y: e.clientY,
          targetX: e.clientX + Math.cos(angle) * distance,
          targetY: e.clientY + Math.sin(angle) * distance,
        });
      }
      setSparks((prev) => [...prev, ...newSparks]);
      
      // Cleanup sparks after animation
      setTimeout(() => {
        setSparks((prev) => prev.filter(s => !newSparks.find(ns => ns.id === s.id)));
      }, 600);
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const handleOrderClick = (plan: Plan) => {
    setSelectedPlan(plan);
    setIsModalOpen(true);
    setIsOrderSuccess(false);
    setIsSubmitting(false);
    // Reset form
    setFormData({
      name: '',
      email: '',
      phone: '',
      plan: plan.name,
      description: '',
      domain: ''
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;

    setIsSubmitting(true);

    try {
      // Formspree Integration
      // Replace 'YOUR_FORMSPREE_ID' with your actual Formspree ID
      const FORMSPREE_ENDPOINT = "https://formspree.io/f/Pixelflair.webpages@gmail.com"; 
      
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          plan: formData.plan,
          requirements: formData.description,
          domain: formData.domain,
          price: selectedPlan.price
        })
      });

      if (response.ok) {
        setIsOrderSuccess(true);
      } else {
        // Fallback to mailto if Formspree fails or is not configured
        const subject = `New Order: ${formData.plan} Plan - PixelFlair`;
        let body = `Name: ${formData.name}\n`;
        body += `Plan: ${formData.plan}\n`;
        body += `Price: ${selectedPlan.price}\n\n`;
        body += `Email: ${formData.email}\n`;
        body += `Phone: ${formData.phone}\n`;
        body += `Requirements: ${formData.description}\n`;
        if (formData.domain) body += `Domain: ${formData.domain}\n`;

        window.location.href = `mailto:Pixelflair.webpages@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        setIsOrderSuccess(true);
      }
    } catch (error) {
      console.error("Form submission error:", error);
      setIsOrderSuccess(true); // Still show success/payment as fallback
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUPIPay = () => {
    if (!selectedPlan) return;
    
    setIsRedirecting(true);
    
    // Simulate loading/processing
    setTimeout(() => {
      const upiId = "skiesstore@ybl";
      const name = "PixelFlair";
      const amount = selectedPlan.price.replace('₹', '');
      const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(name)}&am=${amount}&cu=INR`;
      
      window.location.href = upiUrl;
      
      // Reset redirecting state after a while
      setTimeout(() => setIsRedirecting(false), 2000);
    }, 1200);
  };

  const plans: Plan[] = [
    {
      name: "Standard",
      description: "Basic Website",
      price: "₹1399",
      features: ["Responsive Design", "3 Pages", "Basic SEO"],
      icon: <Layout className="w-6 h-6" />
    },
    {
      name: "Pro",
      description: "Advanced Website",
      price: "₹2199",
      features: ["Custom Animations", "6 Pages", "Advanced SEO", "Contact Form"],
      icon: <Zap className="w-6 h-6" />
    },
    {
      name: "Supreme",
      description: "Custom Domain Included",
      price: "₹3299",
      features: ["E-commerce Ready", "Unlimited Pages", "Premium Domain", "Priority Support"],
      icon: <CheckCircle2 className="w-6 h-6" />
    }
  ];

  return (
    <div className="bg-black text-white font-sans selection:bg-white selection:text-black">
      {/* Spark Overlay */}
      <AnimatePresence>
        {sparks.map((spark) => (
          <motion.div
            key={spark.id}
            initial={{ x: spark.x, y: spark.y, opacity: 1, scale: 1 }}
            animate={{ x: spark.targetX, y: spark.targetY, opacity: 0, scale: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="fixed w-1.5 h-1.5 bg-white rounded-full pointer-events-none z-50 shadow-[0_0_8px_rgba(255,255,255,0.8)]"
            style={{ left: 0, top: 0 }}
          />
        ))}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="relative h-[200vh] hero">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <video
            ref={videoRef}
            muted
            preload="auto"
            playsInline
            className="absolute inset-0 w-full h-full object-cover opacity-80"
          >
            <source src="Laptop_blasting_animation_202604062000.mp4" type="video/mp4" />
          </video>
          
          <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
            <motion.div
              style={{
                scale: 1 + scrollPercent * 2,
                opacity: 1 - scrollPercent * 1.5,
                filter: `blur(${scrollPercent * 20}px)`,
                rotate: scrollPercent * 10,
              }}
              className="mb-4"
            >
              <h1 className="text-6xl md:text-8xl font-bold tracking-[0.2em]">
                PIXELFLAIR
              </h1>
            </motion.div>
            
            <motion.p 
              style={{
                opacity: 0.7 - scrollPercent,
                y: scrollPercent * 100,
              }}
              className="text-lg md:text-xl uppercase tracking-widest flex items-center gap-2"
            >
              Scroll to begin <ArrowDown className="w-5 h-5 animate-bounce" />
            </motion.p>
          </div>

          {/* Floating Blasting Parts */}
          <AnimatePresence>
            {scrollPercent > 0.1 && scrollPercent < 0.8 && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {[...Array(20)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ 
                      x: "50%", 
                      y: "50%", 
                      opacity: 0, 
                      scale: 0,
                      rotate: 0
                    }}
                    animate={{ 
                      x: `${50 + (Math.random() - 0.5) * 200 * scrollPercent}%`,
                      y: `${50 + (Math.random() - 0.5) * 200 * scrollPercent}%`,
                      opacity: scrollPercent > 0.3 ? 0.8 : 0,
                      scale: scrollPercent * 2,
                      rotate: scrollPercent * 360 * (i % 2 === 0 ? 1 : -1)
                    }}
                    className="absolute w-4 h-4 bg-zinc-400/30 backdrop-blur-sm border border-white/10 rounded-sm"
                  />
                ))}
              </div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Intro Section */}
      <section className="min-h-screen flex items-center justify-center px-6 py-20 bg-gradient-to-b from-black to-zinc-900">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="max-w-3xl text-center"
        >
          <h2 className="text-4xl md:text-6xl font-bold mb-8">Hi, I'm Viratacharya</h2>
          <p className="text-xl md:text-2xl text-zinc-400 leading-relaxed">
            I design modern, smooth and powerful websites that help businesses stand out in the digital world.
          </p>
          <div className="mt-12 inline-block px-6 py-3 border border-white/20 rounded-full text-zinc-500">
            Business: <span className="text-white font-semibold">PixelFlair</span>
          </div>
        </motion.div>
      </section>

      {/* Pricing Section */}
      <section className="min-h-screen py-20 px-6 bg-zinc-900">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-6xl font-bold text-center mb-20">Choose Your Plan</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
                whileHover={{ scale: 1.05, backgroundColor: "rgba(255, 255, 255, 1)", color: "rgba(0, 0, 0, 1)" }}
                onClick={() => handleOrderClick(plan)}
                className="group p-8 border border-white/20 rounded-2xl cursor-pointer transition-all duration-300"
              >
                <div className="mb-6 text-zinc-400 group-hover:text-black transition-colors">
                  {plan.icon}
                </div>
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <p className="text-zinc-400 group-hover:text-zinc-600 mb-6">{plan.description}</p>
                <div className="text-4xl font-bold mb-8">{plan.price}</div>
                
                <ul className="space-y-4">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4 opacity-50" />
                      {feature}
                    </li>
                  ))}
                </ul>
                
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOrderClick(plan);
                  }}
                  className="mt-10 w-full py-4 bg-white text-black font-bold rounded-xl group-hover:bg-black group-hover:text-white group-hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] transition-all active:scale-95"
                >
                  Order & Pay
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="min-h-screen flex items-center justify-center px-6 py-20 bg-black">
        <div className="text-center">
          <h2 className="text-4xl md:text-6xl font-bold mb-16">Get In Touch</h2>
          
          <div className="flex flex-col md:flex-row gap-12 items-center justify-center">
            <motion.a 
              href="mailto:Pixelflair.webpages@gmail.com"
              whileHover={{ scale: 1.1 }}
              className="flex flex-col items-center gap-4 group"
            >
              <div className="w-20 h-20 rounded-full border border-white/20 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all">
                <Mail className="w-8 h-8" />
              </div>
              <span className="text-lg">Email Us</span>
            </motion.a>

            <motion.a 
              href="https://www.instagram.com/pixelflair_webpage/" 
              target="_blank"
              whileHover={{ scale: 1.1 }}
              className="flex flex-col items-center gap-4 group"
            >
              <div className="w-20 h-20 rounded-full border border-white/20 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all">
                <Instagram className="w-8 h-8" />
              </div>
              <span className="text-lg">Instagram DM</span>
            </motion.a>
          </div>
        </div>
      </section>

      {/* Outro Section */}
      <section className="py-20 px-6 border-t border-white/10 bg-zinc-950">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-8">Terms & Conditions</h2>
          <div className="text-zinc-500 space-y-4 mb-12">
            <p>No refunds after showing sample work.</p>
            <p>Minor changes allowed. Major changes may cost extra.</p>
            <p>Unfair cancellations are not accepted.</p>
          </div>
          <p className="text-zinc-600">© {new Date().getFullYear()} PixelFlair</p>
        </div>
      </section>
      {/* Order Modal */}
      <AnimatePresence>
        {isModalOpen && selectedPlan && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-zinc-900 border border-white/10 rounded-3xl p-8 shadow-2xl"
            >
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="mb-8">
                <h2 className="text-3xl font-bold mb-2">
                  {isOrderSuccess ? 'Order Received!' : `Order ${selectedPlan.name}`}
                </h2>
                <p className="text-zinc-400">
                  {isOrderSuccess 
                    ? 'Your requirements have been sent to PixelFlair. You can now complete the payment below.' 
                    : 'Fill out the form below to start your project.'}
                </p>
              </div>

              {!isOrderSuccess ? (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Full Name</label>
                      <input
                        required
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-white focus:ring-1 focus:ring-white/20 transition-all"
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Email Address</label>
                      <input
                        required
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-white focus:ring-1 focus:ring-white/20 transition-all"
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Phone Number</label>
                      <input
                        required
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-white focus:ring-1 focus:ring-white/20 transition-all"
                        placeholder="+91 00000 00000"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Selected Plan</label>
                      <select
                        value={formData.plan}
                        onChange={(e) => {
                          const newPlan = plans.find(p => p.name === e.target.value);
                          if (newPlan) {
                            setSelectedPlan(newPlan);
                            setFormData({ ...formData, plan: e.target.value });
                          }
                        }}
                        className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-white focus:ring-1 focus:ring-white/20 transition-all appearance-none"
                      >
                        {plans.map(p => (
                          <option key={p.name} value={p.name}>{p.name} — {p.price}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {selectedPlan.name === 'Supreme' && (
                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Desired Domain Name</label>
                      <input
                        required
                        type="text"
                        value={formData.domain}
                        onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                        className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-white focus:ring-1 focus:ring-white/20 transition-all"
                        placeholder="e.g. mybusiness.com"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Message / Requirements</label>
                    <textarea
                      required
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-white focus:ring-1 focus:ring-white/20 transition-all h-24 resize-none"
                      placeholder="Tell us about your vision..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-all flex items-center justify-center gap-2 hover:shadow-[0_0_20px_rgba(255,255,255,0.4)] active:scale-95 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        Submit Order Requirements
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <div className="space-y-8 py-4">
                  <div className="p-6 bg-zinc-800/50 border border-white/10 rounded-2xl text-center relative overflow-hidden">
                    {isRedirecting && (
                      <motion.div 
                        initial={{ x: "-100%" }}
                        animate={{ x: "100%" }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                      />
                    )}
                    <p className="text-sm text-zinc-400 mb-2 uppercase tracking-widest">Amount to Pay</p>
                    <div className="text-5xl font-bold text-white">{selectedPlan.price}</div>
                  </div>

                  <div className="space-y-4">
                    <button
                      onClick={handleUPIPay}
                      disabled={isRedirecting}
                      className="w-full py-5 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-all flex items-center justify-center gap-3 text-lg shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:shadow-[0_0_40px_rgba(255,255,255,0.4)] active:scale-95 disabled:opacity-50"
                    >
                      {isRedirecting ? (
                        <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <Zap className="w-6 h-6 fill-current" />
                          Pay via UPI Now
                        </>
                      )}
                    </button>
                    <div className="text-center space-y-2">
                      <p className="text-xs text-zinc-500">
                        UPI ID: <span className="text-zinc-300">skiesstore@ybl</span>
                      </p>
                      <p className="text-[10px] text-yellow-500/80 font-medium uppercase tracking-wider">
                        After payment, send screenshot on Instagram or Email
                      </p>
                    </div>
                  </div>

                  <div className="text-center">
                    <button
                      onClick={() => setIsModalOpen(false)}
                      className="py-2 text-zinc-500 hover:text-white transition-colors text-xs underline underline-offset-4"
                    >
                      I'll pay later
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
