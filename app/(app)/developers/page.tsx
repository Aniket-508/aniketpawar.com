import { DeveloperGuide, guideMetadata } from "@/components/developer-guide";
import { Button } from "@/components/ui/button";
import { SEARCH_LIMIT } from "@/constants/agent-discovery";
import { ROUTES } from "@/constants/routes";

export const metadata = guideMetadata("api");

export default function DevelopersPage() {
  return (
    <DeveloperGuide name="api">
      <form
        action={ROUTES.API_SEARCH}
        className="flex items-end gap-2"
        method="get"
      >
        <label className="flex min-w-0 flex-1 flex-col gap-2 text-sm">
          <span id="query-label">Try a search</span>
          <input
            aria-labelledby="query-label"
            className="h-8 rounded-lg border bg-background px-3"
            defaultValue="react"
            maxLength={SEARCH_LIMIT.QUERY_LENGTH}
            name="q"
            required
            type="search"
          />
        </label>
        <input name="limit" type="hidden" value="3" />
        <Button type="submit">View JSON</Button>
      </form>
    </DeveloperGuide>
  );
}
