import BackendWork from "./components/BackendWork";
import ChatbotWork from "./components/ChatbotWork";
import Contact from "./components/Contact";
import Experience from "./components/Experience";
import FeaturedWork from "./components/FeaturedWork";
import Header from "./components/Header";
import Hero from "./components/Hero";
import HowIShip from "./components/HowIShip";
import Learning from "./components/Learning";
import { Panels } from "./components/Panels";
import Skills from "./components/Skills";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Panels id="work">
          <FeaturedWork />
          <ChatbotWork />
          <BackendWork />
        </Panels>
        <Learning />
        <HowIShip />
        <Experience />
        <Skills />
        <Contact />
      </main>
    </>
  );
}
