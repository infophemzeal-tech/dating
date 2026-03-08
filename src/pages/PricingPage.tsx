import { motion } from "framer-motion";
import { Heart, Check, Sparkles, Crown, Shield, MessageCircle, Users, Star } from "lucide-react";
import CoinShopSection from "@/components/CoinShopSection";
import RuNoLogo from "@/components/RuNoLogo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useNavigate, Link } from "react-router-dom";
import MobileNav from "@/components/MobileNav";

const Header = () => {
  const navigate = useNavigate();
  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-header">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/"><RuNoLogo size="md" /></Link>
        <nav className="hidden md:flex items-center gap-8">
          <Link to="/#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-300">Features</Link>
          <Link to="/pricing" className="text-sm font-medium text-foreground transition-colors">Upgrade</Link>
          
        </nav>
        <div className="hidden md:flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/login")}>Sign In</Button>
          <Button variant="hero" size="sm" onClick={() => navigate("/onboarding")}>Get Started</Button>
        </div>
        <MobileNav />
      </div>
    </header>);

};

const plans = [
{
  name: "Free Signup", description: "Start your journey", price: "Free", period: "", popular: false,
  features: ["20 Run₡ on signup", "20 free swipes", "3 free messages", "Create your profile", "Browse & discover matches"],
  limitations: ["Limited messaging", "No voice/video calls"],
  cta: "Sign Up Free", variant: "outline" as const
},
{
  name: "Monthly", description: "Most popular choice", price: "₦4,500", period: "/month", popular: true,
  features: ["120 Run₡ included", "Unlimited swipes", "Unlimited messaging", "Voice calls (10 Run₡ / 5 min)", "Video calls (20 Run₡ / 5 min)", "See who liked you", "Advanced AI matching", "Priority in search results"],
  limitations: [], cta: "Go Monthly", variant: "hero" as const
},
{
  name: "Annual", description: "Best value — save more", price: "₦36,000", period: "/year", popular: false,
  features: ["1,700 Run₡ included", "500 Run₡ bonus on signup", "100 Run₡ monthly thereafter", "All Monthly features", "Exclusive events access", "Profile verified badge", "Priority support", "AI-powered icebreakers"],
  limitations: [], cta: "Go Annual", variant: "premium" as const
}];


const PricingCard = ({ plan, index }: {plan: typeof plans[0];index: number;}) => {
  const navigate = useNavigate();
  return (
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }} className="relative group">
      {plan.popular &&
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
          <Badge className="bg-gradient-hero text-primary-foreground border-0 px-4 py-1 shadow-glow">
            <Sparkles className="w-3 h-3 mr-1" />Most Popular
          </Badge>
        </div>
      }
      <Card variant={plan.popular ? "elevated" : "default"}
      className={`h-full flex flex-col transition-all duration-500 ${
      plan.popular ? "border-primary/30 scale-105 shadow-glow-lg" : "group-hover:shadow-elevated group-hover:-translate-y-1"}`
      }>
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4">
            {plan.name === "Free Signup" &&
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                <Heart className="w-7 h-7 text-muted-foreground" />
              </div>
            }
            {plan.name === "Monthly" &&
            <div className="w-14 h-14 rounded-2xl bg-gradient-hero flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                <Star className="w-7 h-7 text-primary-foreground" />
              </div>
            }
            {plan.name === "Annual" &&
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gold to-gold-light flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                <Crown className="w-7 h-7 text-foreground" />
              </div>
            }
          </div>
          <CardTitle className="font-serif text-2xl">{plan.name}</CardTitle>
          <CardDescription>{plan.description}</CardDescription>
          <div className="mt-4">
            <span className="font-serif text-5xl font-bold">{plan.price}</span>
            <span className="text-muted-foreground ml-1">{plan.period}</span>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col pt-6">
          <ul className="space-y-3 flex-1">
            {plan.features.map((feature) =>
            <li key={feature} className="flex items-start gap-3">
                <Check className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                <span className="text-sm">{feature}</span>
              </li>
            )}
            {plan.limitations.map((limitation) =>
            <li key={limitation} className="flex items-start gap-3 opacity-40">
                <div className="w-5 h-5 shrink-0 mt-0.5 flex items-center justify-center">
                  <div className="w-1.5 h-0.5 bg-muted-foreground rounded" />
                </div>
                <span className="text-sm">{limitation}</span>
              </li>
            )}
          </ul>
          <Button variant={plan.variant} size="lg" className="w-full mt-8 group"
          onClick={() => navigate("/onboarding")}>
            {plan.cta}
          </Button>
        </CardContent>
      </Card>
    </motion.div>);

};

const FAQSection = () => {
  const faqs = [
  { question: "Can I cancel anytime?", answer: "Yes! You can cancel your subscription at any time. You'll continue to have access to premium features until the end of your billing period." },
  { question: "Is there a free trial?", answer: "We offer a 7-day free trial for Premium when you sign up. No credit card required for the trial." },
  { question: "What payment methods do you accept?", answer: "We accept all major credit cards, PayPal, and Apple Pay. All payments are securely processed." },
  { question: "Can I switch plans?", answer: "Absolutely! You can upgrade or downgrade your plan at any time. Changes take effect at your next billing cycle." }];


  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }} className="text-center mb-12">
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider mb-4">FAQ</span>
          <h2 className="font-serif text-3xl md:text-4xl font-semibold">Frequently Asked Questions</h2>
        </motion.div>
        <div className="max-w-2xl mx-auto space-y-4">
          {faqs.map((faq, index) =>
          <motion.div key={faq.question} initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}>
              <Card variant="soft" className="p-6 hover:shadow-soft transition-all duration-500">
                <h3 className="font-semibold mb-2">{faq.question}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{faq.answer}</p>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </section>);

};

const TrustSection = () => {
  const trustItems = [
  { icon: Shield, text: "Secure payments" },
  { icon: Users, text: "50,000+ happy members" },
  { icon: MessageCircle, text: "24/7 support" }];


  return (
    <section className="py-16 border-t border-border/50">
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap justify-center gap-8 md:gap-16">
          {trustItems.map((item) =>
          <div key={item.text} className="flex items-center gap-3 text-muted-foreground">
              <item.icon className="w-5 h-5" />
              <span className="text-sm font-medium">{item.text}</span>
            </div>
          )}
        </div>
      </div>
    </section>);

};

const Footer = () =>
<footer className="py-16 bg-muted/30 border-t border-border/50">
    <div className="container mx-auto px-4">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <Link to="/"><RuNoLogo size="sm" /></Link>
        <nav className="flex items-center gap-6 text-sm text-muted-foreground">
          <a href="#" className="hover:text-foreground transition-all duration-300">Privacy</a>
          <a href="#" className="hover:text-foreground transition-all duration-300">Terms</a>
          <a href="#" className="hover:text-foreground transition-all duration-300">Safety</a>
          <a href="#" className="hover:text-foreground transition-all duration-300">Support</a>
        </nav>
        <p className="text-sm text-muted-foreground">© 2025 RUNO. Made with love.</p>
      </div>
    </div>
  </footer>;


const PricingPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <section className="pt-32 pb-16 bg-gradient-sunset relative overflow-hidden">
        <div className="absolute inset-0 dot-pattern opacity-20" />
        <div className="absolute top-20 -right-20 w-72 h-72 bg-primary/5 animate-blob-morph animate-float-slow" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Badge className="mb-6 bg-primary/10 text-primary border-primary/20">
              <Crown className="w-3 h-3 mr-1" />Simple, transparent pricing
            </Badge>
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-semibold mb-4">
              Find the plan that's <span className="text-gradient-hero">right for you</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Whether you're just starting or ready to find your perfect match, we have a plan for every stage of your journey.
            </p>
          </motion.div>
        </div>
      </section>
      <section className="py-16 -mt-8">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan, index) =>
            <PricingCard key={plan.name} plan={plan} index={index} />
            )}
          </div>
        </div>
      </section>
      <TrustSection />
      <CoinShopSection />
      <FAQSection />
      <Footer />
    </div>);

};

export default PricingPage;