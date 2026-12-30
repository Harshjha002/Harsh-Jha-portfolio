import { aiProjects } from "@/lib/projects";
import ChatDemo from "./ChatDemo";
import { Panel, PanelFoot } from "./Panels";
import { Container, ExternalLink, PanelHead } from "./ui";

export default function ChatbotWork() {
  const project = aiProjects[0];

  return (
    <Panel id={project.slug} label="chatbot-heading">
      <Container>
        <PanelHead id="chatbot-heading" project={project} line="ai" />
        <ChatDemo />
        <PanelFoot stack={project.stack} links={<ExternalLink href={project.github}>Source on GitHub</ExternalLink>}>
          {[project.summary, ...(project.details ?? [])].map((text) => (
            <p key={text} className="mt-6 max-w-[68ch] leading-relaxed">
              {text}
            </p>
          ))}
        </PanelFoot>
      </Container>
    </Panel>
  );
}
