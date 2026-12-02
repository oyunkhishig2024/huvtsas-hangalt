// Centralized image imports (per AGENTS.md's asset rule) — import every app
// image once here instead of referencing raw /src/... paths, which only
// resolve in the Vite dev server and break in a production build.
import mongolianOfficerMale from '../assets/images/mongolian_officer_male_1788134546529.jpg';
import mongolianOfficerFemale from '../assets/images/mongolian_officer_female_1788134566024.jpg';
import mongolianCaptainMale from '../assets/images/mongolian_captain_male_1788134580791.jpg';
import mongolianSoldierMale from '../assets/images/mongolian_soldier_male_1788134594489.jpg';

export const images = {
  mongolianOfficerMale,
  mongolianOfficerFemale,
  mongolianCaptainMale,
  mongolianSoldierMale
};
