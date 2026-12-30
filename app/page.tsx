import AiWork from "./components/AiWork";
import AlsoBuilt from "./components/AlsoBuilt";
import Contact, { Footer } from "./components/Contact";
import Education from "./components/Education";
import Experience from "./components/Experience";
import FeaturedWork from "./components/FeaturedWork";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Skills from "./components/Skills";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <FeaturedWork />
        <AiWork />
        <Experience />
        <AlsoBuilt />
        <Skills />
        <Education />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
