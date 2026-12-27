import { createFileRoute } from '@tanstack/react-router';
import { Bullets, LEGAL_CONTACT_EMAIL, LegalPage, Section } from '@/components/legal/LegalPage';
import { BRAND_NAME } from '@/config/brand';

export const Route = createFileRoute('/privacy')({
  head: () => ({ meta: [{ title: `Privacy Policy — ${BRAND_NAME}` }] }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="27 December 2026"
      intro={`This policy explains what ${BRAND_NAME} collects when you use this learning platform, why we hold it, and who else sees it. It describes what the platform actually does today, and we will update it when that changes.`}
    >
      <Section heading="1. What we collect">
        <p>When you create an account, you give us:</p>
        <Bullets
          items={[
            'Your first name, and your last name if you choose to add one.',
            'A username and an email address.',
            'A phone number, if you choose to add one.',
            'A password, which we store only as a one-way hash. Nobody here can read it.',
          ]}
        />
        <p>
          If you sign in with an outside account instead of setting a password, that provider
          confirms the address is yours and tells us your email address, your name and your profile
          picture. We never see your password for it.
        </p>
        <p>You may later add to your profile:</p>
        <Bullets
          items={[
            'A profile picture, a short headline, an "About you" description and a location.',
            'A date of birth, age or gender, where a page asks for them.',
          ]}
        />
        <p>As you use the platform we record:</p>
        <Bullets
          items={[
            'Which lessons you have opened, how much of each video you have watched, and which you have completed.',
            'Which courses and workshops you are enrolled in, and when that access began.',
            'Posts, comments and reactions you write in the community, and files you attach to them.',
            'Messages you send through the support inbox.',
            'The date and time you last signed in.',
          ]}
        />
        <p>
          Your browser also stores a sign-in token and a device identifier so you stay signed in
          between visits, and a small preference for whether the sidebar is open. Our servers keep
          ordinary access logs, which can include your IP address, for security and debugging.
        </p>
        <p>
          We use no advertising trackers and no third-party analytics. We do not sell your data to
          anyone, and we never will.
        </p>
      </Section>

      <Section heading="2. Recordings of live sessions, feedback and testimonials">
        <p>
          Live classes, feedback sessions and testimonials may be recorded. We use those recordings
          to teach, to help students who could not attend, to improve how we run our courses, and in
          our own marketing — for example as a testimonial shown on the website or in the community.
        </p>
        <p>
          Recordings are stored with our video streaming provider and streamed through links that
          expire, so they are not openly downloadable from the internet.
        </p>
        <p>
          If you appear in a recording and would rather not, write to{' '}
          <a
            href={`mailto:${LEGAL_CONTACT_EMAIL}`}
            className="font-medium text-brand hover:underline"
          >
            {LEGAL_CONTACT_EMAIL}
          </a>{' '}
          and we will remove it from anywhere we control, or edit you out where that is practical.
          You do not have to give a reason.
        </p>
      </Section>

      <Section heading="3. Why we hold it">
        <Bullets
          items={[
            'To give you the courses and workshops you have enrolled in, and to show you where you left off.',
            'To run the community, so your posts carry your name and others can reply to you.',
            'To take payment and send you a confirmation.',
            'To send transactional email — account confirmation, purchase receipts, and notices about your enrolment. We do not send marketing email you have not asked for.',
            'To answer your support messages.',
            'To keep accounts secure and to investigate abuse.',
          ]}
        />
      </Section>

      <Section heading="4. Who else sees it">
        <p>We share only what each service needs to do its job, and only for the purposes above.</p>
        <Bullets
          items={[
            <>
              <strong className="text-foreground">Our payment gateway</strong>. When you pay for a
              course or workshop we pass it your name, email address, phone number and what you are
              buying, so it can take the payment and raise a receipt. Your card or bank details are
              entered on the gateway&apos;s own page and never reach us.
            </>,
            <>
              <strong className="text-foreground">Our sign-in provider</strong>, only if you choose
              to sign in with an outside account rather than a password. It confirms the address is
              yours and tells us your name and profile picture. We send it nothing about your
              learning, and we never see your password for it.
            </>,
            <>
              <strong className="text-foreground">Our video streaming provider</strong>, which
              stores and streams our course videos. We send them no account data. Where a recording
              features you — a feedback session or a testimonial, as described above — that video is
              stored there.
            </>,
            <>
              <strong className="text-foreground">Our email provider</strong>, which receives your
              email address in order to deliver a message to you.
            </>,
            <>
              <strong className="text-foreground">Our hosting and storage providers</strong>, which
              run the database and hold uploaded files such as profile pictures, attachments and
              course resources.
            </>,
          ]}
        />
        <p>
          We name these by what they do for us rather than by brand, so that this page stays
          accurate if we move to a different one. If you want to know which companies we use today,
          ask us and we will tell you.
        </p>
        <p>
          We will also disclose information if the law requires it, or to protect the safety of our
          students and staff.
        </p>
      </Section>

      <Section heading="5. How long we keep it">
        <p>
          We keep your account and your learning record for as long as your account is open, so that
          your progress and your certificates remain yours. When an account is closed we remove it
          from the platform, though it may remain in encrypted backups for a short period before
          those are cycled out.
        </p>
        <p>
          Payment records are kept for as long as tax and accounting law requires, which is longer
          than the account itself.
        </p>
      </Section>

      <Section heading="6. Your choices">
        <Bullets
          items={[
            'You can see and change your name and your "About you" description from My Account at any time.',
            'You can ask us for a copy of what we hold about you.',
            'You can ask us to correct anything that is wrong.',
            'You can ask us to delete your account. Posts you made in the community may remain where removing them would break a conversation, but we will detach your name from them on request.',
            'You can ask us to stop using a recording of you.',
          ]}
        />
        <p>
          Write to{' '}
          <a
            href={`mailto:${LEGAL_CONTACT_EMAIL}`}
            className="font-medium text-brand hover:underline"
          >
            {LEGAL_CONTACT_EMAIL}
          </a>{' '}
          and we will respond within 30 days.
        </p>
      </Section>

      <Section heading="7. Security">
        <p>
          Passwords are hashed, never stored as text. Traffic between your browser and our servers
          is encrypted. Course videos and uploaded files are served through links that expire rather
          than from public URLs. Access to student data is limited to the staff who need it to teach
          and to run the academy.
        </p>
        <p>
          No system is perfect. If a breach ever affects your data, we will tell you and the
          relevant authority promptly.
        </p>
      </Section>

      <Section heading="8. Children">
        <p>
          This platform is meant for adults. If you are under 18, please use it only with a parent
          or guardian&apos;s involvement, and let them give consent on your behalf where the law
          requires it.
        </p>
      </Section>

      <Section heading="9. Changes">
        <p>
          When we change this policy we will update the date at the top. If a change materially
          affects what we do with your data, we will tell you by email before it takes effect.
        </p>
      </Section>
    </LegalPage>
  );
}
