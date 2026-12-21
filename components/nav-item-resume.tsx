import { IconFileCv } from "@tabler/icons-react";

import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { LINK } from "@/constants/links";

const NavItemResume = () => (
  <Tooltip>
    <TooltipTrigger
      render={
        <Button
          size="icon-sm"
          variant="ghost"
          className="transition-none"
          aria-label="Resume"
          nativeButton={false}
          render={
            <AppLink
              href={LINK.RESUME}
              target="_blank"
              rel="noopener noreferrer"
              eventName="resume_click"
              eventProperties={{ location: "site_header" }}
            />
          }
        >
          <IconFileCv className="transition-none" />
        </Button>
      }
    />
    <TooltipContent side="bottom">Resume</TooltipContent>
  </Tooltip>
);

export { NavItemResume };
