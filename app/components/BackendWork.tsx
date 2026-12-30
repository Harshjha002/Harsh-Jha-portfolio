import { alsoBuiltProjects } from "@/lib/projects";
import { AskScene, FinanceScene, WalletScene } from "./BackendScenes";
import { Panel, PanelFoot } from "./Panels";
import { Container, ExternalLink } from "./ui";

const scenes: Record<string, () => React.ReactNode> = {
  "nivora-finance": FinanceScene,
  "nivora-ask": AskScene,
  "nivora-wallet": WalletScene,
};

/** Finance, Ask and Wallet: one large line and one large animation each. */
export default function BackendWork() {
  return alsoBuiltProjects.map((project) => {
    const Scene = scenes[project.slug];
    const heading = `${project.slug}-heading`;
    return (
      <Panel key={project.slug} id={project.slug} label={heading}>
        <Container>
          <h2 id={heading} className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
            {project.title}
          </h2>
          <p className="mt-1 text-muted">{project.subtitle}</p>
          <p className="line-type mt-6 whitespace-pre-line font-heading font-semibold lg:mt-8 short:mt-4">{project.line}</p>
          <div className="mt-8 lg:mt-12 short:mt-7">
            <Scene />
          </div>
          <PanelFoot stack={project.stack} links={<ExternalLink href={project.github}>Source on GitHub</ExternalLink>}>
            <p className="mt-6 max-w-[68ch] leading-relaxed">{project.summary}</p>
          </PanelFoot>
        </Container>
      </Panel>
    );
  });
}
