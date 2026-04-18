import React from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, CheckCircle, Flame, Target, BookOpen } from 'lucide-react';

const Instructions = () => {
  const tips = [
    {
      title: "Har kuni commit",
      desc: "GitHub 'green square' tizimi sizning faolligingizni ko'rsatadi. Kamida bir marta mazmunli commit qiling.",
      icon: Flame,
      color: "#ef4444"
    },
    {
      title: "README.md - bu sizning yuzingiz",
      desc: "Har bir proyekt uchun chiroyli README fayli yozing. Bu ish beruvchilar uchun muhim.",
      icon: BookOpen,
      color: "#8b5cf6"
    },
    {
      title: "Sifatli kod (Clean Code)",
      desc: "Kodlaringizni tushunarli va tartibli yozing. Izohlar va naming convention-larga amal qiling.",
      icon: CheckCircle,
      color: "#10b981"
    },
    {
      title: "Ochiq kodli loyihalar (Open Source)",
      desc: "Boshqalarning loyihalariga hissa qo'shing. Bu sizning reytingingizni oshiradi.",
      icon: Target,
      color: "#06b6d4"
    }
  ];

  return (
    <div className="glass" style={{ padding: '2rem', height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '2rem' }}>
        <div style={{ background: 'var(--accent-primary)', padding: '10px', borderRadius: '12px', color: 'white' }}>
            <Lightbulb size={24} />
        </div>
        <h3 style={{ fontSize: '1.5rem' }}>GitHub bo'yicha Ko'rsatmalar</h3>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {tips.map((tip, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            style={{ 
              padding: '1.5rem', 
              background: 'rgba(255,255,255,0.02)', 
              borderRadius: '20px', 
              border: '1px solid var(--border-glass)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}
          >
            <div style={{ color: tip.color, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <tip.icon size={20} />
                <span style={{ fontWeight: '600' }}>{tip.title}</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              {tip.desc}
            </p>
          </motion.div>
        ))}
      </div>
      
      <div style={{ marginTop: '2.5rem', padding: '1.5rem', background: 'rgba(139, 92, 246, 0.05)', borderRadius: '16px', border: '1px dashed var(--accent-primary)' }}>
        <h4 style={{ color: 'var(--accent-primary)', marginBottom: '10px' }}>Oylik Maqsad:</h4>
        <p style={{ fontSize: '0.9rem' }}>Shu oy davomida kamida 20 ta commit va 2 ta yangi repozitoriya yarating!</p>
      </div>
    </div>
  );
};

export default Instructions;
