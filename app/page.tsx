import Contact from "./components/Contact";
import Experience from "./components/Experience";
import Header from "./components/Header";
import Hero from "./components/Hero";
import HowIShip from "./components/HowIShip";
import Skills from "./components/Skills";
import Work from "./components/work/Work";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Work />
        <Experience />
        <HowIShip />
        <Skills />
        <Contact />
      </main>
    </>
  );
}
