import { aiProjects } from "@/lib/projects";
import ChatDemo from "./ChatDemo";
import { Panel, PanelFoot } from "./Panels";
import { ExternalLink, PanelBody } from "./ui";

export default function ChatbotWork() {
  const project = aiProjects[0];

  return (
    <Panel id={project.slug} label="chatbot-heading">
      <PanelBody id="chatbot-heading" project={project} line="ai" scene={<ChatDemo />}>
        <PanelFoot stack={project.stack} links={<ExternalLink href={project.github}>Source on GitHub</ExternalLink>}>
          {[project.summary, ...(project.details ?? [])].map((text) => (
            <p key={text} className="mt-6 max-w-[68ch] leading-relaxed">
              {text}
            </p>
          ))}
        </PanelFoot>
      </PanelBody>
    </Panel>
  );
}
