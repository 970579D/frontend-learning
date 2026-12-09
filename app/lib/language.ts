"use client";

import { useSyncExternalStore } from "react";
import type { SkillKey } from "@/app/lib/introduce";

export type Lang = "en" | "th";

export const LANGS: { code: Lang; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "th", label: "ไทย" },
];

const KEY = "lang";
const EVENT = "lang-change";
const DEFAULT_LANG: Lang = "en";

const isLang = (v: string | null): v is Lang => LANGS.some((l) => l.code === v);

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

function getSnapshot(): Lang {
  try {
    const value = localStorage.getItem(KEY);
    return isLang(value) ? value : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

export function setLang(lang: Lang) {
  try {
    localStorage.setItem(KEY, lang);
  } catch {}
  document.documentElement.lang = lang;
  window.dispatchEvent(new Event(EVENT));
}

export function useLanguage() {
  const lang = useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_LANG);
  return { lang, setLang };
}

type SkillText = { title: string; description: string };

type HomeText = {
  welcome: string;
  description: string;
  getStarted: string;
  loading: string;
  learnAbout: string;
};

type IntroduceText = {
  getStarted: string;
  notFound: string;
  backHome: string;
  loading: string;
  skills: Record<SkillKey, SkillText>;
};

const homeEn: HomeText = {
  welcome: "Welcome to Learning App",
  description:
    "Learning App connects people who want to learn with coaches who love to teach. Coaches share their skills and manage their profile, while learners browse skills, follow their progress and grow step by step. Create an account in a minute and start learning at your own pace.",
  getStarted: "Get started",
  loading: "Loading...",
  learnAbout: "Learn about",
};

const homeTh: HomeText = {
  welcome: "ยินดีต้อนรับสู่ Learning App",
  description:
    "Learning App เชื่อมคนที่อยากเรียนรู้กับโค้ชที่รักการสอน โค้ชแบ่งปันทักษะและจัดการโปรไฟล์ของตนเอง ส่วนผู้เรียนเลือกดูทักษะ ติดตามความก้าวหน้า และเติบโตไปทีละขั้น สมัครบัญชีได้ในไม่กี่นาที แล้วเริ่มเรียนตามจังหวะของคุณ",
  getStarted: "เริ่มต้นใช้งาน",
  loading: "กำลังโหลด...",
  learnAbout: "เรียนรู้เกี่ยวกับ",
};

const introduceEn: IntroduceText = {
  getStarted: "Get started",
  notFound: "This skill was not found.",
  backHome: "Back to home",
  loading: "Loading...",
  skills: {
    programmingAndIT: {
      title: "Programming / IT",
      description:
        "Learn programming, web development, and software engineering from experienced coaches. Explore popular languages such as JavaScript, Python, Java, and TypeScript. Build websites, mobile applications, and real-world projects. Develop problem-solving and logical thinking skills. Gain practical knowledge in data science, artificial intelligence, cybersecurity, and other IT fields.",
    },
    language: {
      title: "Language",
      description:
        "Improve your communication skills by learning a new language with experienced instructors. Practice speaking, listening, reading, and writing at your own pace. Build vocabulary and develop confidence in everyday conversations. Learn grammar, pronunciation, and useful expressions for real-life situations. Prepare for language proficiency exams, studying abroad, traveling, or professional opportunities.",
    },
    socialCommerce: {
      title: "Social Commerce",
      description:
        "Learn how to use social media and e-commerce platforms to build and grow your business. Discover effective marketing strategies for Facebook, Instagram, TikTok, and other platforms. Create engaging content that attracts customers and increases brand awareness. Understand online selling, customer engagement, and digital advertising. Develop practical skills to turn social media followers into loyal customers.",
    },
    mathScience: {
      title: "Math / Science",
      description:
        "Strengthen your understanding of mathematics and science through personalized learning experiences. Explore subjects such as algebra, geometry, calculus, physics, chemistry, and biology. Develop critical thinking, analytical reasoning, and problem-solving skills. Practice solving challenging questions with guidance from experienced tutors. Build a strong academic foundation and gain confidence in school exams and future studies.",
    },
    "sat-act": {
      title: "SAT/ACT",
      description:
        "Prepare for the SAT or ACT with personalized guidance from experienced test preparation coaches. Learn effective strategies for reading, writing, mathematics, and analytical reasoning. Practice with exam-style questions and timed mock tests. Identify your strengths and weaknesses to create a focused study plan. Improve your test-taking confidence and work toward achieving your target score for university admissions.",
    },
    futureSkill: {
      title: "Future Skill",
      description:
        "Develop essential skills that help you succeed in your personal, academic, and professional life. Improve communication, leadership, teamwork, and creative problem-solving abilities. Explore STEM subjects, robotics, artificial intelligence, and innovative technologies. Discover musical talents through instruments, singing, and music theory. Build confidence, adaptability, and practical skills to prepare for future opportunities and challenges.",
    },
  },
};

const introduceTh: IntroduceText = {
  getStarted: "เริ่มต้นใช้งาน",
  notFound: "ไม่พบทักษะนี้",
  backHome: "กลับหน้าหลัก",
  loading: "กำลังโหลด...",
  skills: {
    programmingAndIT: {
      title: "การเขียนโปรแกรม / ไอที",
      description:
        "เรียนการเขียนโปรแกรม การพัฒนาเว็บ และวิศวกรรมซอฟต์แวร์จากโค้ชที่มีประสบการณ์ ทำความรู้จักภาษายอดนิยมอย่าง JavaScript, Python, Java และ TypeScript สร้างเว็บไซต์ แอปพลิเคชันมือถือ และโปรเจกต์ที่ใช้งานได้จริง พัฒนาทักษะการแก้ปัญหาและการคิดเชิงตรรกะ รวมถึงความรู้ด้านวิทยาศาสตร์ข้อมูล ปัญญาประดิษฐ์ ความปลอดภัยไซเบอร์ และสายไอทีอื่น ๆ",
    },
    language: {
      title: "ภาษา",
      description:
        "พัฒนาทักษะการสื่อสารด้วยการเรียนภาษาใหม่กับผู้สอนที่มีประสบการณ์ ฝึกพูด ฟัง อ่าน และเขียนตามจังหวะของคุณ เพิ่มคลังคำศัพท์และสร้างความมั่นใจในการสนทนาประจำวัน เรียนไวยากรณ์ การออกเสียง และสำนวนที่ใช้ได้จริง เตรียมสอบวัดระดับภาษา เรียนต่อต่างประเทศ เดินทางท่องเที่ยว หรือหางานด้านอาชีพ",
    },
    socialCommerce: {
      title: "โซเชียลคอมเมิร์ซ",
      description:
        "เรียนรู้การใช้โซเชียลมีเดียและแพลตฟอร์มอีคอมเมิร์ซเพื่อสร้างและขยายธุรกิจ ค้นพบกลยุทธ์การตลาดบน Facebook, Instagram, TikTok และแพลตฟอร์มอื่น สร้างเนื้อหาที่ดึงดูดลูกค้าและเพิ่มการรับรู้แบรนด์ เข้าใจการขายออนไลน์ การมีส่วนร่วมกับลูกค้า และโฆษณาดิจิทัล พัฒนาทักษะที่เปลี่ยนผู้ติดตามให้เป็นลูกค้าประจำ",
    },
    mathScience: {
      title: "คณิตศาสตร์ / วิทยาศาสตร์",
      description:
        "เสริมความเข้าใจคณิตศาสตร์และวิทยาศาสตร์ด้วยการเรียนที่ปรับให้เหมาะกับคุณ ครอบคลุมพีชคณิต เรขาคณิต แคลคูลัส ฟิสิกส์ เคมี และชีววิทยา พัฒนาการคิดเชิงวิพากษ์ การวิเคราะห์ และการแก้ปัญหา ฝึกทำโจทย์ท้าทายโดยมีติวเตอร์ที่มีประสบการณ์คอยแนะนำ สร้างพื้นฐานทางวิชาการที่แข็งแรงและความมั่นใจในการสอบและการเรียนต่อ",
    },
    "sat-act": {
      title: "SAT/ACT",
      description:
        "เตรียมสอบ SAT หรือ ACT กับโค้ชติวสอบที่ให้คำแนะนำเฉพาะตัว เรียนกลยุทธ์ที่ได้ผลสำหรับการอ่าน การเขียน คณิตศาสตร์ และการให้เหตุผลเชิงวิเคราะห์ ฝึกข้อสอบรูปแบบเดียวกับของจริงและจับเวลาทำข้อสอบจำลอง ค้นหาจุดแข็งและจุดอ่อนเพื่อวางแผนการอ่านที่โฟกัส เพิ่มความมั่นใจในการสอบและมุ่งสู่คะแนนเป้าหมายสำหรับการสมัครเข้ามหาวิทยาลัย",
    },
    futureSkill: {
      title: "ทักษะแห่งอนาคต",
      description:
        "พัฒนาทักษะสำคัญที่ช่วยให้ประสบความสำเร็จในชีวิตส่วนตัว การเรียน และการทำงาน เสริมการสื่อสาร ภาวะผู้นำ การทำงานเป็นทีม และการแก้ปัญหาอย่างสร้างสรรค์ สำรวจวิชา STEM หุ่นยนต์ ปัญญาประดิษฐ์ และเทคโนโลยีนวัตกรรม ค้นพบความสามารถทางดนตรีผ่านเครื่องดนตรี การร้องเพลง และทฤษฎีดนตรี สร้างความมั่นใจ ความยืดหยุ่น และทักษะใช้งานจริงเพื่อรับมือโอกาสและความท้าทายในอนาคต",
    },
  },
};

type MenuText = {
  title: string;
  subtitle: string;
  loading: string;
  coach: { title: string; description: string };
  learner: { title: string; description: string };
};

const menuEn: MenuText = {
  title: "Choose your role",
  subtitle: "Choose how you want to continue",
  loading: "Loading...",
  coach: { title: "Coach", description: "Manage your skills and learners" },
  learner: { title: "Learner", description: "Learn new skills with a coach" },
};

const menuTh: MenuText = {
  title: "เลือกบทบาทของคุณ",
  subtitle: "เลือกว่าคุณต้องการใช้งานแบบไหน",
  loading: "กำลังโหลด...",
  coach: { title: "โค้ช", description: "จัดการทักษะและผู้เรียนของคุณ" },
  learner: { title: "ผู้เรียน", description: "เรียนทักษะใหม่กับโค้ช" },
};

type LoginText = {
  coachTitle: string;
  learnerTitle: string;
  adminTitle: string;
  username: string;
  password: string;
  login: string;
  signingIn: string;
  noAccount: string;
  register: string;
  loading: string;
};

const loginEn: LoginText = {
  coachTitle: "Coach",
  learnerTitle: "Learner",
  adminTitle: "Admin",
  username: "Username",
  password: "Password",
  login: "Login",
  signingIn: "Signing in...",
  noAccount: "No account yet?",
  register: "Register",
  loading: "Loading...",
};

const loginTh: LoginText = {
  coachTitle: "โค้ช",
  learnerTitle: "ผู้เรียน",
  adminTitle: "ผู้ดูแลระบบ",
  username: "ชื่อผู้ใช้",
  password: "รหัสผ่าน",
  login: "เข้าสู่ระบบ",
  signingIn: "กำลังเข้าสู่ระบบ...",
  noAccount: "ยังไม่มีบัญชี?",
  register: "สมัครสมาชิก",
  loading: "กำลังโหลด...",
};

type ProfileText = {
  coachTitle: string;
  learnerTitle: string;
  adminTitle: string;
  loading: string;
  noData: string;
  uploadPhoto: string;
  removePhoto: string;
  username: string;
  firstname: string;
  lastname: string;
  phone: string;
  created: string;
  lastUpdate: string;
  edit: string;
  save: string;
  cancel: string;
  skills: string;
  noSkills: string;
  passed: string;
  notPassed: string;
  examPassed: string;
  examNotPassed: string;
  chooseImage: string;
  imageTooLarge: string;
  imageSaveFailed: string;
  required: string;
};

const profileEn: ProfileText = {
  coachTitle: "Coach",
  learnerTitle: "Learner",
  adminTitle: "Admin",
  loading: "Loading profile...",
  noData: "No profile data",
  uploadPhoto: "Upload photo",
  removePhoto: "Remove photo",
  username: "Username",
  firstname: "First name",
  lastname: "Last name",
  phone: "Phone",
  created: "Created",
  lastUpdate: "Last update",
  edit: "Edit",
  save: "Save",
  cancel: "Cancel",
  skills: "Skills",
  noSkills: "No skills yet",
  passed: "Passed",
  notPassed: "Not passed yet",
  examPassed: "Exam passed",
  examNotPassed: "Exam not passed yet",
  chooseImage: "Please choose an image file",
  imageTooLarge: "Image must be smaller than 5 MB",
  imageSaveFailed: "Could not save this image",
  required: "This field is required",
};

const profileTh: ProfileText = {
  coachTitle: "โค้ช",
  learnerTitle: "ผู้เรียน",
  adminTitle: "ผู้ดูแลระบบ",
  loading: "กำลังโหลดโปรไฟล์...",
  noData: "ไม่พบข้อมูลโปรไฟล์",
  uploadPhoto: "อัปโหลดรูป",
  removePhoto: "ลบรูป",
  username: "ชื่อผู้ใช้",
  firstname: "ชื่อ",
  lastname: "นามสกุล",
  phone: "เบอร์โทร",
  created: "สร้างเมื่อ",
  lastUpdate: "แก้ไขล่าสุด",
  edit: "แก้ไข",
  save: "บันทึก",
  cancel: "ยกเลิก",
  skills: "ทักษะ",
  noSkills: "ยังไม่มีทักษะ",
  passed: "สอบผ่าน",
  notPassed: "ยังไม่ผ่าน",
  examPassed: "สอบผ่านแล้ว",
  examNotPassed: "ยังสอบไม่ผ่าน",
  chooseImage: "กรุณาเลือกไฟล์รูปภาพ",
  imageTooLarge: "รูปต้องมีขนาดไม่เกิน 5 MB",
  imageSaveFailed: "บันทึกรูปนี้ไม่ได้",
  required: "กรุณากรอกข้อมูลช่องนี้",
};

type HeaderText = {
  back: string;
  dashboard: string;
  profile: string;
  exams: string;
  verification: string;
  match: string;
  specialSkill: string;
  learnSkill: string;
  category: string;
  skill: string;
  requestedSkill: string;
  examSession: string;
  specialExam: string;
  assessment: string;
  logout: string;
};

const headerEn: HeaderText = {
  back: "Back",
  dashboard: "Dashboard",
  profile: "Profile",
  exams: "Exams",
  verification: "Verification",
  match: "Match",
  specialSkill: "Special skill",
  learnSkill: "Learn a skill",
  category: "Category",
  skill: "Skill",
  requestedSkill: "Requested skill",
  examSession: "Exam session",
  specialExam: "Special exam",
  assessment: "Assessment",
  logout: "Logout",
};

const headerTh: HeaderText = {
  back: "ย้อนกลับ",
  dashboard: "แดชบอร์ด",
  profile: "โปรไฟล์",
  exams: "การสอบ",
  verification: "ผลการยืนยันทักษะ",
  match: "จับคู่",
  specialSkill: "ทักษะพิเศษ",
  learnSkill: "เลือกทักษะที่จะเรียน",
  category: "หมวดหมู่",
  skill: "ทักษะ",
  requestedSkill: "ทักษะที่ถูกขอ",
  examSession: "รอบสอบ",
  specialExam: "รอบสอบพิเศษ",
  assessment: "ผลสอบ",
  logout: "ออกจากระบบ",
};

export const languages = {
  home: { en: homeEn, th: homeTh },
  introduce: { en: introduceEn, th: introduceTh },
  menu: { en: menuEn, th: menuTh },
  login: { en: loginEn, th: loginTh },
  profile: { en: profileEn, th: profileTh },
  header: { en: headerEn, th: headerTh },
};

export function usePageLang<P extends keyof typeof languages>(page: P): (typeof languages)[P][Lang] {
  const { lang } = useLanguage();
  return languages[page][lang];
}