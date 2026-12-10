import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Tailwind,
  Text,
} from "@react-email/components";

type ForgotPasswordEmailProps = {
  userEmail: string;
  resetUrl: string;
};

export default function ForgotPasswordEmail({
  userEmail,
  resetUrl,
}: ForgotPasswordEmailProps) {
  return (
    <Html lang="en" dir="ltr">
      <Tailwind>
        <Head />
        <Preview>Reset your Jagiwa password</Preview>
        <Body className="bg-gray-100 py-[40px] font-sans">
          <Container className="mx-auto max-w-[600px] rounded-[12px] bg-white shadow-sm">
            <Section className="rounded-t-[12px] bg-blue-700 px-[40px] py-[32px] text-center">
              <Text className="m-0 text-[14px] font-semibold uppercase tracking-[2px] text-blue-100">
                Jagiwa Account Security
              </Text>
              <Heading className="mb-0 mt-[12px] text-[28px] font-bold text-white">
                Reset your password
              </Heading>
            </Section>

            <Section className="px-[40px] py-[32px]">
              <Text className="mb-[20px] text-[16px] leading-[24px] text-gray-800">
                Hello,
              </Text>
              <Text className="mb-[20px] text-[16px] leading-[24px] text-gray-700">
                We received a request to reset the password for the Jagiwa
                account associated with <strong>{userEmail}</strong>.
              </Text>
              <Text className="mb-[28px] text-[16px] leading-[24px] text-gray-700">
                This link expires in 24 hours. If you did not request a reset,
                you can safely ignore this email.
              </Text>

              <Section className="mb-[28px] text-center">
                <Button
                  href={resetUrl}
                  className="box-border rounded-[8px] bg-blue-700 px-[28px] py-[14px] text-[16px] font-semibold text-white no-underline"
                >
                  Choose a new password
                </Button>
              </Section>

              <Text className="mb-[8px] text-[14px] leading-[20px] text-gray-600">
                If the button does not work, copy and paste this link into your
                browser:
              </Text>
              <Text className="mb-[28px] break-all text-[14px] leading-[20px]">
                <Link href={resetUrl} className="text-blue-700 underline">
                  {resetUrl}
                </Link>
              </Text>

              <Section className="rounded-[8px] border-l-[4px] border-amber-400 bg-amber-50 px-[16px] py-[14px]">
                <Text className="m-0 text-[14px] leading-[20px] text-amber-900">
                  For your security, never share this link with anyone. Your
                  password will not change unless you use the link above.
                </Text>
              </Section>
            </Section>

            <Section className="rounded-b-[12px] border-t border-gray-200 bg-gray-50 px-[40px] py-[24px] text-center">
              <Text className="m-0 text-[12px] leading-[18px] text-gray-500">
                This password reset was requested for {userEmail}.
              </Text>
              <Text className="mb-0 mt-[8px] text-[12px] leading-[18px] text-gray-500">
                The Jagiwa Security Team
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}
