import { audioBriefs } from "./audioBriefs";
import { imageBriefs } from "./imageBriefs";
import { textBriefs } from "./textBriefs";
import { videoBriefs } from "./videoBriefs";

export const mockBriefs = [
  ...videoBriefs,
  ...imageBriefs,
  ...textBriefs,
  ...audioBriefs,
];
