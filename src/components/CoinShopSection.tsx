import { motion } from "framer-motion";
import { Coins, MessageCircle, Sparkles, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import giftCake from "@/assets/gift-cake.png";
import giftRose from "@/assets/gift-rose.png";
import giftLove from "@/assets/gift-love.png";
import giftLion from "@/assets/gift-lion.jpg";
import giftRing from "@/assets/gift-ring.png";
import giftCrown from "@/assets/gift-crown.jpg";

const coinPackages = [
  { coins: 100, price: "₦2,500", label: "Starter Pack", popular: false, color: "🟢" },
  { coins: 300, price: "₦6,500", label: "Growth Pack", popular: true, color: "🔵" },
  { coins: 800, price: "₦15,000", label: "Connection Pack", popular: false, color: "🟣" },
];

const gifts = [
  { name: "Cake", image: giftCake, cost: 5 },
  { name: "Rose", image: giftRose, cost: 10 },
  { name: "Love", image: giftLove, cost: 10 },
  { name: "Lion", image: giftLion, cost: 15 },
  { name: "Ring", image: giftRing, cost: 25 },
  { name: "Crown", image: giftCrown, cost: 25 },
];

const extras = [
  { name: "Voice Call", description: "5 minutes of voice calling", cost: 10, icon: MessageCircle },
  { name: "Video Call", description: "5 minutes of video calling", cost: 20, icon: Zap },
  { name: "Profile Boost", description: "Get seen by 10x more people for 1 hour", cost: 50, icon: Sparkles },
];

const CoinShopSection = () => {
  return (
    <>
      {/* Coin Packages */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
              <Coins className="w-3 h-3 mr-1" />
              RunoCoin Shop
            </Badge>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold mb-3">
              For Deeper <span className="text-gradient-hero">Connects</span>
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Use RunoCoins for voice & video calls, gifts, boosts, and more.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
            {coinPackages.map((pkg, i) => (
              <motion.div
                key={pkg.coins}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <Card
                  variant={pkg.popular ? "elevated" : "interactive"}
                  className={`text-center relative ${pkg.popular ? "border-primary/30 shadow-glow" : ""}`}
                >
                  {pkg.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                       <Badge className="bg-gradient-hero text-primary-foreground border-0 text-xs px-2">
                         Most Popular
                       </Badge>
                    </div>
                  )}
                  <CardContent className="p-5 pt-6">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                      <Coins className="w-5 h-5 text-primary" />
                    </div>
                     <p className="font-serif text-2xl font-bold">{pkg.coins} Run₡</p>
                     <p className="text-xs text-muted-foreground mb-1">{pkg.label}</p>
                    <p className="font-semibold text-lg text-primary">{pkg.price}</p>
                    <Button variant="outline" size="sm" className="w-full mt-3 text-xs">
                      Buy
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Virtual Gifts */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl md:text-4xl font-semibold mb-3">
              Send Virtual Gifts
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Express your feelings with premium gifts. Make someone's day special.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 max-w-4xl mx-auto">
            {gifts.map((gift, i) => (
              <motion.div
                key={gift.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
              >
                <Card variant="interactive" className="text-center">
                  <CardContent className="p-4">
                    <div className="w-14 h-14 rounded-full overflow-hidden bg-muted flex items-center justify-center mx-auto mb-2">
                      <img src={gift.image} alt={gift.name} className="w-full h-full object-cover" />
                    </div>
                    <p className="font-medium text-sm">{gift.name}</p>
                    <div className="flex items-center justify-center gap-1 mt-1">
                      <Coins className="w-3 h-3 text-primary" />
                      <span className="text-xs font-semibold text-primary">{gift.cost}</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Extra Purchases */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl md:text-4xl font-semibold mb-3">
              Power-Ups & Extras
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Boost your experience with extra chats, super likes, and visibility boosts.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
            {extras.map((extra, i) => (
              <motion.div
                key={extra.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <Card variant="interactive">
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <extra.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{extra.name}</p>
                      <p className="text-xs text-muted-foreground">{extra.description}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="flex items-center gap-1">
                        <Coins className="w-3 h-3 text-primary" />
                        <span className="font-bold text-sm text-primary">{extra.cost}</span>
                      </div>
                      <Button variant="outline" size="sm" className="mt-1 text-xs h-7 px-2">
                        Buy
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default CoinShopSection;
