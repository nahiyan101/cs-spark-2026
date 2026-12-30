// Fictional demo accounts. They are published on purpose, so judges can log in.
export const demoPassword = "Demo1234!";

export const demoUsers = [
  { id: "demo-patient", role: "patient", email: "patient@demo.test", name: "রাহেলা (কাল্পনিক)", label: "রোগী", icon: "🧏" },
  { id: "demo-doctor", role: "doctor", email: "doctor@demo.test", name: "ডা. করিম (কাল্পনিক)", label: "ডাক্তার", icon: "🩺" },
  { id: "demo-admin", role: "admin", email: "admin@demo.test", name: "অ্যাডমিন (কাল্পনিক)", label: "অ্যাডমিন", icon: "⚙️" },
] as const;

/** Visit code that a doctor can type right after a reset. */
export const demoVisitCode = "DEMO24";
