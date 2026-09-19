"use client";

import { motion } from "framer-motion";

const steps = [
  {
    number: "1",
    title: "Choose & Personalize",
    description:
      "Pick the gender (or twins!), add a personal message, and get a link with your family name.",
    icon: "\uD83E\uDDC1",
  },
  {
    number: "2",
    title: "Get Your Link",
    description:
      "After payment, your personalized reveal link is emailed to you. Share it with family and friends!",
    icon: "\uD83D\uDD17",
  },
  {
    number: "3",
    title: "Scratch or Shake!",
    description:
      "Your loved ones scratch the cupcake to uncover the big surprise! On mobile, they can also shake or tap to reveal.",
    icon: "\uD83C\uDF89",
  },
];

export default function HowItWorks() {
  return (
    <section className="py-20 bg-bg-lavender/50">
      <div className="section-container">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl sm:text-4xl font-bold text-center mb-14"
        >
          How It <span className="text-gradient-brand">Works</span>
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, i) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="glass-card p-8 text-center group hover:shadow-glass-lg transition-all duration-300"
            >
              <div className="text-5xl mb-4">{step.icon}</div>
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gradient-brand text-white font-bold text-sm mb-4">
                {step.number}
              </div>
              <h3 className="text-xl font-bold mb-3 font-heading">
                {step.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
