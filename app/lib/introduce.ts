export const SKILL_KEYS = [
  "programmingAndIT",
  "language",
  "socialCommerce",
  "mathScience",
  "sat-act",
  "futureSkill",
] as const;

export type SkillKey = (typeof SKILL_KEYS)[number];

export type Introduce = {
  key: SkillKey;
  image: string;
};

export const SKILLS: Record<SkillKey, Introduce> = {
  programmingAndIT: { key: "programmingAndIT", image: "/images/programming-it.jpg" },
  language: { key: "language", image: "/images/language.jpg" },
  socialCommerce: { key: "socialCommerce", image: "/images/social-commerce.jpg" },
  mathScience: { key: "mathScience", image: "/images/math-science.jpg" },
  "sat-act": { key: "sat-act", image: "/images/sat-act.jpg" },
  futureSkill: { key: "futureSkill", image: "/images/future-skill.jpg" },
};