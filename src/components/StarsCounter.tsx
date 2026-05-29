import { Star } from "lucide-react";
import { motion } from "framer-motion";

export function StarsCounter({ count }: { count: number }) {
  return (
    <motion.div
      key={count}
      initial={{ scale: 1 }}
      animate={{ scale: [1, 1.15, 1] }}
      transition={{ duration: 0.4 }}
      className="inline-flex items-center gap-1.5 bg-[var(--gold)]/15 text-[var(--gold-foreground)] px-3 py-1.5 rounded-full font-bold text-sm border border-[var(--gold)]/30"
    >
      <Star className="size-4 fill-[var(--gold)] text-[var(--gold)]" />
      <span>{count.toLocaleString()}</span>
    </motion.div>
  );
}
