import { createFileRoute } from '@tanstack/react-router';
import { Bullets, LEGAL_CONTACT_EMAIL, LegalPage, Section } from '@/components/legal/LegalPage';
import { BRAND_NAME } from '@/config/brand';

export const Route = createFileRoute('/terms')({
  head: () => ({ meta: [{ title: `Terms of Service — ${BRAND_NAME}` }] }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="27 December 2026"
      intro={`These terms cover your use of the ${BRAND_NAME} learning platform — the courses, the workshops and the community. By creating an account you agree to them.`}
    >
      <Section heading="1. Your account">
        <Bullets
          items={[
            'One account per person. Give us accurate details and keep them current.',
            'Your account is yours alone. Do not share your password or let anyone else sign in as you.',
            'You are responsible for what happens under your account. Tell us at once if you think someone else has access.',
            'You must be 18 or older, or have a parent or guardian involved if you are younger.',
          ]}
        />
      </Section>

      <Section heading="2. Enrolment and access">
        <p>
          Buying a course gives you access to that course. It does not give you access to our other
          courses, which are sold separately.
        </p>
        <Bullets
          items={[
            'Some courses release their modules on a schedule, so a later module may unlock a set number of days after you start. The schedule is shown on the course page.',
            'Some courses are sold with an access period. When it ends, the course closes. Any access period is stated before you pay.',
            'We may add, update or reorder lessons in a course you are enrolled in. We will not remove substantial parts of a course you have paid for.',
          ]}
        />
      </Section>

      <Section heading="3. Payment and refunds">
        <p>
          Prices are shown in Indian Rupees and include any taxes stated at checkout. Payments are
          handled by our payment gateway; your card and bank details are entered on its page and
          never reach us.
        </p>
        <p>
          Our refund terms are shown at the point of purchase, before you pay. Please read them
          there — they are part of these terms for the thing you are buying.
        </p>
      </Section>

      <Section heading="4. Course material stays ours">
        <p>
          The videos, drafting patterns, measurement charts, worksheets and written lessons on this
          platform are our work, and they remain ours. Your enrolment buys you a personal licence to
          learn from them — nothing more.
        </p>
        <p>You may not:</p>
        <Bullets
          items={[
            'Record, screen-capture, download or copy the lessons, except where a download is offered.',
            'Share your account, re-post the material, or pass it to anyone who has not paid for it.',
            'Teach our material as your own, or use it to run a competing course.',
          ]}
        />
        <p>
          What you make with the skills is yours. Sew, sell and build a business on what you learn —
          that is the point. The restriction is on the teaching material itself, not on your work.
        </p>
      </Section>

      <Section heading="5. The community">
        <p>
          The community is for students helping each other. Keep it that way: be civil, keep
          critique about the garment rather than the person, and respect what others share about
          their work and their lives.
        </p>
        <p>
          Do not post anything unlawful, abusive, hateful, sexual, or that belongs to someone else.
        </p>
        <p>
          You keep ownership of what you post. By posting you give us permission to show it in the
          community and, for photographs of your finished work, to feature it in our teaching and
          marketing with credit. Tell us if you would rather we did not, and we will not.
        </p>
        <p>
          We may remove a post or restrict an account that breaks these rules, and in serious cases
          we may close the account.
        </p>
      </Section>

      <Section heading="6. Recordings">
        <p>
          Live classes, feedback sessions and testimonials may be recorded, and those recordings may
          be used for teaching and marketing. If you appear in one and would rather not, tell us and
          we will remove it. The <span className="font-medium text-foreground">Privacy Policy</span>{' '}
          explains how we store and use recordings.
        </p>
      </Section>

      <Section heading="7. Availability">
        <p>
          We work to keep the platform running, but we cannot promise it will never be unavailable.
          Maintenance, outages at our providers and problems outside our control all happen. If an
          outage costs you a meaningful part of an access period, write to us and we will extend it.
        </p>
      </Section>

      <Section heading="8. Closing an account">
        <p>
          You may close your account at any time by writing to{' '}
          <a
            href={`mailto:${LEGAL_CONTACT_EMAIL}`}
            className="font-medium text-brand hover:underline"
          >
            {LEGAL_CONTACT_EMAIL}
          </a>
          .
        </p>
        <p>
          We may suspend or close an account that breaks these terms, shares course material, or
          puts other students at risk. Where the breach is serious — sharing paid material, for
          example — we may do so without a refund.
        </p>
      </Section>

      <Section heading="9. What we promise, and what we do not">
        <p>
          We teach pattern-making and tailoring as well as we know how. We cannot promise a
          particular result, a job, or a business outcome — that depends on your own practice.
        </p>
        <p>
          Our liability to you is limited to what you paid us for the course in question. Nothing
          here limits liability that the law does not allow us to limit.
        </p>
      </Section>

      <Section heading="10. Changes and governing law">
        <p>
          We may update these terms. If a change materially affects you, we will tell you by email
          before it takes effect, and continuing to use the platform afterwards means you accept it.
        </p>
        <p>
          These terms are governed by the laws of India, and the courts of India have jurisdiction
          over any dispute arising from them.
        </p>
      </Section>
    </LegalPage>
  );
}
