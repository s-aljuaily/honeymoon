import { useQuery, useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Home, Heart, Send, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import type { LoveMessage } from "@shared/schema";
import logoImg from "@assets/Sulaiman_and_Esraa-02_1772359174753.png";

function FloatingHearts() {
  const [hearts, setHearts] = useState<Array<{ id: number; x: number; delay: number; size: number }>>([]);

  useEffect(() => {
    const generated = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 5,
      size: 12 + Math.random() * 16,
    }));
    setHearts(generated);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {hearts.map((h) => (
        <motion.div
          key={h.id}
          className="absolute text-rose-300/20"
          style={{ left: `${h.x}%`, bottom: "-20px" }}
          animate={{
            y: [0, -window.innerHeight - 100],
            opacity: [0, 0.6, 0],
            rotate: [0, 360],
          }}
          transition={{
            duration: 8 + Math.random() * 6,
            delay: h.delay,
            repeat: Infinity,
            ease: "easeOut",
          }}
        >
          <Heart style={{ width: h.size, height: h.size }} fill="currentColor" />
        </motion.div>
      ))}
    </div>
  );
}

function MessageBubble({ message, currentUser }: { message: LoveMessage; currentUser: string }) {
  const isSulaiman = message.author === "سليمان";
  const isOwn = message.author === currentUser;

  const likeMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PATCH", `/api/love-messages/${message.id}/like`, { author: currentUser });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/love-messages"] });
    },
  });

  const isLiked = message.likedBy?.includes(currentUser);
  const formattedDate = message.createdAt ? new Date(message.createdAt).toLocaleDateString("ar-SA", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`flex ${isOwn ? "justify-start" : "justify-end"} mb-4`}
    >
      <div className={`max-w-[80%] ${isOwn ? "order-1" : "order-1"}`}>
        <div className={`rounded-2xl px-4 py-3 shadow-sm ${
          isSulaiman
            ? "bg-gradient-to-bl from-[#14b8a6]/15 to-[#14b8a6]/5 border border-[#14b8a6]/25"
            : "bg-gradient-to-bl from-rose-50 to-rose-100/50 border border-rose-200"
        }`}>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary" className={`text-xs gap-1 ${isSulaiman ? "bg-[#14b8a6]/20 text-[#0d7268]" : "bg-rose-100 text-rose-700"}`}>
              <User className="w-3 h-3" />
              {message.author}
            </Badge>
            <span className="text-xs text-gray-400">{formattedDate}</span>
          </div>
          <p className="text-[#2a5a6e] leading-relaxed whitespace-pre-wrap" data-testid={`text-message-${message.id}`}>
            {message.content}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <button
              onClick={() => likeMutation.mutate()}
              className={`flex items-center gap-1 text-sm transition-all ${isLiked ? "text-rose-500" : "text-gray-400 hover:text-rose-400"}`}
              data-testid={`button-like-message-${message.id}`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? "fill-rose-500" : ""}`} />
              {message.likes > 0 && <span>{message.likes}</span>}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function LoveLetter() {
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState("سليمان");
  const [newMessage, setNewMessage] = useState("");

  const { data: messages, isLoading } = useQuery<LoveMessage[]>({ queryKey: ["/api/love-messages"] });

  const sendMessage = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/love-messages", { author: currentUser, content: newMessage });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/love-messages"] });
      setNewMessage("");
      toast({ title: "تم إرسال الرسالة" });
    },
  });

  const loveLetterLines = [
    "زوجتي العزيزة إسراء",
    "",
    "كل يوم يمضي يزيدني يقينًا بأنك أعظم اختياراتي،",
    "وبداخلي أعماق سكنت وتغلغلت قلبي حبًا وعشقًا",
    "",
    "حينما أعود بذاكرتي إلى اللحظات التي عشناها،",
    "أبتسم، وأطمئن",
    "وأحمد الله كثيرًا على هذا التيسير والتسخير وكل أمر جميل",
    "",
    "وأمضي مطمئنًا بأن القادم لبعضنا أجمل ولحظاتنا أعظم",
    "تفاصيلنا معاً تُنسج خطوة بخطوة",
    "(وقلبنا) وأرواحنا رسمت وحفرت بأسمى معاني الحب",
    "",
    "\"فالحياة معك هي التي أريدها\"",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fdf5f0] to-[#f5e6de]" dir="rtl">
      <FloatingHearts />

      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-lg border-b border-rose-100/50 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <Link href="/">
            <Button size="icon" variant="ghost" data-testid="button-go-home">
              <Home className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <img src={logoImg} alt="Logo" className="h-7 w-auto" />
            <h1 className="text-lg font-bold text-[#2a5a6e]">رسائل حب</h1>
          </div>
          <div className="w-9" />
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-8 md:py-14 relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="text-center space-y-6 mb-16"
        >
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: "spring" }}>
            <Heart className="w-14 h-14 mx-auto text-rose-400 fill-rose-400" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 md:p-12 border border-rose-100/50 shadow-lg shadow-rose-100/20"
          >
            <div className="space-y-1">
              {loveLetterLines.map((line, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + i * 0.08 }}
                  className={`leading-loose ${
                    i === 0 ? "text-2xl md:text-3xl font-bold text-rose-600 mb-4" :
                    line === "" ? "h-3" :
                    line.startsWith('"') ? "text-xl md:text-2xl font-bold text-[#14b8a6] mt-4" :
                    "text-lg md:text-xl text-[#2a5a6e]"
                  }`}
                >
                  {line}
                </motion.p>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2 }}
              className="border-t border-[#14b8a6]/20 pt-6 mt-8"
            >
              <p className="text-[#14b8a6] font-bold text-lg">زوجك وشريكك المحب</p>
              <p className="text-gray-400 text-sm mt-1">سليمان</p>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.2 }}
            className="flex justify-center gap-2"
          >
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 1.5, delay: i * 0.2, repeat: Infinity }}
              >
                <Heart className="w-4 h-4 text-rose-300 fill-rose-300" />
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-6"
        >
          <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-[#2a5a6e] mb-2">رسائل بيننا</h2>
            <p className="text-gray-500">شاركوا رسائلكم الخاصة</p>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-rose-100/30 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-sm text-gray-500">أنت:</span>
              <Select value={currentUser} onValueChange={setCurrentUser}>
                <SelectTrigger className="w-36" data-testid="select-current-user">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="سليمان">سليمان</SelectItem>
                  <SelectItem value="إسراء">إسراء</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 min-h-[200px] max-h-[400px] overflow-y-auto mb-4 px-2" data-testid="messages-container">
              {isLoading && <div className="text-center text-gray-400 py-8">جاري التحميل...</div>}
              <AnimatePresence>
                {messages?.map((msg) => (
                  <MessageBubble key={msg.id} message={msg} currentUser={currentUser} />
                ))}
              </AnimatePresence>
              {messages && messages.length === 0 && !isLoading && (
                <div className="text-center text-gray-400 py-8">لا توجد رسائل بعد، ابدأ بإرسال رسالتك الأولى</div>
              )}
            </div>

            <div className="flex gap-2 items-end">
              <Textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="اكتب رسالتك هنا..."
                className="flex-1 min-h-[60px] resize-none"
                data-testid="input-love-message"
              />
              <Button
                onClick={() => sendMessage.mutate()}
                disabled={!newMessage.trim() || sendMessage.isPending}
                className="bg-[#14b8a6] hover:bg-[#0d9488] shrink-0"
                data-testid="button-send-message"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
