import { CopyButton } from "@/components/copy-button";
import { getRegistryDemo } from "@/components/registry/demos";
import {
  registryInstallCommand,
  registryPromptText,
} from "@/lib/registry-items";

const RegistryPreview = ({ slug }: { slug: string }) => {
  const Demo = getRegistryDemo(slug);

  return (
    <div className="group/preview relative w-full overflow-hidden rounded-sm border">
      <div className="top-0 right-0 z-10 flex items-center justify-end gap-2 p-2 transition-opacity [@media(hover:hover)]:absolute [@media(hover:hover)]:opacity-0 group-hover/preview:opacity-100 focus-within:opacity-100">
        <CopyButton text={registryInstallCommand(slug)} variant="command" />
        <CopyButton text={registryPromptText(slug)} variant="prompt" />
      </div>
      {Demo ? <Demo /> : null}
    </div>
  );
};

export { RegistryPreview };
