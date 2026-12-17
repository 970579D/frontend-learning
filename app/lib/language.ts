"use client";

import { useSyncExternalStore } from "react";
import type { ExamSession, SpecialStatus } from "@/app/lib/api";
import type { CoachDetailKey } from "@/app/lib/coach_detail";
import type { SkillKey } from "@/app/lib/introduce";
import type { RequirementKey } from "@/app/lib/requirement";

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
    "Learning App เชื่อมคนที่อยากเรียนรู้กับผู้สอนที่รักการสอน ผู้สอนแบ่งปันทักษะและจัดการโปรไฟล์ของตนเอง ส่วนผู้เรียนเลือกดูทักษะ ติดตามความก้าวหน้า และเติบโตไปทีละขั้น สมัครบัญชีได้ในไม่กี่นาที แล้วเริ่มเรียนตามจังหวะของคุณ",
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
        "เรียนการเขียนโปรแกรม การพัฒนาเว็บ และวิศวกรรมซอฟต์แวร์จากผู้สอนที่มีประสบการณ์ ทำความรู้จักภาษายอดนิยมอย่าง JavaScript, Python, Java และ TypeScript สร้างเว็บไซต์ แอปพลิเคชันมือถือ และโปรเจกต์ที่ใช้งานได้จริง พัฒนาทักษะการแก้ปัญหาและการคิดเชิงตรรกะ รวมถึงความรู้ด้านวิทยาศาสตร์ข้อมูล ปัญญาประดิษฐ์ ความปลอดภัยไซเบอร์ และสายไอทีอื่น ๆ",
    },
    language: {
      title: "ภาษา",
      description:
        "พัฒนาทักษะการสื่อสารด้วยการเรียนภาษาใหม่กับผู้สอนที่มีประสบการณ์ ฝึกพูด ฟัง อ่าน และเขียนตามจังหวะของคุณ เพิ่มคลังคำศัพท์และสร้างความมั่นใจในการสนทนาประจำวัน เรียนไวยากรณ์ การออกเสียง และสำนวนที่ใช้ได้จริง เตรียมสอบวัดระดับภาษา เรียนต่อต่างประเทศ เดินทางท่องเที่ยว หรือหางานด้านอาชีพ",
    },
    socialCommerce: {
      title: "ระบบหลังบ้านการค้าขายออนไลน์",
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
        "เตรียมสอบ SAT หรือ ACT กับผู้สอนติวสอบที่ให้คำแนะนำเฉพาะตัว เรียนกลยุทธ์ที่ได้ผลสำหรับการอ่าน การเขียน คณิตศาสตร์ และการให้เหตุผลเชิงวิเคราะห์ ฝึกข้อสอบรูปแบบเดียวกับของจริงและจับเวลาทำข้อสอบจำลอง ค้นหาจุดแข็งและจุดอ่อนเพื่อวางแผนการอ่านที่โฟกัส เพิ่มความมั่นใจในการสอบและมุ่งสู่คะแนนเป้าหมายสำหรับการสมัครเข้ามหาวิทยาลัย",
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
  coach: { title: "ผู้สอน", description: "จัดการทักษะและผู้เรียนของคุณ" },
  learner: { title: "ผู้เรียน", description: "เรียนทักษะใหม่กับผู้สอน" },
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
  coachTitle: "ผู้สอน",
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
  special: string;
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
  special: "Special skill",
  examPassed: "Exam passed",
  examNotPassed: "Exam not passed yet",
  chooseImage: "Please choose an image file",
  imageTooLarge: "Image must be smaller than 5 MB",
  imageSaveFailed: "Could not save this image",
  required: "This field is required",
};

const profileTh: ProfileText = {
  coachTitle: "ผู้สอน",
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
  special: "ทักษะพิเศษ",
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
  requestedSkill: "ทักษะที่หาผู้สอน",
  examSession: "รอบสอบ",
  specialExam: "รอบสอบพิเศษ",
  assessment: "ผลสอบ",
  logout: "ออกจากระบบ",
};

type AdminText = {
  loading: string;
  welcome: string;
  refresh: string;
  create: string;
  creating: string;
  skill: string;
  chooseSkill: string;
  totalScore: string;
  passPercent: string;
  passed: string;
  notPassed: string;
  category: {
    title: string;
    name: string;
    nameTh: string;
    empty: string;
  };
  skillPage: {
    title: string;
    noCategory: string;
    goToCategory: string;
    category: string;
    chooseCategory: string;
    name: string;
    nameTh: string;
    count: (count: number) => string;
    skills: string;
    empty: string;
  };
  assessment: {
    title: string;
    waiting: string;
    waitingEmpty: string;
    assessed: string;
    assessedEmpty: string;
    saveResult: string;
    scoreInfo: (total: number, pass: number) => string;
    scoreRange: (max: number) => string;
    attempt: (round: number | null, score: number | null, total: number) => string;
    saved: (round: number, score: number, total: number, passed: boolean) => string;
  };
  exam: {
    title: string;
    specialTitle: string;
    examDate: string;
    time: string;
    selectTime: string;
    dateTime: string;
    chooseTime: string;
    chooseSkillFirst: string;
    empty: string;
    specialEmpty: string;
    noOptions: string;
    expired: string;
    expiredBadge: string;
    scoreInfo: (total: number, percent: number, pass: number) => string;
    bookings: (count: number) => string;
    attendedCount: (count: number) => string;
    assessedCount: (count: number) => string;
    noBookings: string;
    attended: string;
    checkedIn: string;
    notCheckedIn: string;
    assessed: string;
    verify: string;
    status: Record<ExamSession["status"], string>;
  };
  requested: {
    title: string;
    subtitle: (waiting: number) => string;
    empty: string;
    category: string;
    findCoach: string;
    interested: (count: number) => string;
    noInterest: string;
    status: Record<SpecialStatus, string>;
  };
  dashboard: {
    requestTitle: string;
    examTitle: string;
    top: string;
    requests: (count: number) => string;
    attempts: (count: number) => string;
    passCount: (count: number, percent: number) => string;
    failCount: (count: number, percent: number) => string;
    empty: string;
  };
};

const adminEn: AdminText = {
  loading: "Loading...",
  welcome: "Welcome admin",
  refresh: "Refresh",
  create: "Create",
  creating: "Creating...",
  skill: "Skill",
  chooseSkill: "Choose a skill",
  totalScore: "Total score",
  passPercent: "Pass percent",
  passed: "Passed",
  notPassed: "Not passed",
  category: {
    title: "Category",
    name: "Category name (English)",
    nameTh: "Category name (Thai)",
    empty: "No categories yet",
  },
  skillPage: {
    title: "Skill",
    noCategory: "Create a category first.",
    goToCategory: "Go to Category",
    category: "Category",
    chooseCategory: "Choose a category",
    name: "Skill name (English)",
    nameTh: "Skill name (Thai)",
    count: (count) => `${count} skill${count === 1 ? "" : "s"}`,
    skills: "Skills",
    empty: "No skills yet",
  },
  assessment: {
    title: "Assessment",
    waiting: "Waiting for assessment",
    waitingEmpty: "No coaches are waiting for a result",
    assessed: "Assessed",
    assessedEmpty: "No results saved yet",
    saveResult: "Save result",
    scoreInfo: (total, pass) => `total ${total}, pass at ${pass}`,
    scoreRange: (max) => `Score must be a whole number from 0 to ${max}`,
    attempt: (round, score, total) => `Attempt ${round} · ${score}/${total}`,
    saved: (round, score, total, passed) =>
      `Result saved: attempt ${round}, ${score}/${total} (${passed ? "pass" : "fail"})`,
  },
  exam: {
    title: "Exam sessions",
    specialTitle: "Special exam sessions",
    examDate: "Exam date",
    time: "Time",
    selectTime: "Select time",
    dateTime: "Date and time",
    chooseTime: "Choose a time",
    chooseSkillFirst: "Choose a skill first",
    empty: "No exam sessions yet",
    specialEmpty: "No special exam sessions yet",
    noOptions: "No special skill has an interested coach yet. Start finding a coach on Requested skill first.",
    expired: "Expired sessions",
    expiredBadge: "expired",
    scoreInfo: (total, percent, pass) => `Total score ${total} · pass ${percent}% (${pass})`,
    bookings: (count) => `${count} booking${count === 1 ? "" : "s"}`,
    attendedCount: (count) => `${count} attended`,
    assessedCount: (count) => `${count} assessed`,
    noBookings: "No bookings",
    attended: "Attended",
    checkedIn: "Checked in",
    notCheckedIn: "Not checked in",
    assessed: "Assessed",
    verify: "Verify",
    status: { open: "open", closed: "closed", finished: "finished" },
  },
  requested: {
    title: "Requested skills",
    subtitle: (waiting) => `Skills learners asked for that are not in the list yet · ${waiting} waiting`,
    empty: "No special skill requests yet",
    category: "Category",
    findCoach: "Find a coach",
    interested: (count) => `Interested coaches (${count})`,
    noInterest: "No coach has shown interest yet",
    status: {
      waiting: "waiting",
      finding_coach: "Finding a coach",
      approved: "approved",
      rejected: "rejected",
    },
  },
  dashboard: {
    requestTitle: "Most requested normal skills",
    examTitle: "Most examined skills",
    top: "Top 10",
    requests: (count) => `${count} ${count === 1 ? "request" : "requests"}`,
    attempts: (count) => `Total ${count} ${count === 1 ? "exam" : "exams"}`,
    passCount: (count, percent) => `Passed ${count} (${percent}%)`,
    failCount: (count, percent) => `Not passed ${count} (${percent}%)`,
    empty: "No data yet",
  },
};

const adminTh: AdminText = {
  loading: "กำลังโหลด...",
  welcome: "ยินดีต้อนรับผู้ดูแลระบบ",
  refresh: "รีเฟรช",
  create: "สร้าง",
  creating: "กำลังสร้าง...",
  skill: "ทักษะ",
  chooseSkill: "เลือกทักษะ",
  totalScore: "คะแนนเต็ม",
  passPercent: "เปอร์เซ็นต์ผ่าน",
  passed: "ผ่าน",
  notPassed: "ไม่ผ่าน",
  category: {
    title: "หมวดหมู่",
    name: "ชื่อหมวดหมู่ (ภาษาอังกฤษ)",
    nameTh: "ชื่อหมวดหมู่ (ภาษาไทย)",
    empty: "ยังไม่มีหมวดหมู่",
  },
  skillPage: {
    title: "ทักษะ",
    noCategory: "กรุณาสร้างหมวดหมู่ก่อน",
    goToCategory: "ไปที่หน้าหมวดหมู่",
    category: "หมวดหมู่",
    chooseCategory: "เลือกหมวดหมู่",
    name: "ชื่อทักษะ (ภาษาอังกฤษ)",
    nameTh: "ชื่อทักษะ (ภาษาไทย)",
    count: (count) => `${count} ทักษะ`,
    skills: "รายการทักษะ",
    empty: "ยังไม่มีทักษะ",
  },
  assessment: {
    title: "ผลสอบ",
    waiting: "รอบันทึกผลสอบ",
    waitingEmpty: "ไม่มีผู้สอนที่รอผลสอบ",
    assessed: "บันทึกผลแล้ว",
    assessedEmpty: "ยังไม่มีผลสอบที่บันทึก",
    saveResult: "บันทึกผล",
    scoreInfo: (total, pass) => `คะแนนเต็ม ${total}, ผ่านที่ ${pass}`,
    scoreRange: (max) => `คะแนนต้องเป็นจำนวนเต็มตั้งแต่ 0 ถึง ${max}`,
    attempt: (round, score, total) => `ครั้งที่ ${round} · ${score}/${total}`,
    saved: (round, score, total, passed) =>
      `บันทึกผลแล้ว: ครั้งที่ ${round}, ${score}/${total} (${passed ? "ผ่าน" : "ไม่ผ่าน"})`,
  },
  exam: {
    title: "รอบสอบ",
    specialTitle: "รอบสอบพิเศษ",
    examDate: "วันที่สอบ",
    time: "เวลา",
    selectTime: "เลือกเวลา",
    dateTime: "วันและเวลา",
    chooseTime: "เลือกเวลา",
    chooseSkillFirst: "เลือกทักษะก่อน",
    empty: "ยังไม่มีรอบสอบ",
    specialEmpty: "ยังไม่มีรอบสอบพิเศษ",
    noOptions: "ยังไม่มีทักษะพิเศษที่มีผู้สอนสนใจ ให้กดค้นหาผู้สอนในหน้าทักษะที่หาผู้สอนก่อน",
    expired: "รอบสอบที่หมดเวลาแล้ว",
    expiredBadge: "หมดเวลา",
    scoreInfo: (total, percent, pass) => `คะแนนเต็ม ${total} · ผ่าน ${percent}% (${pass})`,
    bookings: (count) => `จอง ${count} คน`,
    attendedCount: (count) => `เข้าสอบ ${count} คน`,
    assessedCount: (count) => `บันทึกผล ${count} คน`,
    noBookings: "ยังไม่มีการจอง",
    attended: "เข้าสอบแล้ว",
    checkedIn: "เช็กอินแล้ว",
    notCheckedIn: "ยังไม่เช็กอิน",
    assessed: "บันทึกผลแล้ว",
    verify: "ยืนยัน",
    status: { open: "เปิด", closed: "ปิด", finished: "เสร็จสิ้น" },
  },
  requested: {
    title: "ทักษะที่หาผู้สอน",
    subtitle: (waiting) => `ทักษะที่ผู้เรียนขอแต่ยังไม่มีในระบบ · รอ ${waiting} รายการ`,
    empty: "ยังไม่มีคำขอทักษะพิเศษ",
    category: "หมวดหมู่",
    findCoach: "ค้นหาผู้สอน",
    interested: (count) => `ผู้สอนที่สนใจ (${count})`,
    noInterest: "ยังไม่มีผู้สอนที่สนใจ",
    status: {
      waiting: "รอดำเนินการ",
      finding_coach: "กำลังหาผู้สอน",
      approved: "อนุมัติแล้ว",
      rejected: "ปฏิเสธแล้ว",
    },
  },
  dashboard: {
    requestTitle: "ทักษะปกติที่ผู้เรียนขอมากที่สุด",
    examTitle: "ทักษะที่ผู้สอนสอบมากที่สุด",
    top: "10 อันดับแรก",
    requests: (count) => `${count} คำขอ`,
    attempts: (count) => `สอบทั้งหมด ${count} ครั้ง`,
    passCount: (count, percent) => `ผ่าน ${count} (${percent}%)`,
    failCount: (count, percent) => `ไม่ผ่าน ${count} (${percent}%)`,
    empty: "ยังไม่มีข้อมูล",
  },
};

type RegisterText = {
  coachTitle: string;
  learnerTitle: string;
  firstname: string;
  lastname: string;
  phone: string;
  nameHint: string;
  phoneHint: string;
  username: string;
  usernameHint: string;
  password: string;
  register: string;
  creating: string;
  haveAccount: string;
  backToLogin: string;
  loading: string;
};

const registerEn: RegisterText = {
  coachTitle: "Coach Register",
  learnerTitle: "Learner Register",
  firstname: "First name",
  lastname: "Last name",
  phone: "Phone number",
  nameHint: "English or Thai letters only, no numbers or symbols",
  phoneHint: "10 digits only",
  username: "Username",
  usernameHint: "English letters, numbers and _ . - only",
  password: "Password",
  register: "Register",
  creating: "Creating...",
  haveAccount: "Already have an account?",
  backToLogin: "Back to login",
  loading: "Loading...",
};

const registerTh: RegisterText = {
  coachTitle: "สมัครเป็นผู้สอน",
  learnerTitle: "สมัครเป็นผู้เรียน",
  firstname: "ชื่อ",
  lastname: "นามสกุล",
  phone: "เบอร์โทร",
  nameHint: "ใช้ได้เฉพาะตัวอักษรภาษาอังกฤษหรือภาษาไทย ห้ามมีตัวเลขหรือสัญลักษณ์",
  phoneHint: "ตัวเลข 10 หลักเท่านั้น",
  username: "ชื่อผู้ใช้",
  usernameHint: "ใช้ได้เฉพาะตัวอักษรภาษาอังกฤษ ตัวเลข และ _ . - เท่านั้น",
  password: "รหัสผ่าน",
  register: "สมัครสมาชิก",
  creating: "กำลังสร้างบัญชี...",
  haveAccount: "มีบัญชีอยู่แล้ว?",
  backToLogin: "กลับไปเข้าสู่ระบบ",
  loading: "กำลังโหลด...",
};

type WizardText = {
  progress: (step: number, total: number) => string;
  selectOption: string;
  next: string;
  finish: string;
  previous: string;
};

const wizardEn: WizardText = {
  progress: (step, total) => `Question ${step} of ${total}`,
  selectOption: "Select an option",
  next: "Next Question →",
  finish: "Finish",
  previous: "Previous question",
};

const wizardTh: WizardText = {
  progress: (step, total) => `คำถามที่ ${step} จาก ${total}`,
  selectOption: "เลือกคำตอบ",
  next: "คำถามถัดไป →",
  finish: "เสร็จสิ้น",
  previous: "คำถามก่อนหน้า",
};

type PhoneText = {
  view: string;
  loading: string;
  none: string;
};

const phoneEn: PhoneText = {
  view: "View phone",
  loading: "Loading...",
  none: "No phone number",
};

const phoneTh: PhoneText = {
  view: "ดูเบอร์โทร",
  loading: "กำลังโหลด...",
  none: "ไม่มีเบอร์โทร",
};

type QuestionText = { title: string; placeholder?: string; unit?: string };

type CoachText = {
  loading: string;
  refresh: string;
  passed: string;
  booked: string;
  category: string;
  scoreInfo: (total: number, percent: number, pass: number) => string;
  detailTitle: string;
  questions: Record<CoachDetailKey, QuestionText>;
  options: Record<string, string>;
  exam: {
    title: string;
    myBookings: string;
    noBookings: string;
    finished: string;
    waitingResult: string;
    waitingAdmin: string;
    sessionEnded: string;
    checkIn: string;
    book: string;
    openSessions: string;
    noOpen: string;
    specialSessions: string;
    noSpecial: string;
  };
  verification: {
    title: string;
    empty: string;
    status: { pass: string; fail: string; pending: string };
    attempts: (count: number) => string;
    best: (score: number, total: number) => string;
    history: string;
    noAttempts: string;
    pass: string;
    fail: string;
    costPlaceholder: string;
    costUnit: string;
    costNotSet: string;
    editCost: string;
    save: string;
    cancel: string;
  };
  match: {
    title: string;
    subtitle: string;
    empty: string;
    requested: (date: string) => string;
    noRequirement: string;
    fields: Record<RequirementKey, string>;
    review: string;
    editReview: string;
    reviewTitle: (name: string) => string;
    reviewScore: string;
    reviewPlaceholder: string;
    reviewSubmit: string;
    reviewCancel: string;
    yourReview: string;
  };
  special: {
    title: string;
    subtitle: string;
    empty: string;
    finding: string;
    requested: (date: string, count: number) => string;
    scheduled: string;
    noScheduled: string;
    joinExam: string;
    interested: (date: string, time: string) => string;
    interestButton: string;
  };
  interest: {
    title: string;
    description: (skill: string) => string;
    date: string;
    time: string;
    select: string;
    cancel: string;
    save: string;
    saving: string;
  };
};

const coachEn: CoachText = {
  loading: "Loading...",
  refresh: "Refresh",
  passed: "Passed",
  booked: "Booked",
  category: "Category",
  scoreInfo: (total, percent, pass) => `Total score ${total} · pass ${percent}% (${pass})`,
  detailTitle: "Tell learners about you",
  questions: {
    about_coach: {
      title: "Tell learners about yourself",
      placeholder: "Your experience, teaching style and what learners can expect",
    },
    course_description: {
      title: "Describe the course you will teach",
      placeholder: "What you will teach, the lesson plan, how long it takes and what learners need to prepare",
    },
    place_to_coach: { title: "Where do you want to coach?" },
    coaching_mode: { title: "How do you want to coach?" },
  },
  options: {
    wherever: "Wherever",
    public: "Public",
    learner_home: "Learner home",
    class: "Class",
    online: "Online",
    personal: "Personal",
  },
  exam: {
    title: "Exams",
    myBookings: "My bookings",
    noBookings: "You have not booked an exam yet",
    finished: "Finished",
    waitingResult: "Attended, waiting for result",
    waitingAdmin: "Waiting for admin",
    sessionEnded: "Session ended",
    checkIn: "Check in",
    book: "Book",
    openSessions: "Open exam sessions",
    noOpen: "No open sessions",
    specialSessions: "Special exam sessions",
    noSpecial: "No special sessions",
  },
  verification: {
    title: "Skill verification",
    empty: "No assessments yet",
    status: { pass: "Passed", fail: "Not passed", pending: "Pending" },
    attempts: (count) => `${count} attempt${count === 1 ? "" : "s"}`,
    best: (score, total) => `best ${score}/${total}`,
    history: "Attempt history",
    noAttempts: "No attempts yet",
    pass: "Pass",
    fail: "Fail",
    costPlaceholder: "e.g. 500",
    costUnit: "baht / hour",
    costNotSet: "Cost not set",
    editCost: "Edit cost",
    save: "Save",
    cancel: "Cancel",
  },
  match: {
    title: "Match",
    subtitle: "Learners looking for a coach in your skills",
    empty: "No learners are looking for your skills yet",
    requested: (date) => `requested ${date}`,
    noRequirement: "This learner has no requirement answers",
    fields: {
      level: "Level",
      learning_for: "Learning for",
      day: "Days",
      time: "Time",
      priority: "Priority",
      learning_mode: "Mode",
      place_to_learn: "Place",
      province: "Province",
    },
    review: "Review",
    editReview: "Edit review",
    reviewTitle: (name) => `Review ${name}`,
    reviewScore: "Score",
    reviewPlaceholder: "Notes about this learner (optional)",
    reviewSubmit: "Submit review",
    reviewCancel: "Cancel",
    yourReview: "Your review",
  },
  special: {
    title: "Special skill",
    subtitle: "Learners asked for these skills. Join an exam that is already scheduled, or choose a date and time.",
    empty: "No special skill is looking for a coach right now",
    finding: "Finding a coach",
    requested: (date, count) => `requested ${date} · ${count} coach${count === 1 ? "" : "es"} interested`,
    scheduled: "Scheduled exams for this skill",
    noScheduled: "No exam is scheduled for this skill yet",
    joinExam: "Join exam",
    interested: (date, time) => `Interested · ${date} ${time}`,
    interestButton: "Interested to exam",
  },
  interest: {
    title: "Interested to exam?",
    description: (skill) => `Choose the date and time you can take the exam for ${skill}.`,
    date: "Date",
    time: "Time",
    select: "Select",
    cancel: "Cancel",
    save: "Save",
    saving: "Saving...",
  },
};

const coachTh: CoachText = {
  loading: "กำลังโหลด...",
  refresh: "รีเฟรช",
  passed: "สอบผ่าน",
  booked: "จองแล้ว",
  category: "หมวดหมู่",
  scoreInfo: (total, percent, pass) => `คะแนนเต็ม ${total} · ผ่าน ${percent}% (${pass})`,
  detailTitle: "แนะนำตัวให้ผู้เรียนรู้จัก",
  questions: {
    about_coach: {
      title: "แนะนำตัวคุณให้ผู้เรียนรู้จัก",
      placeholder: "ประสบการณ์ สไตล์การสอน และสิ่งที่ผู้เรียนจะได้รับ",
    },
    course_description: {
      title: "อธิบายคอร์สที่คุณจะสอน",
      placeholder: "สอนอะไร แผนการสอน ใช้เวลานานเท่าไร และผู้เรียนต้องเตรียมอะไรบ้าง",
    },
    place_to_coach: { title: "คุณต้องการสอนที่ไหน?" },
    coaching_mode: { title: "คุณต้องการสอนแบบไหน?" },
  },
  options: {
    wherever: "ที่ไหนก็ได้",
    public: "สถานที่สาธารณะ",
    learner_home: "บ้านผู้เรียน",
    class: "ห้องเรียน",
    online: "ออนไลน์",
    personal: "ตัวต่อตัว",
  },
  exam: {
    title: "การสอบ",
    myBookings: "การจองของฉัน",
    noBookings: "คุณยังไม่ได้จองรอบสอบ",
    finished: "เสร็จสิ้น",
    waitingResult: "เข้าสอบแล้ว รอผลสอบ",
    waitingAdmin: "รอผู้ดูแลระบบยืนยัน",
    sessionEnded: "รอบสอบสิ้นสุดแล้ว",
    checkIn: "เช็กอิน",
    book: "จอง",
    openSessions: "รอบสอบที่เปิดอยู่",
    noOpen: "ไม่มีรอบสอบที่เปิดอยู่",
    specialSessions: "รอบสอบพิเศษ",
    noSpecial: "ไม่มีรอบสอบพิเศษ",
  },
  verification: {
    title: "ผลการยืนยันทักษะ",
    empty: "ยังไม่มีผลการสอบ",
    status: { pass: "สอบผ่าน", fail: "ยังไม่ผ่าน", pending: "รอผล" },
    attempts: (count) => `สอบ ${count} ครั้ง`,
    best: (score, total) => `คะแนนสูงสุด ${score}/${total}`,
    history: "ประวัติการสอบ",
    noAttempts: "ยังไม่มีประวัติการสอบ",
    pass: "ผ่าน",
    fail: "ไม่ผ่าน",
    costPlaceholder: "เช่น 500",
    costUnit: "บาท / ชั่วโมง",
    costNotSet: "ยังไม่ได้ตั้งค่าสอน",
    editCost: "แก้ไขค่าสอน",
    save: "บันทึก",
    cancel: "ยกเลิก",
  },
  match: {
    title: "จับคู่",
    subtitle: "ผู้เรียนที่กำลังหาผู้สอนในทักษะของคุณ",
    empty: "ยังไม่มีผู้เรียนที่หาผู้สอนในทักษะของคุณ",
    requested: (date) => `ขอเมื่อ ${date}`,
    noRequirement: "ผู้เรียนคนนี้ยังไม่ได้ตอบคำถามความต้องการ",
    fields: {
      level: "ระดับ",
      learning_for: "เรียนเพื่อ",
      day: "วันที่สะดวก",
      time: "ช่วงเวลา",
      priority: "ความเร่งด่วน",
      learning_mode: "รูปแบบ",
      place_to_learn: "สถานที่",
      province: "จังหวัด",
    },
    review: "รีวิว",
    editReview: "แก้ไขรีวิว",
    reviewTitle: (name) => `รีวิว ${name}`,
    reviewScore: "คะแนน",
    reviewPlaceholder: "บันทึกเกี่ยวกับผู้เรียนคนนี้ (ไม่บังคับ)",
    reviewSubmit: "ส่งรีวิว",
    reviewCancel: "ยกเลิก",
    yourReview: "รีวิวของคุณ",
  },
  special: {
    title: "ทักษะพิเศษ",
    subtitle: "ทักษะที่ผู้เรียนขอเข้ามา เข้าร่วมรอบสอบที่มีอยู่แล้ว หรือเลือกวันและเวลาที่คุณสะดวก",
    empty: "ตอนนี้ยังไม่มีทักษะพิเศษที่กำลังหาผู้สอน",
    finding: "กำลังหาผู้สอน",
    requested: (date, count) => `ขอเมื่อ ${date} · ผู้สอนสนใจ ${count} คน`,
    scheduled: "รอบสอบของทักษะนี้",
    noScheduled: "ยังไม่มีรอบสอบของทักษะนี้",
    joinExam: "เข้าร่วมสอบ",
    interested: (date, time) => `สนใจแล้ว · ${date} ${time}`,
    interestButton: "สนใจสอบ",
  },
  interest: {
    title: "สนใจสอบทักษะนี้?",
    description: (skill) => `เลือกวันและเวลาที่คุณสะดวกสอบ ${skill}`,
    date: "วันที่",
    time: "เวลา",
    select: "เลือก",
    cancel: "ยกเลิก",
    save: "บันทึก",
    saving: "กำลังบันทึก...",
  },
};

type ModalText = {
  success: string;
  error: string;
  continue: string;
  close: string;
};

const modalEn: ModalText = {
  success: "Success",
  error: "Error",
  continue: "Continue",
  close: "Close",
};

const modalTh: ModalText = {
  success: "สำเร็จ",
  error: "เกิดข้อผิดพลาด",
  continue: "ดำเนินการต่อ",
  close: "ปิด",
};

type RequirementText = {
  wizardTitle: string;
  consent: {
    title: string;
    message: string;
    check: string;
    confirm: string;
    cancel: string;
  };
  questions: Record<RequirementKey, string>;
  options: Record<string, string>;
  provinces: Record<string, string>;
};

const requirementEn: RequirementText = {
  wizardTitle: "Tell us what you need",
  consent: {
    title: "Parental consent",
    message:
      "If the learner is under 18 years old, learning requires consent from a parent or guardian. Please make sure you have received this consent.",
    check: "I have read this and have consent from my parent or guardian",
    confirm: "Confirm",
    cancel: "Cancel",
  },
  questions: {
    level: "What is your learning level?",
    learning_for: "What are you learning for?",
    day: "Which days can you learn?",
    time: "What time of day suits you?",
    priority: "How soon do you want to start?",
    learning_mode: "How do you want to learn?",
    place_to_learn: "Where do you want to learn?",
    province: "Which province are you in?",
  },
  options: {
    junior_elementary: "Junior elementary",
    senior_elementary: "Senior elementary",
    junior_high: "Junior high",
    senior_high: "Senior high (High School)",
    university: "University",
    working: "Working",
    exam_preparation: "Exam preparation",
    skill_development: "Skill development",
    project_based: "Project based learning",
    weekdays: "Monday - Friday",
    weekend: "Saturday - Sunday",
    everyday: "Everyday",
    morning: "Morning",
    afternoon: "Afternoon",
    evening: "Evening",
    night: "Night",
    anytime: "Anytime",
    normal: "Normal",
    quick: "Quick",
    urgent: "Urgent",
    online: "Online",
    personal: "Personal",
    wherever: "Wherever",
    public: "Public",
    learner_home: "Learner home",
    class: "Class",
  },
  provinces: {},
};

const requirementTh: RequirementText = {
  wizardTitle: "บอกเราว่าคุณต้องการเรียนแบบไหน",
  consent: {
    title: "การยินยอมจากผู้ปกครอง",
    message:
      "หากผู้เรียนอายุไม่ถึง 18 ปี การเรียนต้องได้รับความยินยอมจากผู้ปกครอง กรุณาตรวจสอบให้แน่ใจว่าได้รับความยินยอมแล้ว",
    check: "ฉันได้อ่านแล้ว และได้รับความยินยอมจากผู้ปกครองแล้ว",
    confirm: "ยืนยัน",
    cancel: "ยกเลิก",
  },
  questions: {
    level: "คุณเรียนอยู่ระดับไหน?",
    learning_for: "คุณเรียนเพื่ออะไร?",
    day: "คุณเรียนได้วันไหนบ้าง?",
    time: "ช่วงเวลาไหนที่คุณสะดวก?",
    priority: "คุณอยากเริ่มเรียนเร็วแค่ไหน?",
    learning_mode: "คุณอยากเรียนแบบไหน?",
    place_to_learn: "คุณอยากเรียนที่ไหน?",
    province: "คุณอยู่จังหวัดอะไร?",
  },
  options: {
    junior_elementary: "ประถมต้น",
    senior_elementary: "ประถมปลาย",
    junior_high: "มัธยมต้น",
    senior_high: "มัธยมปลาย",
    university: "มหาวิทยาลัย",
    working: "วัยทำงาน",
    exam_preparation: "เตรียมสอบ",
    skill_development: "พัฒนาทักษะ",
    project_based: "เรียนผ่านการทำโปรเจกต์",
    weekdays: "จันทร์ - ศุกร์",
    weekend: "เสาร์ - อาทิตย์",
    everyday: "ทุกวัน",
    morning: "เช้า",
    afternoon: "บ่าย",
    evening: "เย็น",
    night: "กลางคืน",
    anytime: "ได้ทุกเวลา",
    normal: "ปกติ",
    quick: "เร็ว",
    urgent: "ด่วน",
    online: "ออนไลน์",
    personal: "ตัวต่อตัว",
    wherever: "ที่ไหนก็ได้",
    public: "สถานที่สาธารณะ",
    learner_home: "บ้านผู้เรียน",
    class: "ห้องเรียน",
  },
  provinces: {
    "Amnat Charoen": "อำนาจเจริญ",
    "Ang Thong": "อ่างทอง",
    "Bangkok": "กรุงเทพมหานคร",
    "Bueng Kan": "บึงกาฬ",
    "Buriram": "บุรีรัมย์",
    "Chachoengsao": "ฉะเชิงเทรา",
    "Chai Nat": "ชัยนาท",
    "Chaiyaphum": "ชัยภูมิ",
    "Chanthaburi": "จันทบุรี",
    "Chiang Mai": "เชียงใหม่",
    "Chiang Rai": "เชียงราย",
    "Chonburi": "ชลบุรี",
    "Chumphon": "ชุมพร",
    "Kalasin": "กาฬสินธุ์",
    "Kamphaeng Phet": "กำแพงเพชร",
    "Kanchanaburi": "กาญจนบุรี",
    "Khon Kaen": "ขอนแก่น",
    "Krabi": "กระบี่",
    "Lampang": "ลำปาง",
    "Lamphun": "ลำพูน",
    "Loei": "เลย",
    "Lopburi": "ลพบุรี",
    "Mae Hong Son": "แม่ฮ่องสอน",
    "Maha Sarakham": "มหาสารคาม",
    "Mukdahan": "มุกดาหาร",
    "Nakhon Nayok": "นครนายก",
    "Nakhon Pathom": "นครปฐม",
    "Nakhon Phanom": "นครพนม",
    "Nakhon Ratchasima": "นครราชสีมา",
    "Nakhon Sawan": "นครสวรรค์",
    "Nakhon Si Thammarat": "นครศรีธรรมราช",
    "Nan": "น่าน",
    "Narathiwat": "นราธิวาส",
    "Nong Bua Lamphu": "หนองบัวลำภู",
    "Nong Khai": "หนองคาย",
    "Nonthaburi": "นนทบุรี",
    "Pathum Thani": "ปทุมธานี",
    "Pattani": "ปัตตานี",
    "Phang Nga": "พังงา",
    "Phatthalung": "พัทลุง",
    "Phayao": "พะเยา",
    "Phetchabun": "เพชรบูรณ์",
    "Phetchaburi": "เพชรบุรี",
    "Phichit": "พิจิตร",
    "Phitsanulok": "พิษณุโลก",
    "Phra Nakhon Si Ayutthaya": "พระนครศรีอยุธยา",
    "Phrae": "แพร่",
    "Phuket": "ภูเก็ต",
    "Prachinburi": "ปราจีนบุรี",
    "Prachuap Khiri Khan": "ประจวบคีรีขันธ์",
    "Ranong": "ระนอง",
    "Ratchaburi": "ราชบุรี",
    "Rayong": "ระยอง",
    "Roi Et": "ร้อยเอ็ด",
    "Sa Kaeo": "สระแก้ว",
    "Sakon Nakhon": "สกลนคร",
    "Samut Prakan": "สมุทรปราการ",
    "Samut Sakhon": "สมุทรสาคร",
    "Samut Songkhram": "สมุทรสงคราม",
    "Saraburi": "สระบุรี",
    "Satun": "สตูล",
    "Sing Buri": "สิงห์บุรี",
    "Sisaket": "ศรีสะเกษ",
    "Songkhla": "สงขลา",
    "Sukhothai": "สุโขทัย",
    "Suphan Buri": "สุพรรณบุรี",
    "Surat Thani": "สุราษฎร์ธานี",
    "Surin": "สุรินทร์",
    "Tak": "ตาก",
    "Trang": "ตรัง",
    "Trat": "ตราด",
    "Ubon Ratchathani": "อุบลราชธานี",
    "Udon Thani": "อุดรธานี",
    "Uthai Thani": "อุทัยธานี",
    "Uttaradit": "อุตรดิตถ์",
    "Yala": "ยะลา",
    "Yasothon": "ยโสธร",
  },
};

type SelectText = {
  placeholder: string;
  search: string;
  noResults: string;
};

const selectEn: SelectText = {
  placeholder: "Select an option",
  search: "Type to search...",
  noResults: "No results found",
};

const selectTh: SelectText = {
  placeholder: "เลือกคำตอบ",
  search: "พิมพ์เพื่อค้นหา...",
  noResults: "ไม่พบผลลัพธ์",
};

type ConfirmText = {
  confirm: string;
  cancel: string;
  sending: string;
};

const confirmEn: ConfirmText = {
  confirm: "Confirm",
  cancel: "Cancel",
  sending: "Sending...",
};

const confirmTh: ConfirmText = {
  confirm: "ยืนยัน",
  cancel: "ยกเลิก",
  sending: "กำลังส่ง...",
};

type LearnerText = {
  loading: string;
  refresh: string;
  skill: {
    title: string;
    subtitle: string;
    empty: string;
    alreadyRequested: string;
    requestCoach: string;
    cantFind: string;
    requestSpecial: string;
    specialUnavailable: string;
    myRequests: string;
    viewMatching: string;
    noRequests: string;
    requested: string;
    mySpecial: string;
    specialStatus: Record<SpecialStatus, string>;
    confirmTitle: (skill: string) => string;
    confirmMessage: string;
    confirmLabel: string;
    descriptionPlaceholder: string;
  };
  specialRequest: {
    title: string;
    subtitle: string;
    skill: string;
    skillPlaceholder: string;
    category: string;
    chooseCategory: string;
    description: string;
    descriptionPlaceholder: string;
    cancel: string;
    send: string;
    sending: string;
  };
  match: {
    title: string;
    subtitle: string;
    empty: string;
    chooseSkill: string;
    requested: (date: string, special: boolean) => string;
    learningFor: (text: string) => string;
    noCoach: string;
    course: string;
    cost: string;
    costValue: (cost: string) => string;
    costFilter: string;
    costAll: string;
    cost100to300: string;
    cost300to500: string;
    cost500to800: string;
    costOver800: string;
    costNoMatch: string;
    place: string;
    mode: string;
    noDetail: string;
    review: string;
    editReview: string;
    reviewTitle: (name: string) => string;
    reviewScore: string;
    reviewPlaceholder: string;
    reviewSubmit: string;
    reviewCancel: string;
    yourReview: string;
  };
};

const learnerEn: LearnerText = {
  loading: "Loading...",
  refresh: "Refresh",
  skill: {
    title: "Learn a skill",
    subtitle: "Choose a skill you want to learn. Coaches who passed it are listed on your Match page.",
    empty: "No skills yet",
    alreadyRequested: "Already requested",
    requestCoach: "Request a coach for this skill",
    cantFind: "Can't find the skill you want to learn? You can request a special skill.",
    requestSpecial: "Request a special skill",
    specialUnavailable: "Special skill requests are not available yet. The admin has not added any category.",
    myRequests: "My requests",
    viewMatching: "View matching coaches →",
    noRequests: "You have not requested a skill yet",
    requested: "Requested",
    mySpecial: "My special requests",
    specialStatus: {
      waiting: "Waiting for admin",
      finding_coach: "Finding a coach",
      approved: "Approved",
      rejected: "Rejected",
    },
    confirmTitle: (skill) => `Learn ${skill}?`,
    confirmMessage: "Do you want to learn this skill? Matching coaches will be listed on your Match page.",
    confirmLabel: "Yes, request a coach",
    descriptionPlaceholder: "Tell the coach what you want to learn (optional)",
  },
  specialRequest: {
    title: "Request a special skill",
    subtitle: "The admin will review your request.",
    skill: "Skill to learn",
    skillPlaceholder: "What skill do you want to learn?",
    category: "Category",
    chooseCategory: "Choose a category",
    description: "Description",
    descriptionPlaceholder: "What do you want to learn? (optional)",
    cancel: "Cancel",
    send: "Send request",
    sending: "Sending...",
  },
  match: {
    title: "Match",
    subtitle: "Coaches who passed the skills you requested",
    empty: "Nothing to show yet. Choose a skill, or wait until a coach passes a skill you requested.",
    chooseSkill: "Choose a skill",
    requested: (date, special) => `${special ? "special skill · " : ""}requested ${date}`,
    learningFor: (text) => `Learning for: ${text}`,
    noCoach: "No coach has passed this skill yet. Check again later.",
    course: "Course",
    cost: "Cost / hour",
    costValue: (cost) => `${cost} baht`,
    costFilter: "Cost / hour (normal skills)",
    costAll: "All prices",
    cost100to300: "100 - 300 baht",
    cost300to500: "300 - 500 baht",
    cost500to800: "500 - 800 baht",
    costOver800: "800 baht and above",
    costNoMatch: "No coach in this price range",
    place: "Place",
    mode: "Mode",
    noDetail: "This coach has not added details yet",
    review: "Review",
    editReview: "Edit review",
    reviewTitle: (name) => `Review ${name}`,
    reviewScore: "Score",
    reviewPlaceholder: "Tell other learners about this coach (optional)",
    reviewSubmit: "Submit review",
    reviewCancel: "Cancel",
    yourReview: "Your review",
  },
};

const learnerTh: LearnerText = {
  loading: "กำลังโหลด...",
  refresh: "รีเฟรช",
  skill: {
    title: "เลือกทักษะที่จะเรียน",
    subtitle: "เลือกทักษะที่คุณอยากเรียน ผู้สอนที่สอบผ่านทักษะนั้นจะแสดงในหน้าจับคู่",
    empty: "ยังไม่มีทักษะ",
    alreadyRequested: "ขอเรียนแล้ว",
    requestCoach: "ขอผู้สอนสำหรับทักษะนี้",
    cantFind: "ไม่พบทักษะที่อยากเรียน? คุณขอทักษะพิเศษได้",
    requestSpecial: "ขอทักษะพิเศษ",
    specialUnavailable: "ยังขอทักษะพิเศษไม่ได้ เพราะผู้ดูแลระบบยังไม่ได้เพิ่มหมวดหมู่",
    myRequests: "คำขอของฉัน",
    viewMatching: "ดูผู้สอนที่ตรงกัน →",
    noRequests: "คุณยังไม่ได้ขอเรียนทักษะใด",
    requested: "ขอแล้ว",
    mySpecial: "คำขอทักษะพิเศษของฉัน",
    specialStatus: {
      waiting: "รอผู้ดูแลระบบ",
      finding_coach: "กำลังหาผู้สอน",
      approved: "อนุมัติแล้ว",
      rejected: "ปฏิเสธแล้ว",
    },
    confirmTitle: (skill) => `เรียน ${skill}?`,
    confirmMessage: "คุณต้องการเรียนทักษะนี้ใช่ไหม? ผู้สอนที่ตรงกันจะแสดงในหน้าจับคู่",
    confirmLabel: "ใช่ ขอผู้สอน",
    descriptionPlaceholder: "บอกผู้สอนว่าคุณอยากเรียนอะไร (ไม่บังคับ)",
  },
  specialRequest: {
    title: "ขอทักษะพิเศษ",
    subtitle: "ผู้ดูแลระบบจะตรวจสอบคำขอของคุณ",
    skill: "ทักษะที่อยากเรียน",
    skillPlaceholder: "คุณอยากเรียนทักษะอะไร",
    category: "หมวดหมู่",
    chooseCategory: "เลือกหมวดหมู่",
    description: "รายละเอียด",
    descriptionPlaceholder: "คุณอยากเรียนอะไร? (ไม่บังคับ)",
    cancel: "ยกเลิก",
    send: "ส่งคำขอ",
    sending: "กำลังส่ง...",
  },
  match: {
    title: "จับคู่",
    subtitle: "ผู้สอนที่สอบผ่านทักษะที่คุณขอเรียน",
    empty: "ยังไม่มีข้อมูล เลือกทักษะที่อยากเรียน หรือรอจนกว่าจะมีผู้สอนสอบผ่านทักษะที่คุณขอ",
    chooseSkill: "เลือกทักษะ",
    requested: (date, special) => `${special ? "ทักษะพิเศษ · " : ""}ขอเมื่อ ${date}`,
    learningFor: (text) => `เป้าหมาย: ${text}`,
    noCoach: "ยังไม่มีผู้สอนที่สอบผ่านทักษะนี้ ลองกลับมาดูใหม่ภายหลัง",
    course: "คอร์ส",
    cost: "ค่าสอน / ชั่วโมง",
    costValue: (cost) => `${cost} บาท`,
    costFilter: "ค่าสอน / ชั่วโมง (ทักษะปกติ)",
    costAll: "ทุกราคา",
    cost100to300: "100 - 300 บาท",
    cost300to500: "300 - 500 บาท",
    cost500to800: "500 - 800 บาท",
    costOver800: "800 บาทขึ้นไป",
    costNoMatch: "ไม่มีผู้สอนในช่วงราคานี้",
    place: "สถานที่",
    mode: "รูปแบบ",
    noDetail: "ผู้สอนคนนี้ยังไม่ได้เพิ่มรายละเอียด",
    review: "รีวิว",
    editReview: "แก้ไขรีวิว",
    reviewTitle: (name) => `รีวิว ${name}`,
    reviewScore: "คะแนน",
    reviewPlaceholder: "เล่าให้ผู้เรียนคนอื่นฟังเกี่ยวกับผู้สอนคนนี้ (ไม่บังคับ)",
    reviewSubmit: "ส่งรีวิว",
    reviewCancel: "ยกเลิก",
    yourReview: "รีวิวของคุณ",
  },
};

export type MessageParams = { min?: number; max?: number };
type MessageValue = string | ((p: MessageParams) => string);

const messageEn = {
  ok: "OK",
  network_error: "Cannot reach the server",
  request_failed: "Request failed",
  validation_error: "Some information is not valid",
  user_exists: "User already exists",
  user_created: "User created successfully",
  user_not_found: "User does not exist",
  coach_not_found: "Coach does not exist",
  learner_not_found: "Learner does not exist",
  names_required: "First name and last name are required",
  names_too_long: (p) => `Names must be ${p.max} characters or fewer`,
  phone_invalid: (p) => `Phone number must be ${p.min} to ${p.max} digits`,
  name_updated: "Name updated successfully",
  cost_updated: "Cost updated successfully",
  review_saved: "Review saved successfully",
  review_not_allowed: "View the coach phone number before writing a review",
  review_learner_not_allowed: "View the learner phone number before writing a review",
  review_score_invalid: (p) => `Score must be between ${p.min} and ${p.max}`,
  review_too_long: (p) => `Review must be ${p.max} characters or fewer`,
  assessment_not_found: "You have not taken an exam for this skill",
  assessment_not_passed: "You can set the cost only for a skill you passed",
  name_update_failed: "Could not update name",
  image_updated: "Image updated successfully",
  image_removed: "Image removed",
  image_save_failed: "Could not save image",
  image_too_large: (p) => `Image must be smaller than ${p.max} MB`,
  image_invalid: "File is not a valid image",
  about_required: "About coach is required",
  about_too_long: (p) => `About coach must be ${p.max} characters or fewer`,
  course_required: "Course description is required",
  course_too_long: (p) => `Course description must be ${p.max} characters or fewer`,
  cost_out_of_range: (p) => `Cost must be between ${p.min ?? 0} and ${p.max}`,
  login_success: "Login success",
  login_exists: "Login already exists",
  login_invalid: "User does not exist or password does not match",
  logout_success: "Logout success",
  logout_failed: "Logout error",
  session_not_found: "Login session does not exist",
  category_required: "Category name is required",
  category_exists: "Category already exists",
  category_th_required: "Thai category name is required",
  category_th_too_long: (p) => `Thai category name must be ${p.max} characters or fewer`,
  category_th_exists: "Thai category name already exists",
  category_created: "Category created successfully",
  category_not_found: "Category does not exist",
  skill_exists: "Skill already exists",
  skill_th_required: "Thai skill name is required",
  skill_th_too_long: (p) => `Thai skill name must be ${p.max} characters or fewer`,
  skill_th_exists: "Thai skill name already exists",
  skill_created: "Skill created successfully",
  skill_not_found: "Skill does not exist",
  skill_name_required: "Skill name is required",
  skill_name_too_long: (p) => `Skill name must be ${p.max} characters or fewer`,
  exam_created: "Exam session created successfully",
  special_exam_created: "Special exam session created successfully",
  exam_not_found: "Exam session does not exist",
  exam_time_past: "Exam time must be in the future",
  exam_time_range: "Exam time must be between 08:00 and 21:00",
  exam_time_step: "Exam time must be on a 15-minute step (00, 15, 30, 45)",
  exam_not_open: "This exam session is not open for booking",
  exam_finished: "This exam session is finished",
  status_updated: "Status updated successfully",
  booking_created: "Booking created successfully",
  booking_not_found: "Booking does not exist",
  already_booked: "You have already booked this session",
  already_passed: "You have already passed this skill",
  checkin_too_early: "Check-in opens 30 minutes before the exam",
  already_checked_in: "You have already checked in",
  checked_in: "Checked in, wait for the admin to verify you",
  coach_not_checked_in: "This coach has not checked in yet",
  coach_not_verified: "This coach is not verified for this exam",
  verification_updated: "Verification updated successfully",
  verification_locked: "The result is already saved, verification cannot be removed",
  result_exists: "The result for this booking is already saved",
  score_too_high: (p) => `Score cannot be more than ${p.max}`,
  result_saved: "Result saved successfully",
  skill_requested: "Requested, waiting for coach response",
  already_requested: "You have already requested this skill",
  special_requested: "Requested, waiting for admin",
  special_waiting_exists: "You already have a waiting request for this skill",
  description_too_long: (p) => `Description must be ${p.max} characters or fewer`,
  request_not_found: "Request does not exist",
  request_not_waiting: "Only a waiting request can start finding a coach",
  finding_coach: "Finding a coach",
  request_not_finding: "This request is not looking for a coach",
  interest_saved: "Interest saved",
  already_interested: "You have already shown interest in this request",
  datetime_invalid: "Date or time is not valid",
  datetime_past: "Date and time must be in the future",
  time_slot_invalid: "Time must be between 08:00 and 21:00 in 15-minute steps",
  coach_not_matched: "This coach does not match your requests",
  skill_not_passed: "You have not passed this skill yet",
} satisfies Record<string, MessageValue>;

export type MessageCode = keyof typeof messageEn;

type MessageText = Record<MessageCode, MessageValue>;

const PARAM_PATTERN = /_(min|max)_(-?\d+(?:\.\d+)?)/g;

export function parseMessageCode(code: string): { base: string; params: MessageParams } {
  const params: MessageParams = {};
  for (const [, key, value] of code.matchAll(PARAM_PATTERN)) {
    params[key as keyof MessageParams] = Number(value);
  }
  return { base: code.replace(PARAM_PATTERN, ""), params };
}

export function messageText(texts: MessageText, code: string | null | undefined, fallback: string): string {
  if (!code) return fallback;
  const { base, params } = parseMessageCode(code);
  const value = texts[base as MessageCode];
  if (value === undefined) return fallback;
  return typeof value === "function" ? value(params) : value;
}

const messageTh: MessageText = {
  ok: "สำเร็จ",
  network_error: "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้",
  request_failed: "ทำรายการไม่สำเร็จ",
  validation_error: "ข้อมูลบางอย่างไม่ถูกต้อง",
  user_exists: "ชื่อผู้ใช้นี้มีอยู่แล้ว",
  user_created: "สร้างบัญชีสำเร็จ",
  user_not_found: "ไม่พบผู้ใช้",
  coach_not_found: "ไม่พบผู้สอน",
  learner_not_found: "ไม่พบผู้เรียน",
  names_required: "กรุณากรอกชื่อและนามสกุล",
  names_too_long: (p) => `ชื่อและนามสกุลต้องยาวไม่เกิน ${p.max} ตัวอักษร`,
  phone_invalid: (p) => `เบอร์โทรต้องมี ${p.min} ถึง ${p.max} หลัก`,
  name_updated: "แก้ไขชื่อสำเร็จ",
  cost_updated: "บันทึกค่าสอนสำเร็จ",
  review_saved: "บันทึกรีวิวสำเร็จ",
  review_not_allowed: "ต้องดูเบอร์โทรของผู้สอนก่อนจึงจะรีวิวได้",
  review_learner_not_allowed: "ต้องดูเบอร์โทรของผู้เรียนก่อนจึงจะรีวิวได้",
  review_score_invalid: (p) => `คะแนนต้องอยู่ระหว่าง ${p.min} ถึง ${p.max}`,
  review_too_long: (p) => `รีวิวต้องยาวไม่เกิน ${p.max} ตัวอักษร`,
  assessment_not_found: "คุณยังไม่ได้สอบทักษะนี้",
  assessment_not_passed: "ตั้งค่าสอนได้เฉพาะทักษะที่สอบผ่านแล้ว",
  name_update_failed: "แก้ไขชื่อไม่สำเร็จ",
  image_updated: "อัปเดตรูปสำเร็จ",
  image_removed: "ลบรูปแล้ว",
  image_save_failed: "บันทึกรูปไม่สำเร็จ",
  image_too_large: (p) => `รูปต้องมีขนาดไม่เกิน ${p.max} MB`,
  image_invalid: "ไฟล์นี้ไม่ใช่รูปภาพ",
  about_required: "กรุณาแนะนำตัว",
  about_too_long: (p) => `คำแนะนำตัวต้องยาวไม่เกิน ${p.max} ตัวอักษร`,
  course_required: "กรุณาอธิบายคอร์สที่จะสอน",
  course_too_long: (p) => `รายละเอียดคอร์สต้องยาวไม่เกิน ${p.max} ตัวอักษร`,
  cost_out_of_range: (p) => `ค่าสอนต้องอยู่ระหว่าง ${p.min ?? 0} ถึง ${p.max}`,
  login_success: "เข้าสู่ระบบสำเร็จ",
  login_exists: "บัญชีนี้เข้าสู่ระบบอยู่แล้ว",
  login_invalid: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง",
  logout_success: "ออกจากระบบสำเร็จ",
  logout_failed: "ออกจากระบบไม่สำเร็จ",
  session_not_found: "ไม่พบการเข้าสู่ระบบนี้",
  category_required: "กรุณากรอกชื่อหมวดหมู่",
  category_exists: "มีหมวดหมู่นี้อยู่แล้ว",
  category_th_required: "กรุณากรอกชื่อหมวดหมู่ภาษาไทย",
  category_th_too_long: (p) => `ชื่อหมวดหมู่ภาษาไทยต้องยาวไม่เกิน ${p.max} ตัวอักษร`,
  category_th_exists: "มีชื่อหมวดหมู่ภาษาไทยนี้อยู่แล้ว",
  category_created: "สร้างหมวดหมู่สำเร็จ",
  category_not_found: "ไม่พบหมวดหมู่",
  skill_exists: "มีทักษะนี้อยู่แล้ว",
  skill_th_required: "กรุณากรอกชื่อทักษะภาษาไทย",
  skill_th_too_long: (p) => `ชื่อทักษะภาษาไทยต้องยาวไม่เกิน ${p.max} ตัวอักษร`,
  skill_th_exists: "มีชื่อทักษะภาษาไทยนี้อยู่แล้ว",
  skill_created: "สร้างทักษะสำเร็จ",
  skill_not_found: "ไม่พบทักษะ",
  skill_name_required: "กรุณากรอกชื่อทักษะ",
  skill_name_too_long: (p) => `ชื่อทักษะต้องยาวไม่เกิน ${p.max} ตัวอักษร`,
  exam_created: "สร้างรอบสอบสำเร็จ",
  special_exam_created: "สร้างรอบสอบพิเศษสำเร็จ",
  exam_not_found: "ไม่พบรอบสอบ",
  exam_time_past: "เวลาสอบต้องเป็นเวลาในอนาคต",
  exam_time_range: "เวลาสอบต้องอยู่ระหว่าง 08:00 ถึง 21:00",
  exam_time_step: "เวลาสอบต้องเป็นนาทีที่ 00, 15, 30 หรือ 45",
  exam_not_open: "รอบสอบนี้ยังไม่เปิดให้จอง",
  exam_finished: "รอบสอบนี้สิ้นสุดแล้ว",
  status_updated: "อัปเดตสถานะสำเร็จ",
  booking_created: "จองรอบสอบสำเร็จ",
  booking_not_found: "ไม่พบการจอง",
  already_booked: "คุณจองรอบสอบนี้แล้ว",
  already_passed: "คุณสอบผ่านทักษะนี้แล้ว",
  checkin_too_early: "เช็กอินได้ก่อนเวลาสอบ 30 นาที",
  already_checked_in: "คุณเช็กอินแล้ว",
  checked_in: "เช็กอินแล้ว รอผู้ดูแลระบบยืนยัน",
  coach_not_checked_in: "ผู้สอนคนนี้ยังไม่ได้เช็กอิน",
  coach_not_verified: "ผู้สอนคนนี้ยังไม่ได้รับการยืนยันเข้าสอบ",
  verification_updated: "อัปเดตการยืนยันสำเร็จ",
  verification_locked: "บันทึกผลสอบแล้ว ยกเลิกการยืนยันไม่ได้",
  result_exists: "บันทึกผลสอบของการจองนี้แล้ว",
  score_too_high: (p) => `คะแนนต้องไม่เกิน ${p.max}`,
  result_saved: "บันทึกผลสอบสำเร็จ",
  skill_requested: "ส่งคำขอแล้ว รอผู้สอนที่ตรงกัน",
  already_requested: "คุณขอเรียนทักษะนี้แล้ว",
  special_requested: "ส่งคำขอแล้ว รอผู้ดูแลระบบตรวจสอบ",
  special_waiting_exists: "คุณมีคำขอทักษะนี้ที่รอดำเนินการอยู่แล้ว",
  description_too_long: (p) => `รายละเอียดต้องยาวไม่เกิน ${p.max} ตัวอักษร`,
  request_not_found: "ไม่พบคำขอ",
  request_not_waiting: "เริ่มหาผู้สอนได้เฉพาะคำขอที่รอดำเนินการ",
  finding_coach: "เริ่มหาผู้สอนแล้ว",
  request_not_finding: "คำขอนี้ไม่ได้กำลังหาผู้สอน",
  interest_saved: "บันทึกความสนใจแล้ว",
  already_interested: "คุณแสดงความสนใจคำขอนี้แล้ว",
  datetime_invalid: "วันหรือเวลาไม่ถูกต้อง",
  datetime_past: "วันและเวลาต้องเป็นเวลาในอนาคต",
  time_slot_invalid: "เวลาต้องอยู่ระหว่าง 08:00 ถึง 21:00 ทุก 15 นาที",
  coach_not_matched: "ผู้สอนคนนี้ไม่ตรงกับคำขอของคุณ",
  skill_not_passed: "คุณยังสอบไม่ผ่านทักษะนี้",
};

export const languages = {
  home: { en: homeEn, th: homeTh },
  introduce: { en: introduceEn, th: introduceTh },
  menu: { en: menuEn, th: menuTh },
  login: { en: loginEn, th: loginTh },
  profile: { en: profileEn, th: profileTh },
  header: { en: headerEn, th: headerTh },
  admin: { en: adminEn, th: adminTh },
  register: { en: registerEn, th: registerTh },
  wizard: { en: wizardEn, th: wizardTh },
  phone: { en: phoneEn, th: phoneTh },
  coach: { en: coachEn, th: coachTh },
  modal: { en: modalEn, th: modalTh },
  requirement: { en: requirementEn, th: requirementTh },
  select: { en: selectEn, th: selectTh },
  confirm: { en: confirmEn, th: confirmTh },
  learner: { en: learnerEn, th: learnerTh },
  messages: { en: messageEn as MessageText, th: messageTh },
};

export function usePageLang<P extends keyof typeof languages>(page: P): (typeof languages)[P][Lang] {
  const { lang } = useLanguage();
  return languages[page][lang];
}