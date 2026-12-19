"use client";
import { ReactNode } from "react";
import { motion } from "framer-motion";
import { DecodeText } from "@/components/shared/DecodeText";

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  subtitle: string;
  children?: ReactNode;
  illustration?: ReactNode;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } },
};

export function PageHero({ eyebrow, title, subtitle, children, illustration }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-[#05050F] pt-36 pb-16">
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-[-15%] right-[-5%] w-[520px] h-[520px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(201,162,39,0.12) 0%, transparent 68%)" }}
        />
        <div
          className="absolute bottom-[-15%] left-[5%] w-[360px] h-[360px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(244,162,39,0.07) 0%, transparent 68%)" }}
        />
      </div>

      <div className={`relative max-w-7xl mx-auto px-6 lg:px-10 grid ${illustration ? "lg:grid-cols-2 text-center lg:text-left" : "grid-cols-1 text-center"} gap-12 items-center`}>
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className={!illustration ? "flex flex-col items-center" : ""}>
          <motion.span variants={itemVariants} className="text-xs font-bold tracking-widest uppercase text-[var(--ch-gold-500)] mb-4 block">
            <DecodeText text={eyebrow} speed={35} />
          </motion.span>
          <motion.h1 variants={itemVariants} className="font-sora text-4xl md:text-5xl font-extrabold text-white leading-tight mb-5">
            {typeof title === "string" ? <DecodeText text={title} speed={40} /> : title}
          </motion.h1>
          <motion.p variants={itemVariants} className={`text-gray-400 text-lg max-w-lg mb-8 ${!illustration ? "mx-auto" : "mx-auto lg:mx-0"}`}>
            {subtitle}
          </motion.p>
          {children && <motion.div variants={itemVariants}>{children}</motion.div>}
        </motion.div>

        {illustration && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:block"
          >
            {illustration}
          </motion.div>
        )}
      </div>
    </section>
  );
}
