import { EXPERIENCES } from "@/constants/experiences";
import { LINK } from "@/constants/links";
import { getBaseUrl } from "@/constants/url";

const [currentExperience] = EXPERIENCES;

export const USER = {
  address: {
    country: "India",
    locality: "Mumbai",
  },
  avatar: "/profile.jpg",
  company: currentExperience.experienceOrg.name,
  email: LINK.EMAIL,
  firstName: "Aniket",
  jobTitle: currentExperience.experienceTitle,
  lastName: "Pawar",
  roles: ["Frontend Engineer", "Design Engineer", "Product Engineer"],
  username: "aniket-pawar",
  website: getBaseUrl(),
};

export const NAME = `${USER.firstName} ${USER.lastName}`;
