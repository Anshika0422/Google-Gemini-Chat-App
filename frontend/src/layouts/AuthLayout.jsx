import React from "react";
import { motion } from "framer-motion";

const pageVariants = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -30 },
};

const AuthLayout = ({ children }) => {
  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 bg-black text-white overflow-hidden">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-30 z-0"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1508780709619-79562169bc64?auto=format&fit=crop&w=1950&q=80')`,
        }}
      ></div>

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/50 to-gray-900/70 backdrop-blur-sm z-0"></div>

      {/* Optional floating blobs */}
      <div className="absolute w-60 h-60 bg-purple-500 opacity-20 blur-3xl rounded-full top-10 left-10 z-0" />
      <div className="absolute w-40 h-40 bg-blue-500 opacity-20 blur-3xl rounded-full bottom-20 right-20 z-0" />

      {/* Animated Content */}
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-md"
      >
        {children}
      </motion.div>
    </div>
  );
};

export default AuthLayout;
