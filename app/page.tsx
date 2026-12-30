import AlsoBuilt from "./components/AlsoBuilt";
import ChatbotWork from "./components/ChatbotWork";
import Contact, { Footer } from "./components/Contact";
import Education from "./components/Education";
import Experience from "./components/Experience";
import FeaturedWork from "./components/FeaturedWork";
import Header from "./components/Header";
import Hero from "./components/Hero";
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
        </Panels>
        <Learning />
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
