import "server-only";
import { unstable_cache } from "next/cache";

import { GITHUB } from "@/constants/links";
import { env } from "@/env";

interface GitHubSponsor {
  name: string;
  login: string;
  avatarUrl: string;
  url: string;
  websiteUrl: string | null;
}

type SponsorEntity = Omit<GitHubSponsor, "name"> & { name: string | null };

interface SponsorsResponse {
  data: {
    user: {
      sponsorshipsAsMaintainer: {
        nodes: ({ sponsorEntity: SponsorEntity | null } | null)[];
      };
    };
  };
}

const SPONSORS_QUERY = `
  query GetSponsors($login: String!) {
    user(login: $login) {
      sponsorshipsAsMaintainer(first: 100, includePrivate: false) {
        nodes {
          sponsorEntity {
            ... on User {
              login
              name
              avatarUrl
              url
              websiteUrl
            }
            ... on Organization {
              login
              name
              avatarUrl
              url
              websiteUrl
            }
          }
        }
      }
    }
  }
`;

const sponsorWebsite = (website: string | null): string | null => {
  if (!website) {
    return null;
  }

  const url = URL.parse(website) ?? URL.parse(`https://${website}`);
  return url?.protocol === "https:" || url?.protocol === "http:"
    ? url.href
    : null;
};

const fetchSponsors = async (): Promise<GitHubSponsor[]> => {
  if (!env.GITHUB_TOKEN) {
    return [];
  }

  try {
    const response = await fetch("https://api.github.com/graphql", {
      body: JSON.stringify({
        query: SPONSORS_QUERY,
        variables: { login: GITHUB.user },
      }),
      headers: {
        Authorization: `bearer ${env.GITHUB_TOKEN}`,
        "Content-Type": "application/json",
      },
      method: "POST",
    });

    if (!response.ok) {
      return [];
    }

    const json = (await response.json()) as SponsorsResponse;
    const nodes = json.data?.user?.sponsorshipsAsMaintainer?.nodes ?? [];
    const sponsors: GitHubSponsor[] = [];
    for (const node of nodes) {
      const sponsor = node?.sponsorEntity;
      if (sponsor) {
        sponsors.push({
          ...sponsor,
          name: sponsor.name ?? sponsor.login,
          websiteUrl: sponsorWebsite(sponsor.websiteUrl),
        });
      }
    }
    return sponsors;
  } catch {
    return [];
  }
};

export const getSponsors = unstable_cache(fetchSponsors, ["github-sponsors"], {
  revalidate: 86_400,
});
