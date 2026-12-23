import React, { useMemo, useState } from "react";
import styled from "styled-components";
import {
  ArrowForwardRounded,
  CheckCircleOutlineRounded,
  RefreshRounded,
  RestartAltRounded,
} from "@mui/icons-material";

const ROUNDS = [
  {
    id: "web",
    plate: "Plate A",
    title: "Full-Stack Web Request Flow",
    prompt:
      "Arrange the layers in order from user interaction to persistent storage.",
    steps: [
      { id: "ui", label: "React UI", hint: "Client view" },
      { id: "api", label: "Express API", hint: "Route handler" },
      { id: "auth", label: "JWT Middleware", hint: "Verify token" },
      { id: "db", label: "PostgreSQL", hint: "Persist data" },
    ],
    note: "A typical MERN/PERN request travels from the React client to the Express router, clears JWT verification, and queries the relational database.",
  },
  {
    id: "android",
    plate: "Plate B",
    title: "Android MVVM Architecture",
    prompt:
      "Order the components from screen rendering down to remote network fetch.",
    steps: [
      { id: "xml", label: "Activity / XML", hint: "View layer" },
      { id: "vm", label: "ViewModel", hint: "UI state" },
      { id: "repo", label: "Repository", hint: "Data source" },
      { id: "retro", label: "Retrofit API", hint: "HTTP client" },
    ],
    note: "MVVM keeps Activity/XML decoupled from networking: UI observes ViewModel state, which delegates data loading to a Repository backed by Retrofit.",
  },
  {
    id: "ml",
    plate: "Plate C",
    title: "ML Inference Pipeline",
    prompt:
      "Sequence the stages from raw image upload to tumor prediction response.",
    steps: [
      { id: "raw", label: "Image Upload", hint: "Raw input" },
      { id: "prep", label: "Preprocessing", hint: "Resize & norm" },
      { id: "model", label: "VGG16 Model", hint: "Inference" },
      { id: "json", label: "JSON Verdict", hint: "API output" },
    ],
    note: "Incoming images must be resized and normalized to match training tensors before running through the model and returning a structured JSON prediction.",
  },
];

const shuffle = (arr, seed) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = (seed * 7 + i * 3 + 1) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  if (copy.every((item, idx) => item.id === arr[idx].id)) {
    copy.reverse();
  }
  return copy;
};

const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const TopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
`;

const RoundPills = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const RoundBtn = styled.button`
  font-family: var(--font-mono);
  font-size: 11.5px;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid
    ${({ theme, $active }) => ($active ? theme.primary : theme.border)};
  background: ${({ theme, $active }) =>
    $active ? theme.primarySoft : theme.bg};
  color: ${({ theme, $active }) =>
    $active ? theme.primary : theme.text_secondary};
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.primaryBorder};
  }
`;

const StatChip = styled.div`
  font-family: var(--font-mono);
  font-size: 12px;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text_secondary};

  strong {
    color: ${({ theme }) => theme.text_primary};
    margin-left: 6px;
  }
`;

const Board = styled.div`
  background: ${({ theme }) => theme.bg};
  border: 1px solid ${({ theme }) => theme.border_strong};
  border-radius: 14px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 22px;

  @media (max-width: 600px) {
    padding: 18px 16px;
  }
`;

const PlateMeta = styled.div`
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.primary};
  margin-bottom: 4px;
`;

const RoundTitle = styled.h4`
  font-family: var(--font-display);
  font-size: clamp(20px, 5vw, 25px);
  font-weight: 500;
  color: ${({ theme }) => theme.text_primary};
`;

const RoundPrompt = styled.p`
  font-size: 14px;
  color: ${({ theme }) => theme.text_secondary};
  margin-top: 4px;
`;

const ZoneLabel = styled.div`
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.text_muted};
  margin-bottom: 10px;
`;

const SlotRow = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: 720px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 420px) {
    grid-template-columns: 1fr;
  }
`;

const Slot = styled.button`
  position: relative;
  min-height: 76px;
  border-radius: 10px;
  border: 1px
    ${({ $filled, $status }) =>
      $status === "correct" || $status === "wrong" || $filled
        ? "solid"
        : "dashed"}
    ${({ theme, $status, $filled }) => {
      if ($status === "correct") return "#4ade80";
      if ($status === "wrong") return "#f87171";
      if ($filled) return theme.primaryBorder;
      return theme.border_strong;
    }};
  background: ${({ theme, $status, $filled }) => {
    if ($status === "correct") return "rgba(74, 222, 128, 0.1)";
    if ($status === "wrong") return "rgba(248, 113, 113, 0.1)";
    if ($filled) return theme.primarySoft;
    return theme.card_light;
  }};
  padding: 12px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 4px;
  text-align: left;
  cursor: ${({ $filled }) => ($filled ? "pointer" : "default")};
  transition: border-color 0.2s ease, transform 0.15s ease;

  &:hover {
    transform: ${({ $filled }) => ($filled ? "translateY(-1px)" : "none")};
  }
`;

const SlotIndex = styled.span`
  font-family: var(--font-mono);
  font-size: 10px;
  color: ${({ theme }) => theme.text_muted};
`;

const SlotLabel = styled.span`
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 500;
  color: ${({ theme, $empty }) =>
    $empty ? theme.text_muted : theme.text_primary};
`;

const SlotHint = styled.span`
  font-size: 11.5px;
  color: ${({ theme }) => theme.text_secondary};
`;

const PoolRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  min-height: 46px;
`;

const PoolCard = styled.button`
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  padding: 10px 15px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.border_strong};
  background: ${({ theme }) => theme.card};
  color: ${({ theme }) => theme.text_primary};
  cursor: pointer;
  transition: border-color 0.18s ease, transform 0.15s ease;

  strong {
    font-family: var(--font-mono);
    font-size: 12.5px;
    font-weight: 500;
  }

  span {
    font-size: 11px;
    color: ${({ theme }) => theme.text_muted};
  }

  &:hover {
    border-color: ${({ theme }) => theme.primary};
    transform: translateY(-2px);
  }
`;

const FeedbackBox = styled.div`
  padding: 14px 16px;
  border-radius: 10px;
  border: 1px solid
    ${({ $ok }) =>
      $ok ? "rgba(74, 222, 128, 0.35)" : "rgba(248, 113, 113, 0.35)"};
  background: ${({ $ok }) =>
    $ok ? "rgba(74, 222, 128, 0.08)" : "rgba(248, 113, 113, 0.08)"};
  color: ${({ theme }) => theme.text_primary};
  font-size: 13.5px;
  line-height: 1.6;
  display: flex;
  align-items: flex-start;
  gap: 10px;

  svg {
    color: ${({ $ok }) => ($ok ? "#4ade80" : "#f87171")};
    flex-shrink: 0;
    margin-top: 2px;
  }
`;

const Actions = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
`;

const Btn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  padding: 9px 16px;
  border-radius: 8px;
  border: 1px solid
    ${({ theme, $primary }) =>
      $primary ? theme.primary : theme.border_strong};
  background: ${({ theme, $primary }) =>
    $primary ? theme.primary : theme.card};
  color: ${({ theme, $primary }) =>
    $primary ? theme.button_text : theme.text_primary};
  cursor: pointer;

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

const StackCircuit = () => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [placed, setPlaced] = useState([]);
  const [checked, setChecked] = useState(false);
  const [solvedIds, setSolvedIds] = useState([]);

  const round = ROUNDS[roundIdx];
  const shuffled = useMemo(
    () => shuffle(round.steps, roundIdx + 2),
    [round, roundIdx]
  );

  const remaining = shuffled.filter(
    (step) => !placed.some((p) => p.id === step.id)
  );

  const allPlaced = placed.length === round.steps.length;
  const isAllCorrect =
    checked &&
    allPlaced &&
    placed.every((step, idx) => step.id === round.steps[idx].id);

  const switchRound = (idx) => {
    setRoundIdx(idx);
    setPlaced([]);
    setChecked(false);
  };

  const handlePick = (step) => {
    if (placed.length >= round.steps.length) return;
    setChecked(false);
    setPlaced((prev) => [...prev, step]);
  };

  const handleRemove = (idx) => {
    setChecked(false);
    setPlaced((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleVerify = () => {
    setChecked(true);
    const ok = placed.every((step, idx) => step.id === round.steps[idx].id);
    if (ok && !solvedIds.includes(round.id)) {
      setSolvedIds((prev) => [...prev, round.id]);
    }
  };

  return (
    <Wrap>
      <TopBar>
        <RoundPills role="tablist" aria-label="Architecture rounds">
          {ROUNDS.map((r, idx) => (
            <RoundBtn
              key={r.id}
              type="button"
              $active={idx === roundIdx}
              onClick={() => switchRound(idx)}
            >
              {r.plate}
              {solvedIds.includes(r.id) ? " ✓" : ""}
            </RoundBtn>
          ))}
        </RoundPills>

        <StatChip>
          Solved
          <strong>
            {solvedIds.length} / {ROUNDS.length}
          </strong>
        </StatChip>
      </TopBar>

      <Board>
        <div>
          <PlateMeta>
            {round.plate} · System Design Challenge
          </PlateMeta>
          <RoundTitle>{round.title}</RoundTitle>
          <RoundPrompt>{round.prompt}</RoundPrompt>
        </div>

        <div>
          <ZoneLabel>Active Pipeline (click a placed block to remove)</ZoneLabel>
          <SlotRow>
            {round.steps.map((expected, idx) => {
              const item = placed[idx];
              let status = null;
              if (checked && item) {
                status = item.id === expected.id ? "correct" : "wrong";
              }
              return (
                <Slot
                  key={`${round.id}-slot-${idx}`}
                  type="button"
                  $filled={Boolean(item)}
                  $status={status}
                  onClick={() => item && handleRemove(idx)}
                >
                  <SlotIndex>0{idx + 1}</SlotIndex>
                  <SlotLabel $empty={!item}>
                    {item ? item.label : "Drop stage here"}
                  </SlotLabel>
                  {item && <SlotHint>{item.hint}</SlotHint>}
                </Slot>
              );
            })}
          </SlotRow>
        </div>

        <div>
          <ZoneLabel>Shuffled Modules (click to place next)</ZoneLabel>
          <PoolRow>
            {remaining.length > 0 ? (
              remaining.map((step) => (
                <PoolCard
                  key={step.id}
                  type="button"
                  onClick={() => handlePick(step)}
                >
                  <strong>{step.label}</strong>
                  <span>{step.hint}</span>
                </PoolCard>
              ))
            ) : (
              <SlotHint>All modules placed — verify your pipeline.</SlotHint>
            )}
          </PoolRow>
        </div>

        {checked && (
          <FeedbackBox $ok={isAllCorrect}>
            <CheckCircleOutlineRounded style={{ fontSize: 18 }} />
            <div>
              <strong>
                {isAllCorrect
                  ? "Pipeline verified! "
                  : "Not quite — highlighted slots are out of order. "}
              </strong>
              {isAllCorrect
                ? round.note
                : "Click a red block to pull it back out and try a different sequence."}
            </div>
          </FeedbackBox>
        )}

        <Actions>
          <Btn
            type="button"
            onClick={() => {
              setPlaced([]);
              setChecked(false);
            }}
          >
            <RestartAltRounded style={{ fontSize: 16 }} /> Reset
          </Btn>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {!isAllCorrect && (
              <Btn
                type="button"
                $primary
                disabled={!allPlaced}
                onClick={handleVerify}
              >
                Verify Pipeline
              </Btn>
            )}
            {isAllCorrect && roundIdx < ROUNDS.length - 1 && (
              <Btn
                type="button"
                $primary
                onClick={() => switchRound(roundIdx + 1)}
              >
                Next Plate <ArrowForwardRounded style={{ fontSize: 15 }} />
              </Btn>
            )}
            {isAllCorrect && roundIdx === ROUNDS.length - 1 && (
              <Btn type="button" $primary onClick={() => switchRound(0)}>
                <RefreshRounded style={{ fontSize: 15 }} /> Replay
              </Btn>
            )}
          </div>
        </Actions>
      </Board>
    </Wrap>
  );
};

export default StackCircuit;
