import React, { useRef, useState } from "react";
import styled from "styled-components";
import emailjs from "@emailjs/browser";
import {
  BusinessOutlined,
  CodeRounded,
  DescriptionRounded,
  GitHub,
  HelpOutlineRounded,
  Instagram,
  LinkedIn,
  SchoolOutlined,
  SendRounded,
  Twitter,
  WorkOutlineRounded,
} from "@mui/icons-material";
import { Bio } from "../../data/constants";
import SectionHeader from "../SectionHeader";

const INQUIRY_TYPES = [
  {
    id: "career",
    label: "Career / Hiring",
    buttonLabel: "Send Career Inquiry",
    placeholder:
      "Tell me about the role, team focus, tech stack, and timeline for hiring...",
    Icon: WorkOutlineRounded,
  },
  {
    id: "freelance",
    label: "Freelance / Collab",
    buttonLabel: "Send Freelance Inquiry",
    placeholder:
      "Share your project scope, goals, preferred timeline, and collaboration details...",
    Icon: CodeRounded,
  },
  {
    id: "student",
    label: "Student / Network",
    buttonLabel: "Send Network Note",
    placeholder:
      "Say hello! Tell me what you're working on or what you'd like to connect about...",
    Icon: SchoolOutlined,
  },
  {
    id: "business",
    label: "Business / Partner",
    buttonLabel: "Send Business Inquiry",
    placeholder:
      "Outline the partnership idea, organization context, and how we can work together...",
    Icon: BusinessOutlined,
  },
  {
    id: "general",
    label: "General Note",
    buttonLabel: "Send General Note",
    placeholder: "Write your message or question here...",
    Icon: HelpOutlineRounded,
  },
];

const ROLE_PRESETS = [
  "Recruiter / Talent Partner",
  "Hiring Manager",
  "Founder / CEO",
  "Engineering Lead",
  "Other",
];

const MAX_MESSAGE_LENGTH = 3000;

const Section = styled.section`
  position: relative;
  z-index: 1;
  width: 100%;
  padding: 96px 24px 80px;
  display: flex;
  justify-content: center;

  @media (max-width: 768px) {
    padding: 72px 20px 60px;
  }

  @media (max-width: 480px) {
    padding: 56px 16px 48px;
  }
`;

const Inner = styled.div`
  width: 100%;
  max-width: 1180px;
`;

const Layout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 0.72fr) minmax(0, 1.28fr);
  gap: 28px;
  align-items: start;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
  }
`;

const InfoCard = styled.div`
  background: ${({ theme }) => theme.card};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 16px;
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 20px;

  @media (max-width: 600px) {
    padding: 22px 18px;
  }
`;

const InfoTitle = styled.h3`
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 500;
  color: ${({ theme }) => theme.text_primary};
  line-height: 1.2;
`;

const InfoText = styled.p`
  font-size: 14.5px;
  line-height: 1.7;
  color: ${({ theme }) => theme.text_secondary};
`;

const QuickLinks = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 8px;
  border-top: 1px solid ${({ theme }) => theme.border};
`;

const QuickLink = styled.a`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
  padding: 11px 14px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.card_light};
  color: ${({ theme }) => theme.text_primary};
  text-decoration: none;
  font-size: 14px;
  transition: border-color 0.2s ease, color 0.2s ease;

  span {
    display: inline-flex;
    align-items: center;
    gap: 10px;
  }

  em {
    font-style: normal;
    font-family: var(--font-mono);
    font-size: 11.5px;
    color: ${({ theme }) => theme.text_muted};
  }

  &:hover {
    border-color: ${({ theme }) => theme.primaryBorder};
    color: ${({ theme }) => theme.primary};
  }
`;

const ContactForm = styled.form`
  background: ${({ theme }) => theme.card};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 16px;
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 20px;

  @media (max-width: 600px) {
    padding: 22px 18px;
  }
`;

const FormHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const FormHeading = styled.h3`
  font-family: var(--font-display);
  font-size: clamp(24px, 5.5vw, 30px);
  font-weight: 500;
  letter-spacing: -0.015em;
  color: ${({ theme }) => theme.text_primary};
  line-height: 1.15;
`;

const FormSubheading = styled.p`
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.text_muted};
  line-height: 1.5;
`;

const FieldBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const LabelRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

const FieldLabel = styled.label`
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.text_secondary};

  span.req {
    color: ${({ theme }) => theme.primary};
    margin-left: 3px;
  }

  span.opt {
    text-transform: lowercase;
    letter-spacing: 0.02em;
    color: ${({ theme }) => theme.text_muted};
    margin-left: 4px;
  }
`;

const CharCount = styled.span`
  font-family: var(--font-mono);
  font-size: 11px;
  color: ${({ theme, $nearLimit }) =>
    $nearLimit ? "#f87171" : theme.text_muted};
`;

const InquiryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;

  @media (max-width: 680px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 440px) {
    grid-template-columns: 1fr;
  }
`;

const InquiryOption = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 13px;
  border-radius: 8px;
  border: 1px solid
    ${({ theme, $active }) => ($active ? theme.primary : theme.border)};
  background: ${({ theme, $active }) =>
    $active ? theme.primarySoft : theme.bg};
  color: ${({ theme, $active }) =>
    $active ? theme.text_primary : theme.text_secondary};
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: ${({ $active }) => ($active ? 600 : 400)};
  text-align: left;
  cursor: pointer;
  transition: border-color 0.18s ease, background-color 0.18s ease,
    color 0.18s ease;

  svg {
    color: ${({ theme, $active }) =>
      $active ? theme.primary : theme.text_muted};
    flex-shrink: 0;
  }

  &:hover {
    border-color: ${({ theme }) => theme.primaryBorder};
    color: ${({ theme }) => theme.text_primary};
  }
`;

const RoleChipRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const RoleChip = styled.button`
  font-family: var(--font-mono);
  font-size: 11px;
  padding: 6px 11px;
  border-radius: 6px;
  border: 1px solid
    ${({ theme, $active }) => ($active ? theme.primary : theme.border)};
  background: ${({ theme, $active }) =>
    $active ? theme.primarySoft : theme.card_light};
  color: ${({ theme, $active }) =>
    $active ? theme.primary : theme.text_secondary};
  cursor: pointer;
  transition: border-color 0.18s ease, color 0.18s ease,
    background-color 0.18s ease;

  &:hover {
    border-color: ${({ theme }) => theme.primaryBorder};
    color: ${({ theme }) => theme.text_primary};
  }
`;

const FieldGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;

  @media (max-width: 580px) {
    grid-template-columns: 1fr;
  }
`;

const Input = styled.input`
  width: 100%;
  background: ${({ theme }) => theme.bg};
  border: 1px solid ${({ theme }) => theme.border};
  outline: none;
  font-family: var(--font-body);
  font-size: 14px;
  color: ${({ theme }) => theme.text_primary};
  border-radius: 8px;
  padding: 12px 14px;
  transition: border-color 0.2s ease;

  &::placeholder {
    color: ${({ theme }) => theme.text_muted};
  }

  &:focus {
    border-color: ${({ theme }) => theme.primary};
  }

  @media (max-width: 768px) {
    font-size: 16px;
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  background: ${({ theme }) => theme.bg};
  border: 1px solid ${({ theme }) => theme.border};
  outline: none;
  font-family: var(--font-body);
  font-size: 14px;
  line-height: 1.6;
  color: ${({ theme }) => theme.text_primary};
  border-radius: 8px;
  padding: 12px 14px;
  resize: vertical;
  min-height: 132px;
  transition: border-color 0.2s ease;

  &::placeholder {
    color: ${({ theme }) => theme.text_muted};
  }

  &:focus {
    border-color: ${({ theme }) => theme.primary};
  }

  @media (max-width: 768px) {
    font-size: 16px;
  }
`;

const FormFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding-top: 8px;
  flex-wrap: wrap;

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: stretch;
    gap: 14px;
  }
`;

const PrivacyNote = styled.p`
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 1.55;
  color: ${({ theme }) => theme.text_muted};
  max-width: 310px;

  @media (max-width: 640px) {
    max-width: none;
  }
`;

const SubmitButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 22px;
  border-radius: 8px;
  border: none;
  background: ${({ theme }) => theme.text_primary};
  color: ${({ theme }) => theme.bg};
  font-family: var(--font-body);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity 0.2s ease, transform 0.15s ease;

  &:hover:not(:disabled) {
    opacity: 0.9;
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  @media (max-width: 580px) {
    width: 100%;
  }
`;

const StatusMessage = styled.p`
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.5;
  padding: 10px 14px;
  border-radius: 8px;
  border: 1px solid
    ${({ $error }) =>
      $error ? "rgba(248, 113, 113, 0.35)" : "rgba(74, 222, 128, 0.35)"};
  background: ${({ $error }) =>
    $error ? "rgba(248, 113, 113, 0.08)" : "rgba(74, 222, 128, 0.08)"};
  color: ${({ $error }) => ($error ? "#f87171" : "#4ade80")};
`;

const Contact = () => {
  const form = useRef();
  const [inquiryId, setInquiryId] = useState("career");
  const [fullName, setFullName] = useState("");
  const [selectedRoleChip, setSelectedRoleChip] = useState("");
  const [roleValue, setRoleValue] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState(null);

  const activeInquiry =
    INQUIRY_TYPES.find((item) => item.id === inquiryId) || INQUIRY_TYPES[0];

  const handleRoleChipClick = (preset) => {
    if (selectedRoleChip === preset) {
      setSelectedRoleChip("");
      setRoleValue("");
      return;
    }
    setSelectedRoleChip(preset);
    if (preset === "Other") {
      setRoleValue("");
    } else {
      setRoleValue(preset);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const serviceId = process.env.REACT_APP_EMAILJS_SERVICE_ID;
    const templateId = process.env.REACT_APP_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.REACT_APP_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      setStatus({
        error: true,
        text: "Email service is not configured yet. Please set the REACT_APP_EMAILJS_* variables in .env.local.",
      });
      return;
    }

    setSending(true);
    setStatus(null);

    emailjs.sendForm(serviceId, templateId, form.current, publicKey).then(
      () => {
        setStatus({
          error: false,
          text: "Your inquiry has been sent successfully. I'll reply soon!",
        });
        form.current.reset();
        setFullName("");
        setRoleValue("");
        setSelectedRoleChip("");
        setMessage("");
        setInquiryId("career");
        setSending(false);
      },
      (error) => {
        setStatus({
          error: true,
          text: error?.text || "Failed to send message. Please try again.",
        });
        setSending(false);
      }
    );
  };

  return (
    <Section id="Contact">
      <Inner>
        <SectionHeader
          label="Communication"
          title="Get in Touch"
          subtitle="Open to full-stack engineering roles, Android development opportunities, internships, and interesting collaborations."
        />

        <Layout>
          <InfoCard>
            <InfoTitle>Let’s build something meaningful.</InfoTitle>
            <InfoText>
              Whether you have a role, a freelance project, or just want to
              connect about software engineering, send a structured inquiry or
              reach out through any channel below.
            </InfoText>

            <QuickLinks>
              <QuickLink
                href={Bio.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>
                  <GitHub style={{ fontSize: 18 }} /> GitHub
                </span>
                <em>↗</em>
              </QuickLink>
              <QuickLink
                href={Bio.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>
                  <LinkedIn style={{ fontSize: 18 }} /> LinkedIn
                </span>
                <em>↗</em>
              </QuickLink>
              <QuickLink
                href={Bio.twitter}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>
                  <Twitter style={{ fontSize: 18 }} /> X / Twitter
                </span>
                <em>↗</em>
              </QuickLink>
              <QuickLink
                href={Bio.insta}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>
                  <Instagram style={{ fontSize: 18 }} /> Instagram
                </span>
                <em>↗</em>
              </QuickLink>
              <QuickLink
                href={Bio.resume}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>
                  <DescriptionRounded style={{ fontSize: 18 }} /> Resume
                </span>
                <em>↗</em>
              </QuickLink>
            </QuickLinks>
          </InfoCard>

          <ContactForm ref={form} onSubmit={handleSubmit}>
            <FormHeader>
              <FormHeading>Send a Direct Inquiry</FormHeading>
              <FormSubheading>
                Delivered directly to {Bio.name.split(" ")[0]}’s primary inbox.
              </FormSubheading>
            </FormHeader>

            <input
              type="hidden"
              name="inquiry_type"
              value={activeInquiry.label}
            />
            <input
              type="hidden"
              name="subject"
              value={`[${activeInquiry.label}] Inquiry from ${
                fullName.trim() || "Portfolio Visitor"
              }`}
            />

            <FieldBlock>
              <FieldLabel as="div">
                Inquiry Type<span className="req">*</span>
              </FieldLabel>
              <InquiryGrid role="radiogroup" aria-label="Inquiry Type">
                {INQUIRY_TYPES.map((item) => {
                  const IconComponent = item.Icon;
                  const isActive = inquiryId === item.id;
                  return (
                    <InquiryOption
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      $active={isActive}
                      onClick={() => setInquiryId(item.id)}
                    >
                      <IconComponent style={{ fontSize: 16 }} />
                      <span>{item.label}</span>
                    </InquiryOption>
                  );
                })}
              </InquiryGrid>
            </FieldBlock>

            <FieldGrid>
              <FieldBlock>
                <FieldLabel htmlFor="contact-name">
                  Full Name<span className="req">*</span>
                </FieldLabel>
                <Input
                  id="contact-name"
                  type="text"
                  placeholder="e.g. Maya Chen"
                  name="from_name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </FieldBlock>

              <FieldBlock>
                <FieldLabel htmlFor="contact-email">
                  Email Address<span className="req">*</span>
                </FieldLabel>
                <Input
                  id="contact-email"
                  type="email"
                  placeholder="maya@company.com"
                  name="from_email"
                  required
                />
              </FieldBlock>
            </FieldGrid>

            <FieldBlock>
              <FieldLabel htmlFor="contact-company">
                Company / Organization
                <span className="opt">(optional)</span>
              </FieldLabel>
              <Input
                id="contact-company"
                type="text"
                placeholder="e.g. DeepMind, Microsoft, Startup"
                name="company"
              />
            </FieldBlock>

            <FieldBlock>
              <FieldLabel htmlFor="contact-role">
                Your Role / Title
                <span className="opt">(optional)</span>
              </FieldLabel>
              <RoleChipRow role="group" aria-label="Role presets">
                {ROLE_PRESETS.map((preset) => (
                  <RoleChip
                    key={preset}
                    type="button"
                    $active={selectedRoleChip === preset}
                    onClick={() => handleRoleChipClick(preset)}
                  >
                    {preset}
                  </RoleChip>
                ))}
              </RoleChipRow>
              <Input
                id="contact-role"
                type="text"
                placeholder="Or type custom role title (e.g. Lead Engineer)..."
                name="role"
                value={roleValue}
                onChange={(e) => {
                  setRoleValue(e.target.value);
                  if (
                    selectedRoleChip &&
                    selectedRoleChip !== "Other" &&
                    e.target.value !== selectedRoleChip
                  ) {
                    setSelectedRoleChip("");
                  }
                }}
              />
            </FieldBlock>

            <FieldBlock>
              <LabelRow>
                <FieldLabel htmlFor="contact-message">
                  Message<span className="req">*</span>
                </FieldLabel>
                <CharCount $nearLimit={message.length > MAX_MESSAGE_LENGTH - 150}>
                  {message.length} / {MAX_MESSAGE_LENGTH} chars
                </CharCount>
              </LabelRow>
              <TextArea
                id="contact-message"
                name="message"
                placeholder={activeInquiry.placeholder}
                maxLength={MAX_MESSAGE_LENGTH}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                required
              />
            </FieldBlock>

            {status && (
              <StatusMessage $error={status.error}>{status.text}</StatusMessage>
            )}

            <FormFooter>
              <PrivacyNote>
                Direct communication guarantee: your note is sent privately and
                is never shared.
              </PrivacyNote>
              <SubmitButton type="submit" disabled={sending}>
                <SendRounded style={{ fontSize: 16 }} />
                {sending ? "Sending..." : activeInquiry.buttonLabel}
              </SubmitButton>
            </FormFooter>
          </ContactForm>
        </Layout>
      </Inner>
    </Section>
  );
};

export default Contact;
