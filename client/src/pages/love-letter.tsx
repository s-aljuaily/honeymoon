import { motion } from "framer-motion";
import { Home, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import messageImg from "@assets/2_1772358261682.jpg";

export default function LoveLetter() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f5f0eb] to-[#e8e0d8] dark:from-[#1a1a2e] dark:to-[#16213e]" dir="rtl">
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-[#1a1a2e]/80 backdrop-blur-lg border-b border-white/30 dark:border-white/10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <Link href="/">
            <Button size="icon" variant="ghost" data-testid="button-go-home">
              <Home className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-lg font-bold text-[#2a5a6e] dark:text-[#7dd3e8]">رسالة حب</h1>
          <div className="w-9" />
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-12 md:py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="text-center space-y-8"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring" }}
          >
            <Heart className="w-16 h-16 mx-auto text-rose-400 fill-rose-400" />
          </motion.div>

          <div className="rounded-2xl overflow-hidden">
            <img src={messageImg} alt="رسالة" className="w-full h-auto" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white/60 dark:bg-white/5 backdrop-blur-sm rounded-2xl p-8 md:p-12 border border-white/40 dark:border-white/10"
          >
            <p className="text-xl md:text-2xl leading-loose text-[#2a5a6e] dark:text-[#b8d4e3] font-medium mb-8">
              هذه الرحلة ليست مجرد انتقال بين مدن
              <br />
              بل بداية فصل جديد من حياتنا
              <br />
              نسأل الله أن يجعلها رحلة بركة وطمأنينة
              <br />
              وذكريات تبقى في القلب والروح
            </p>

            <div className="border-t border-[#2a7f8f]/20 pt-6">
              <p className="text-[#2a7f8f] dark:text-[#7dd3e8] font-bold text-lg">زوجك المحب</p>
              <p className="text-muted-foreground text-sm mt-1">سليمان</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="flex justify-center gap-2"
          >
            {[...Array(3)].map((_, i) => (
              <Heart
                key={i}
                className="w-4 h-4 text-rose-300 fill-rose-300"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
