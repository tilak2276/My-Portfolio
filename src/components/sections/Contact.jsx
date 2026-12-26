import React, { useRef, useState } from "react";
import styled from "styled-components";
import { motion } from "framer-motion";
import emailjs from "@emailjs/browser";
import { EASE_OUT } from "../../utils/motion";
import {
  ArrowOutwardRounded,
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
    label: "Career / hiring",
    buttonLabel: "Send career inquiry",
    placeholder:
      "Role, team focus, tech stack, and hiring timeline",
    Icon: WorkOutlineRounded,
  },
  {
    id: "freelance",
    label: "Freelance / collab",
    buttonLabel: "Send freelance inquiry",
    placeholder:
      "Project scope, goals, preferred timeline, and collaboration details",
    Icon: CodeRounded,
  },
  {
    id: "student",
    label: "Student / network",
    buttonLabel: "Send network note",
    placeholder:
      "What you are working on or what you would like to connect about",
    Icon: SchoolOutlined,
  },
  {
    id: "business",
    label: "Business / partner",
    buttonLabel: "Send business inquiry",
    placeholder:
      "Partnership context, goals, and how we can work together",
    Icon: BusinessOutlined,
  },
  {
    id: "general",
    label: "General note",
    buttonLabel: "Send note",
    placeholder: "Message or question",
    Icon: HelpOutlineRounded,
  },
];

const ROLE_PRESETS = [
  "Recruiter / Talent partner",
  "Hiring manager",
  "Founder / CEO",
  "Engineering lead",
  "Other",
];

const MAX_MESSAGE_LENGTH = 3000;

const Section = styled.section`
  position: relative;
  z-index: 1;
  width: 100%;
  padding: 80px 24px 80px;
  display: flex;
  justify-content: center;

  @media (max-width: 768px) {
    padding: 64px 20px 64px;
  }

  @media (max-width: 480px) {
    padding: 48px 16px 48px;
  }
`;

const Inner = styled.div`
  width: 100%;
  max-width: 1200px;
`;

const Layout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 0.72fr) minmax(0, 1.28fr);
  gap: 24px;
  align-items: start;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
    gap: 20px;
  }
`;

const InfoCard = styled(motion.div)`
  background: ${({ theme }) => theme.card};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 16px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;

  @media (max-width: 600px) {
    padding: 20px 16px;
  }
`;

const InfoTitle = styled.h3`
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 400;
  color: ${({ theme }) => theme.text_primary};
  line-height: 1.2;
`;

const InfoText = styled.p`
  font-size: 14px;
  line-height: 1.65;
  color: ${({ theme }) => theme.text_secondary};
`;

const QuickLinks = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 16px;
  border-top: 1px solid ${({ theme }) => theme.border};
`;

const QuickLink = styled.a`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
  height: 40px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.card_light};
  color: ${({ theme }) => theme.text_primary};
  text-decoration: none;
  font-size: 14px;
  transition: border-color 160ms var(--ease-out), color 160ms var(--ease-out);

  span {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  > svg {
    color: ${({ theme }) => theme.text_muted};
    flex-shrink: 0;
  }

  &:hover {
    border-color: ${({ theme }) => theme.primaryBorder};
    color: ${({ theme }) => theme.primary};
  }

  &:hover > svg {
    color: ${({ theme }) => theme.primary};
  }
`;

const ContactForm = styled(motion.form)`
  background: ${({ theme }) => theme.card};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 16px;
  padding: 28px 32px;
  display: flex;
  flex-direction: column;
  gap: 20px;

  @media (max-width: 600px) {
    padding: 20px 16px;
  }
`;

const FormHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const FormHeading = styled.h3`
  font-family: var(--font-display);
  font-size: clamp(22px, 4vw, 28px);
  font-weight: 400;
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
  font-size: 12px;
  color: ${({ theme }) => theme.text_secondary};

  span.req {
    color: ${({ theme }) => theme.primary};
    margin-left: 4px;
  }

  span.opt {
    color: ${({ theme }) => theme.text_muted};
    margin-left: 4px;
  }
`;

const CharCount = styled.span`
  font-family: var(--font-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: ${({ theme, $nearLimit }) =>
    $nearLimit ? theme.negative : theme.text_muted};
`;

const InquiryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;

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
  height: 40px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid
    ${({ theme, $active }) => ($active ? theme.primaryBorder : theme.border)};
  background: ${({ theme, $active }) =>
    $active ? theme.primarySoft : theme.bg};
  color: ${({ theme, $active }) =>
    $active ? theme.text_primary : theme.text_secondary};
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: ${({ $active }) => ($active ? 500 : 400)};
  text-align: left;
  cursor: pointer;
  transition: border-color 160ms var(--ease-out),
    background-color 160ms var(--ease-out), color 160ms var(--ease-out);

  svg {
    color: ${({ theme, $active }) =>
      $active ? theme.primary : theme.text_muted};
    flex-shrink: 0;
  }

  &:hover {
    border-color: ${({ theme }) => theme.border_strong};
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
  font-size: 12px;
  height: 32px;
  padding: 0 12px;
  border-radius: 6px;
  border: 1px solid
    ${({ theme, $active }) => ($active ? theme.primaryBorder : theme.border)};
  background: ${({ theme, $active }) =>
    $active ? theme.primarySoft : theme.card_light};
  color: ${({ theme, $active }) =>
    $active ? theme.primary : theme.text_secondary};
  cursor: pointer;
  transition: border-color 160ms var(--ease-out), color 160ms var(--ease-out),
    background-color 160ms var(--ease-out);

  &:hover {
    border-color: ${({ theme }) => theme.border_strong};
    color: ${({ theme }) => theme.text_primary};
  }
`;

const FieldGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;

  @media (max-width: 580px) {
    grid-template-columns: 1fr;
  }
`;

const Input = styled.input`
  width: 100%;
  height: 44px;
  background: ${({ theme }) => theme.bg};
  border: 1px solid ${({ theme }) => theme.border};
  outline: none;
  font-family: var(--font-body);
  font-size: 14px;
  color: ${({ theme }) => theme.text_primary};
  border-radius: 8px;
  padding: 0 12px;
  transition: border-color 160ms var(--ease-out);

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
  padding: 12px;
  resize: vertical;
  min-height: 128px;
  transition: border-color 160ms var(--ease-out);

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
  gap: 16px;
  padding-top: 8px;
  flex-wrap: wrap;

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
`;

const PrivacyNote = styled.p`
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.5;
  color: ${({ theme }) => theme.text_muted};
  max-width: 320px;

  @media (max-width: 640px) {
    max-width: none;
  }
`;

const SubmitButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 20px;
  border-radius: 8px;
  border: none;
  background: ${({ theme }) => theme.button};
  color: ${({ theme }) => theme.button_text};
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity 160ms var(--ease-out), transform 120ms var(--ease-out);

  &:hover:not(:disabled) {
    opacity: 0.9;
  }

  &:active:not(:disabled) {
    transform: scale(0.98);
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
  padding: 12px;
  border-radius: 8px;
  border: 1px solid
    ${({ theme, $error }) =>
      $error ? theme.negative : theme.positive};
  background: ${({ theme }) => theme.bg};
  color: ${({ theme, $error }) =>
    $error ? theme.negative : theme.positive};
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
    if (sending) return;

    if (!fullName.trim() || !message.trim()) {
      setStatus({
        error: true,
        text: "Please enter your name and message before sending.",
      });
      return;
    }

    const serviceId = process.env.REACT_APP_EMAILJS_SERVICE_ID;
    const templateId = process.env.REACT_APP_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.REACT_APP_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      setStatus({
        error: true,
        text: "The contact form is temporarily unavailable. Please reach out via LinkedIn or GitHub.",
      });
      return;
    }

    setSending(true);
    setStatus(null);

    emailjs.sendForm(serviceId, templateId, form.current, publicKey).then(
      () => {
        setStatus({
          error: false,
          text: "Inquiry sent. I will reply soon",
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
          index="06"
          label="Communication"
          title="Get in touch"
          subtitle="Open to software engineering, full-stack roles, internships, and collaborations"
        />

        <Layout>
          <InfoCard
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.38, ease: EASE_OUT }}
          >
            <InfoTitle>Direct channels</InfoTitle>
            <InfoText>
              Send a structured inquiry with the form, or reach out through any
              profile below.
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
                <ArrowOutwardRounded style={{ fontSize: 16 }} aria-hidden="true" />
              </QuickLink>
              <QuickLink
                href={Bio.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>
                  <LinkedIn style={{ fontSize: 18 }} /> LinkedIn
                </span>
                <ArrowOutwardRounded style={{ fontSize: 16 }} aria-hidden="true" />
              </QuickLink>
              <QuickLink
                href={Bio.twitter}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>
                  <Twitter style={{ fontSize: 18 }} /> X / Twitter
                </span>
                <ArrowOutwardRounded style={{ fontSize: 16 }} aria-hidden="true" />
              </QuickLink>
              <QuickLink
                href={Bio.insta}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>
                  <Instagram style={{ fontSize: 18 }} /> Instagram
                </span>
                <ArrowOutwardRounded style={{ fontSize: 16 }} aria-hidden="true" />
              </QuickLink>
              <QuickLink
                href={Bio.resume}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>
                  <DescriptionRounded style={{ fontSize: 18 }} /> Resume
                </span>
                <ArrowOutwardRounded style={{ fontSize: 16 }} aria-hidden="true" />
              </QuickLink>
            </QuickLinks>
          </InfoCard>

          <ContactForm
            ref={form}
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.42, delay: 0.06, ease: EASE_OUT }}
          >
            <FormHeader>
              <FormHeading>Send an inquiry</FormHeading>
              <FormSubheading>
                Delivered to {Bio.name.split(" ")[0]}’s inbox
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
                Inquiry type<span className="req">*</span>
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
                  Full name<span className="req">*</span>
                </FieldLabel>
                <Input
                  id="contact-name"
                  type="text"
                  placeholder="Maya Chen"
                  name="from_name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </FieldBlock>

              <FieldBlock>
                <FieldLabel htmlFor="contact-email">
                  Email address<span className="req">*</span>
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
                Company or organization
                <span className="opt">(optional)</span>
              </FieldLabel>
              <Input
                id="contact-company"
                type="text"
                placeholder="Company name"
                name="company"
              />
            </FieldBlock>

            <FieldBlock>
              <FieldLabel htmlFor="contact-role">
                Role or title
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
                placeholder="Custom title"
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
              <StatusMessage
                $error={status.error}
                role="status"
                aria-live="polite"
              >
                {status.text}
              </StatusMessage>
            )}

            <FormFooter>
              <PrivacyNote>
                Sent privately and never shared
              </PrivacyNote>
              <SubmitButton type="submit" disabled={sending}>
                <SendRounded style={{ fontSize: 16 }} />
                {sending ? "Sending" : activeInquiry.buttonLabel}
              </SubmitButton>
            </FormFooter>
          </ContactForm>
        </Layout>
      </Inner>
    </Section>
  );
};

export default Contact;
