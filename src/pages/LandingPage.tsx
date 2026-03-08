import { motion } from "framer-motion";
import { Heart, Shield, Users, Sparkles, ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-couple-african.jpg";
import profileAfrican1 from "@/assets/profile-african-1.jpg";
import profileAfrican2 from "@/assets/profile-african-2.jpg";
import profileAfrican3 from "@/assets/profile-african-3.jpg";
import profileAfrican5 from "@/assets/profile-african-5.jpg";
import { useNavigate, Link } from "react-router-dom";
import RuNoLogo from "@/components/RuNoLogo";
import MobileNav from "@/components/MobileNav";

const Header = () => {
  const navigate = useNavigate();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-header">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/">
          <RuNoLogo size="md" />
        </Link>
        <nav className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-300">Features</a>
          <Link to="/pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-300">Upgrade</Link>
          
        </nav>
        <div className="hidden md:flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/login")}>
            Sign In
          </Button>
          <Button variant="hero" size="sm" onClick={() => navigate("/login?view=signup")}>
            Get Started
          </Button>
        </div>
        <MobileNav />
      </div>
    </header>);

};

const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-20 -left-32 w-96 h-96 bg-primary/5 animate-blob-morph animate-float-slow" />
      <div className="absolute bottom-20 -right-32 w-80 h-80 bg-accent/5 animate-blob-morph animate-float-delayed" />
      <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-secondary/5 animate-blob-morph animate-float" />
      
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-sunset" />
      <div className="absolute inset-0 dot-pattern opacity-40" />
      
      {/* Hero image */}
      <div className="absolute right-0 top-0 w-full h-full lg:w-2/3">
        <div className="relative h-full">
          <img
            src={heroImage}
            alt="Happy African couple walking together in a garden"
            className="w-full h-full object-cover opacity-30 lg:opacity-50" />
          
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-background/30" />
        </div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
            
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary/10 backdrop-blur-sm border border-primary/10 text-primary text-sm font-medium mb-8">
              
              <Sparkles className="w-4 h-4" />
              A new chapter begins here
            </motion.span>
            
            <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl font-semibold leading-[1.1] mb-6 tracking-tight">
              Love doesn't end.<br />
              <span className="text-gradient-hero">It transforms.</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-lg leading-relaxed">
              A safe, thoughtful space for widows, widowers, single parents, and divorcees 
              ready to find meaningful connection again.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button variant="hero" size="xl" onClick={() => navigate("/login?view=signup")} className="group">
                Start Your Journey
                <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button variant="outline" size="xl" onClick={() => navigate("/discover")} className="backdrop-blur-sm">
                Explore Profiles
              </Button>
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="flex items-center gap-6 mt-12">
              
              <div className="flex -space-x-3">
                {[profileAfrican1, profileAfrican2, profileAfrican3, profileAfrican5].map((src, i) =>
                <img
                  key={i}
                  src={src}
                  alt="RUNO member"
                  className="w-10 h-10 rounded-full border-2 border-background shadow-soft object-cover" />

                )}
              </div>
              <div className="h-8 w-px bg-border" />
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">50,000+</span> meaningful connections made
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>
      
      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-muted/30 to-transparent" />
    </section>);

};

const features = [
{
  icon: Shield,
  title: "Safe & Verified",
  description: "Every profile is verified. Advanced AI moderation keeps our community secure and authentic.",
  color: "sage"
},
{
  icon: Heart,
  title: "Emotionally Aware",
  description: "Matching based on emotional readiness, life stage, and genuine compatibility—not just photos.",
  color: "terracotta"
},
{
  icon: Users,
  title: "Community First",
  description: "Share stories, join support groups, and connect with others who truly understand your journey.",
  color: "blush"
}];


const FeaturesSection = () => {
  return (
    <section id="features" className="py-28 bg-muted/30 relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-primary/3 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/3 rounded-full blur-3xl" />
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16">
          
          <span className="inline-block px-4 py-1.5 rounded-full bg-secondary/10 text-secondary text-xs font-semibold uppercase tracking-wider mb-4">
            Why RUNO
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-semibold mb-4">
            Designed for <span className="text-gradient-hero">real connection</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            We've reimagined dating with emotional intelligence at its core
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) =>
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.15 }}
            className="group relative bg-card rounded-3xl p-8 shadow-card hover:shadow-elevated transition-all duration-500 hover:-translate-y-2 border border-border/50">
            
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className={`w-14 h-14 rounded-2xl bg-${feature.color}-light flex items-center justify-center mb-6 transition-transform duration-500 group-hover:scale-110`}>
                  <feature.icon className={`w-7 h-7 text-${feature.color}`} />
                </div>
                <h3 className="font-serif text-2xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>);

};

const HowItWorksSection = () => {
  const steps = [
  { number: "01", title: "Create Your Profile", description: "Share your story, interests, and what you're looking for in a partner." },
  { number: "02", title: "Get Matched", description: "Our AI finds compatible matches based on values, life stage, and emotional readiness." },
  { number: "03", title: "Start Conversations", description: "Use guided prompts and icebreakers to spark genuine connections." },
  { number: "04", title: "Build Something Real", description: "Move from chat to voice, video, and eventually meeting in person." }];


  return (
    <section className="py-28 relative">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16">
          
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider mb-4">
            How it works
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-semibold mb-4">
            Four simple steps
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            To finding your next chapter
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) =>
          <motion.div
            key={step.number}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
            className="relative group">
            
              <div className="absolute -top-2 -left-2 w-16 h-16 rounded-2xl bg-primary/5 group-hover:bg-primary/10 transition-colors duration-500" />
              <div className="relative z-10">
                <span className="font-serif text-5xl font-bold text-gradient-hero opacity-30">{step.number}</span>
                <h3 className="font-serif text-xl font-semibold mt-2 mb-2">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
              </div>
              {index < steps.length - 1 &&
            <div className="hidden lg:block absolute top-8 -right-4 w-8 h-px bg-gradient-to-r from-border to-transparent" />
            }
            </motion.div>
          )}
        </div>
      </div>
    </section>);

};

const testimonials = [
{
  name: "Funke A.",
  age: 38,
  location: "Lagos",
  photo: profileAfrican1,
  quote: "After my divorce, I thought love was done with me. RUNO showed me that the best chapter was still unwritten. I met someone who truly understands my journey.",
  stars: 5
},
{
  name: "Tunde O.",
  age: 45,
  location: "Abuja",
  photo: profileAfrican2,
  quote: "As a widower with kids, dating felt impossible. RUNO's community made me feel safe to open up again. I've found a partner who loves my children like her own.",
  stars: 5
},
{
  name: "Amaka E.",
  age: 41,
  location: "Port Harcourt",
  photo: profileAfrican5,
  quote: "The thoughtful matching on RUNO is unmatched. No superficial swiping — just real people ready for real love. I'm grateful every day for this platform.",
  stars: 5
}];


const TestimonialsSection = () => {
  return (
    <section className="py-28 bg-muted/30 relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-72 h-72 bg-primary/3 rounded-full blur-3xl" />
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16">
          
          <span className="inline-block px-4 py-1.5 rounded-full bg-accent/10 text-accent text-xs font-semibold uppercase tracking-wider mb-4">
            Success Stories
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-semibold mb-4">
            Real people, <span className="text-gradient-hero">real love</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Hear from members who found their second chance at happiness
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((t, index) =>
          <motion.div
            key={t.name}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.15 }}
            className="bg-card rounded-3xl p-8 shadow-card border border-border/50 relative">
            
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.stars }).map((_, i) =>
              <Star key={i} className="w-4 h-4 fill-primary text-primary" />
              )}
              </div>
              <p className="text-foreground leading-relaxed mb-6 italic">"{t.quote}"</p>
              <div className="flex items-center gap-3">
                <img src={t.photo} alt={t.name} className="w-12 h-12 rounded-full object-cover border-2 border-primary/20" />
                <div>
                  <p className="font-semibold text-foreground">{t.name}</p>
                  <p className="text-sm text-muted-foreground">{t.age}, {t.location}</p>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>);

};

const CTASection = () => {
  const navigate = useNavigate();

  return (
    <section className="py-28 bg-gradient-hero relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-10 left-10 w-32 h-32 bg-primary-foreground/5 rounded-full blur-2xl" />
      <div className="absolute bottom-10 right-10 w-48 h-48 bg-primary-foreground/5 rounded-full blur-3xl" />
      
      <div className="container mx-auto px-4 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}>
          
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}>
            
            <Heart className="w-16 h-16 text-primary-foreground/60 mx-auto mb-8" />
          </motion.div>
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl font-semibold text-primary-foreground mb-6">
            Ready for a new beginning?
          </h2>
          <p className="text-lg text-primary-foreground/80 max-w-xl mx-auto mb-10 leading-relaxed">
            Join thousands of others who've found love, friendship, and understanding on RUNO.
          </p>
          <Button
            variant="soft"
            size="xl"
            className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 shadow-elevated group"
            onClick={() => navigate("/login?view=signup")}>
            
            Create Your Free Profile
            <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
          </Button>
        </motion.div>
      </div>
    </section>);

};

const Footer = () => {
  return (
    <footer className="py-16 bg-muted/30 border-t border-border/50">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <RuNoLogo size="sm" />
          <nav className="flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-all duration-300">Privacy</a>
            <a href="#" className="hover:text-foreground transition-all duration-300">Terms</a>
            <a href="#" className="hover:text-foreground transition-all duration-300">Safety</a>
            <a href="#" className="hover:text-foreground transition-all duration-300">Support</a>
          </nav>
          <p className="text-sm text-muted-foreground">
            © 2025 RUNO. Made with love.
          </p>
        </div>
      </div>
    </footer>);

};

const LandingPage = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <CTASection />
      <Footer />
    </div>);

};

export default LandingPage;