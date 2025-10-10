import { audioBriefs } from "./audioBriefs";
import { imageBriefs } from "./imageBriefs";
import { textBriefs } from "./textBriefs";
import { videoBriefs } from "./videoBriefs";
export { MOCK_BRIEF_DETAILS } from "./details";

export const mockBriefs = [
  ...videoBriefs,
  ...imageBriefs,
  ...textBriefs,
  ...audioBriefs,
];
