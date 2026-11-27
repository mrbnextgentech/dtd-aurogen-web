import ThemeRuntime from "@/components/ThemeRuntime";
import type { MirroredPage as PageData } from "@/lib/pages";

type Props = {
  page: PageData;
};

export default function MirroredPage({ page }: Props) {
  return (
    <>
      {/* Elementor / theme page CSS — server-rendered for fidelity */}
      {page.stylesheets.map((href) => (
        <link key={href} rel="stylesheet" href={href} />
      ))}
      {page.inlineStyles.map((css, i) => (
        <style
          key={`${page.path}-inline-${i}`}
          dangerouslySetInnerHTML={{ __html: css }}
        />
      ))}
      <ThemeRuntime
        bodyClass={page.bodyClass}
        stylesheets={[]}
        inlineStyles={[]}
        scripts={page.scripts}
        pathKey={page.path}
      />
      <div
        className="auregon-mirror-root"
        dangerouslySetInnerHTML={{ __html: page.bodyHtml }}
      />
    </>
  );
}
