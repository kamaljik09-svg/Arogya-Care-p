import React from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import Hero3D from './Hero3D';
import Header from '../layout/Header';
import Footer from '../layout/Footer';

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const still = useReducedMotion();
  const { pathname } = useLocation();
  const showShell = pathname !== '/' && pathname !== '/login';

  return (
    <motion.div
      initial={still ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0, transitionEnd: { transform: 'none' } }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="bg-brand-bg min-h-screen flex flex-col"
    >
      <Hero3D />
      {showShell && <Header />}
      <div className="flex-1">{children}</div>
      {showShell && <Footer />}
    </motion.div>
  );
}
