import Navbar from '../components/Navbar.jsx';
import Hero from '../components/Hero.jsx';
import Showcase from '../components/Showcase.jsx';
import Stats from '../components/Stats.jsx';
import Models from '../components/Models.jsx';
import Features from '../components/Features.jsx';
import Testimonials from '../components/Testimonials.jsx';
import HowItWorks from '../components/HowItWorks.jsx';
import Pricing from '../components/Pricing.jsx';
import FAQ from '../components/FAQ.jsx';
import CTA from '../components/CTA.jsx';
import Footer from '../components/Footer.jsx';

export default function Landing() {
  return (
    <div className="min-h-screen bg-ink-950">
      <Navbar />
      <main>
        <Hero />
        <Showcase />
        <Stats />
        <Models />
        <Features />
        <Testimonials />
        <HowItWorks />
        <Pricing />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
