import type { Metadata } from "next";
import type { ReactNode } from "react";
import { card } from "@/components/ui";
import { demoPassword, demoUsers, demoVisitCode } from "@/lib/demo";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Docs" };

const libraries = [
  ["Next.js 16.5.3, React 19.3.1", "Web framework and user interface. Config files started from the create-next-app template."],
  ["Tailwind CSS 4.3.3", "Styling"],
  ["pg 8.23.1", "Connects to the Postgres server"],
  ["PGlite 0.6.4", "Postgres inside Node, for local development and tests"],
  ["TypeScript, ESLint, Vitest, Playwright, axe-core", "Development and testing only"],
  ["Noto Sans Bengali and Baloo Da 2 (Google Fonts, OFL)", "Bangla fonts, served from this site"],
  ["Emoji", "All pictures are emoji drawn by the visitor's own device. The body drawing and the logo were made for this project."],
];

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-2xl">{title}</h2>
      <div className="space-y-3 text-lg">{children}</div>
    </section>
  );
}

const list = "list-disc space-y-2 pl-6";
const cell = "border-2 border-ink p-3 text-left align-top";

export default function DocsPage() {
  return (
    <article lang="en" className={`${card} p-6 shadow-hard sm:p-10`}>
      <h1 className="text-4xl sm:text-5xl">Documentation</h1>

      <Block title="1. Overview">
        <p>
          <strong lang="bn">{site.name}</strong> helps deaf patients and doctors in Bangladesh understand each other
          through pictures and simple Bangla. It covers the whole visit: before, during and after.
        </p>
        <ul className={list}>
          <li><strong>Domain:</strong> B, SDG 10 (Reduced Inequalities). <strong>UN Target:</strong> 10.2.</li>
          <li><strong>Who has the problem:</strong> deaf patients who visit a doctor without a sign language interpreter, and the doctors who treat them.</li>
          <li><strong>The problem:</strong> without an interpreter, a patient may not be able to describe symptoms or follow instructions (<a className="underline" href="https://www.tbsnews.net/node/1548956">TBS News, 23 September 2026</a>).</li>
        </ul>
      </Block>

      <Block title="2. How it works">
        <ol className="list-decimal space-y-2 pl-6">
          <li>At home, the patient taps pictures: where, what, how long, how much pain, and warnings such as allergies.</li>
          <li>The patient hands the phone to the doctor, or shows a 6-letter code that the doctor types on their own device.</li>
          <li>The doctor reads a short Bangla summary and asks yes/no questions with full-screen pictures. The doctor can also type a question, and AI turns it into short yes/no picture questions.</li>
          <li>The patient can ask back. They tap a ready message such as &quot;How much will it cost?&quot;, or write their own, and it fills the screen. If the phone has a Bangla voice, it can also say the message aloud.</li>
          <li>The doctor writes medicines. The patient sees them as pictures: morning, noon, night, before or after food, how many days.</li>
          <li>The doctor picks ready-made advice pictures, or types advice in their own words. AI turns that text into short, simple Bangla steps with pictures. The patient sees them only after the doctor approves them. The doctor can also choose the day of the next visit.</li>
          <li>The app asks the patient when to take each medicine. If the answer is wrong, the doctor sees that and explains again. On phones that allow it, the result can also be felt as a vibration.</li>
          <li>The medicines and past visits stay on the patient&apos;s page, and can be printed. Each day the patient ticks the doses they took. The page also shows the days left for each medicine and until the next visit. At the next visit, the doctor sees how many doses were missed.</li>
          <li>In an emergency, the patient opens a card that says they cannot hear, with their blood group, allergies and current medicines, and large requests such as &quot;call 999&quot;.</li>
        </ol>
      </Block>

      <Block title="3. Demo accounts">
        <p>All accounts are fictional. The password for each is <code className="rounded bg-sun px-2">{demoPassword}</code>. The login page also has one-tap buttons.</p>
        <table className="w-full border-collapse">
          <thead><tr><th scope="col" className={cell}>Role</th><th scope="col" className={cell}>Email</th></tr></thead>
          <tbody>
            {demoUsers.map((user) => (
              <tr key={user.id}><td className={`${cell} capitalize`}>{user.role}</td><td className={cell}><code>{user.email}</code></td></tr>
            ))}
          </tbody>
        </table>
        <p>To try the doctor role, log in as the doctor and enter the code <code className="rounded bg-sun px-2">{demoVisitCode}</code>. If someone has already finished that visit, log in as admin and press the reset button at the bottom of the page.</p>
      </Block>

      <Block title="4. Setup">
        <p>Needs Node.js 22 or newer. No database installation is needed: without a <code>DATABASE_URL</code>, the app creates a local one in the <code>.data</code> folder.</p>
        <pre tabIndex={0} className="overflow-x-auto rounded-xl bg-ink p-4 text-base text-white"><code>{`npm install
npm run build
npm start          # http://localhost:3000

npm test           # logic and database tests
npm run test:e2e   # browser tests, after npm run build`}</code></pre>
        <p>For a server, set <code>DATABASE_URL</code> to a Postgres connection string. Tables and demo data are created on the first request.</p>
        <p>For the AI step, set <code>OPENAI_API_KEY</code>, and <code>OPENAI_BASE_URL</code> if you use a proxy. Both are optional: without a key, the doctor&apos;s advice is shown as written. <code>.env.example</code> lists all settings.</p>
      </Block>

      <Block title="5. Privacy and security">
        <ul className={list}>
          <li>Only the patient and the doctor linked by code can open a visit. During an open visit, that doctor also sees the medicines the patient is still taking. The admin cannot see patient data, only totals such as the number of visits.</li>
          <li>Every page and action checks the login on the server. A finished visit can no longer be edited.</li>
          <li>The AI service receives only the advice or question the doctor types. The app does not add the patient&apos;s name, symptoms or medicines. The API key stays on the server.</li>
          <li>Passwords are stored as salted scrypt hashes, and only the hash of a session token is stored. Ten wrong logins cause a 15-minute block.</li>
        </ul>
      </Block>

      <Block title="6. Simulated parts and limitations">
        <ul className={list}>
          <li><strong>Simulated:</strong> all demo patients, doctors, visits and medicine names are invented. The app is not connected to any hospital.</li>
          <li>It does not diagnose, suggest medicines or check whether a dose is safe. The doctor decides everything.</li>
          <li>It does not translate sign language. It does not replace an interpreter, especially for serious conversations.</li>
          <li>AI can make mistakes when it simplifies text. The app warns when a number is missing, but it cannot find every error, so the doctor must read each step before approving it.</li>
          <li>AI help stops after 40 requests per user or 200 in total in 24 hours, to control the cost. The doctor&apos;s own text is then shown as written.</li>
          <li>The spoken messages use the browser&apos;s own Bangla voice. Some devices do not have one, and some browsers create the voice on their maker&apos;s server.</li>
          <li>The patient chooses the blood group, so a hospital must still test it.</li>
          <li>Medicine ticks are entered by the patient, so they may be wrong. The app does not send reminders.</li>
          <li>The emergency card needs an internet connection and a login. It shows only what the patient and doctor entered, so it may be incomplete.</li>
          <li>No deaf person or doctor has tested it yet, so we do not know how well the pictures are understood.</li>
          <li>When the doctor uses the patient&apos;s phone, the app cannot prove who typed the medicine.</li>
          <li>It needs an internet connection. Emoji look slightly different on each device.</li>
          <li>There is no password reset or email verification.</li>
        </ul>
      </Block>

      <Block title="7. Similar work">
        <p><a className="underline" href="https://www.aphp.fr/node/41813">MediPicto</a> from the Paris public hospitals also uses pictures between patients and staff. We did not find a similar app made for Bangladesh. We add preparation at home, medicine pictures to keep, the understanding check, daily medicine ticks and an emergency card.</p>
      </Block>

      <Block title="8. Future plans">
        <ul className={list}>
          <li>Test with deaf people and doctors, and change the pictures they do not understand.</li>
          <li>Add short videos in Bangla Sign Language, recorded by a qualified signer.</li>
          <li>Medicine reminders by vibration, and an emergency card that works offline.</li>
        </ul>
      </Block>

      <Block title="9. Third-party and AI disclosure">
        <table className="w-full border-collapse">
          <thead><tr><th scope="col" className={cell}>Item</th><th scope="col" className={cell}>Used for</th></tr></thead>
          <tbody>{libraries.map(([name, use]) => <tr key={name}><td className={cell}>{name}</td><td className={cell}>{use}</td></tr>)}</tbody>
        </table>
        <ul className={list}>
          <li><strong>Generative AI (Claude Code by Anthropic):</strong> researched and compared ideas, and wrote the code, tests and documentation.</li>
          <li><strong>Team:</strong> chose the problem and the idea, questioned and rejected earlier ideas, and decided the scope.</li>
          <li><strong>Demo video:</strong> the voice is Google Gemini text-to-speech. The screen recording and motion graphics were made with scripts written by Claude Code.</li>
          <li><strong>AI inside the app (OpenAI gpt-4.1-mini):</strong> one job only, simplifying the advice and questions the doctor types. Requests go through an OpenAI-compatible proxy provided by a teammate. The app uses no other outside API and no dataset.</li>
        </ul>
      </Block>
    </article>
  );
}
