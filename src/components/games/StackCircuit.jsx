import React, { useMemo, useState } from "react";
import styled from "styled-components";
import {
  ArrowForwardRounded,
  CheckCircleOutlineRounded,
  ErrorOutlineRounded,
  RefreshRounded,
  RestartAltRounded,
} from "@mui/icons-material";

const ROUNDS = [
  {
    id: "web",
    plate: "Plate A",
    title: "Full-stack web request flow",
    prompt:
      "Arrange the layers in order from user interaction to persistent storage.",
    steps: [
      { id: "ui", label: "React UI", hint: "Client view" },
      { id: "api", label: "Express API", hint: "Route handler" },
      { id: "auth", label: "JWT middleware", hint: "Verify token" },
      { id: "db", label: "MongoDB", hint: "Persist data" },
    ],
    note: "A typical MERN request travels from the React client to the Express router, clears JWT verification, and queries MongoDB.",
  },
  {
    id: "rag",
    plate: "Plate B",
    title: "Document RAG pipeline",
    prompt:
      "Order the stages from document upload to cited streaming answer.",
    steps: [
      { id: "upload", label: "File upload", hint: "PDF / MD / TXT" },
      { id: "embed", label: "Chunk & embed", hint: "MiniLM vectors" },
      { id: "search", label: "Vector search", hint: "Retrieve context" },
      { id: "stream", label: "SSE response", hint: "Cited answer" },
    ],
    note: "Documents are split into chunks and embedded locally, matched via vector search, and streamed back over SSE with inline citations.",
  },
  {
    id: "ml",
    plate: "Plate C",
    title: "ML inference pipeline",
    prompt:
      "Sequence the stages from raw dataset input to trained model output.",
    steps: [
      { id: "raw", label: "Raw dataset", hint: "Input data" },
      { id: "prep", label: "Preprocessing", hint: "pandas & NumPy" },
      { id: "model", label: "scikit-learn", hint: "Train & tune" },
      { id: "json", label: "Prediction", hint: "Scored output" },
    ],
    note: "Raw data is cleaned, encoded, and scaled with pandas and NumPy before fitting scikit-learn models and generating predictions.",
  },
];

const shuffle = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  if (copy.every((item, idx) => item.id === arr[idx].id)) {
    copy.reverse();
  }
  return copy;
};

const SrOnly = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`;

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
  font-size: 12px;
  height: 36px;
  padding: 0 12px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 1px solid
    ${({ theme, $active }) => ($active ? theme.primaryBorder : theme.border)};
  background: ${({ theme, $active }) =>
    $active ? theme.primarySoft : theme.bg};
  color: ${({ theme, $active }) =>
    $active ? theme.primary : theme.text_secondary};
  cursor: pointer;
  transition: border-color 160ms var(--ease-out), color 160ms var(--ease-out),
    background-color 160ms var(--ease-out);

  &:hover {
    border-color: ${({ theme }) => theme.border_strong};
    color: ${({ theme }) => theme.text_primary};
  }

  @media (pointer: coarse), (max-width: 600px) {
    height: 44px;
  }
`;

const SolvedDot = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: ${({ theme }) => theme.positive};
  flex-shrink: 0;
`;

const StatChip = styled.div`
  font-family: var(--font-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  height: 36px;
  padding: 0 12px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text_secondary};

  strong {
    color: ${({ theme }) => theme.text_primary};
    font-weight: 500;
    margin-left: 8px;
  }
`;

const Board = styled.div`
  background: ${({ theme }) => theme.bg};
  border: 1px solid ${({ theme }) => theme.border_strong};
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;

  @media (max-width: 600px) {
    padding: 16px;
    gap: 20px;
  }
`;

const PlateMeta = styled.div`
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.primary};
  margin-bottom: 4px;
`;

const RoundTitle = styled.h4`
  font-family: var(--font-display);
  font-size: clamp(20px, 5vw, 24px);
  font-weight: 400;
  color: ${({ theme }) => theme.text_primary};
`;

const RoundPrompt = styled.p`
  font-size: 14px;
  color: ${({ theme }) => theme.text_secondary};
  margin-top: 4px;
`;

const ZoneLabel = styled.div`
  font-family: var(--font-mono);
  font-size: 12px;
  color: ${({ theme }) => theme.text_muted};
  margin-bottom: 12px;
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
  border-radius: 8px;
  border: 1px
    ${({ $filled, $status }) =>
      $status === "correct" || $status === "wrong" || $filled
        ? "solid"
        : "dashed"}
    ${({ theme, $status, $filled }) => {
      if ($status === "correct") return theme.positive;
      if ($status === "wrong") return theme.negative;
      if ($filled) return theme.primaryBorder;
      return theme.border_strong;
    }};
  background: ${({ theme, $status, $filled }) => {
    if ($status === "correct") {
      return theme.mode === "dark"
        ? "rgba(76, 195, 138, 0.1)"
        : "rgba(22, 163, 74, 0.08)";
    }
    if ($status === "wrong") {
      return theme.mode === "dark"
        ? "rgba(229, 72, 77, 0.1)"
        : "rgba(220, 38, 38, 0.08)";
    }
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
  transition: border-color 160ms var(--ease-out),
    background-color 160ms var(--ease-out);

  &:hover:not(:disabled) {
    border-color: ${({ theme, $status }) =>
      $status === "correct"
        ? theme.positive
        : $status === "wrong"
        ? theme.negative
        : theme.primary};
  }
`;

const SlotIndex = styled.span`
  font-family: var(--font-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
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
  font-size: 12px;
  color: ${({ theme }) => theme.text_secondary};
`;

const PoolRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 48px;
  align-items: center;
`;

const PoolCard = styled.button`
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 12px 16px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border_strong};
  background: ${({ theme }) => theme.card};
  color: ${({ theme }) => theme.text_primary};
  cursor: pointer;
  transition: border-color 160ms var(--ease-out),
    background-color 160ms var(--ease-out);

  strong {
    font-family: var(--font-mono);
    font-size: 13px;
    font-weight: 500;
  }

  span {
    font-size: 12px;
    color: ${({ theme }) => theme.text_muted};
  }

  &:hover {
    border-color: ${({ theme }) => theme.primaryBorder};
    background: ${({ theme }) => theme.card_light};
  }
`;

const FeedbackBox = styled.div`
  padding: 12px 16px;
  border-radius: 8px;
  border: 1px solid
    ${({ theme, $ok }) => ($ok ? theme.positive : theme.negative)};
  background: ${({ theme, $ok }) =>
    $ok
      ? theme.mode === "dark"
        ? "rgba(76, 195, 138, 0.08)"
        : "rgba(22, 163, 74, 0.06)"
      : theme.mode === "dark"
      ? "rgba(229, 72, 77, 0.08)"
      : "rgba(220, 38, 38, 0.06)"};
  color: ${({ theme }) => theme.text_primary};
  font-size: 14px;
  line-height: 1.6;
  display: flex;
  align-items: flex-start;
  gap: 12px;

  svg {
    color: ${({ theme, $ok }) => ($ok ? theme.positive : theme.negative)};
    flex-shrink: 0;
    margin-top: 2px;
  }
`;

const Actions = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
`;

const ActionGroup = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const Btn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 36px;
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  padding: 0 16px;
  border-radius: 8px;
  border: 1px solid
    ${({ theme, $primary }) =>
      $primary ? theme.primary : theme.border_strong};
  background: ${({ theme, $primary }) =>
    $primary ? theme.primary : theme.card};
  color: ${({ theme, $primary }) =>
    $primary ? (theme.mode === "dark" ? "#141413" : "#FFFFFF") : theme.text_primary};
  cursor: pointer;
  transition: opacity 160ms var(--ease-out), border-color 160ms var(--ease-out),
    transform 120ms var(--ease-out);

  &:hover:not(:disabled) {
    opacity: 0.92;
  }

  &:active:not(:disabled) {
    transform: scale(0.98);
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  @media (pointer: coarse), (max-width: 600px) {
    height: 44px;
  }
`;

const makeEmptySlots = (len) => Array.from({ length: len }, () => null);

const StackCircuit = () => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [placed, setPlaced] = useState(() =>
    makeEmptySlots(ROUNDS[0].steps.length)
  );
  const [checked, setChecked] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [solvedIds, setSolvedIds] = useState([]);

  const round = ROUNDS[roundIdx];
  const shuffled = useMemo(
    () => shuffle(round.steps),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [round, shuffleSeed]
  );

  const remaining = shuffled.filter(
    (step) => !placed.some((p) => p && p.id === step.id)
  );

  const allPlaced = placed.every(Boolean);
  const isAllCorrect =
    checked &&
    allPlaced &&
    placed.every((step, idx) => step && step.id === round.steps[idx].id);

  const switchRound = (idx) => {
    setRoundIdx(idx);
    setPlaced(makeEmptySlots(ROUNDS[idx].steps.length));
    setChecked(false);
    setAnnouncement("");
    setShuffleSeed((n) => n + 1);
  };

  const handlePick = (step) => {
    const emptyIdx = placed.indexOf(null);
    if (emptyIdx === -1) return;
    setChecked(false);
    setPlaced((prev) => {
      const next = [...prev];
      next[emptyIdx] = step;
      return next;
    });
    setAnnouncement(`Placed ${step.label} in slot 0${emptyIdx + 1}.`);
  };

  const handleRemove = (idx) => {
    const removed = placed[idx];
    if (!removed) return;
    setChecked(false);
    setPlaced((prev) => {
      const next = [...prev];
      next[idx] = null;
      return next;
    });
    setAnnouncement(`Removed ${removed.label} from slot 0${idx + 1}.`);
  };

  const handleVerify = () => {
    setChecked(true);
    const ok = placed.every(
      (step, idx) => step && step.id === round.steps[idx].id
    );
    if (ok && !solvedIds.includes(round.id)) {
      setSolvedIds((prev) => [...prev, round.id]);
    }
  };

  return (
    <Wrap>
      <SrOnly aria-live="polite">{announcement}</SrOnly>
      <TopBar>
        <RoundPills role="tablist" aria-label="Architecture rounds">
          {ROUNDS.map((r, idx) => {
            const solved = solvedIds.includes(r.id);
            return (
              <RoundBtn
                key={r.id}
                type="button"
                role="tab"
                aria-selected={idx === roundIdx}
                $active={idx === roundIdx}
                onClick={() => switchRound(idx)}
              >
                {solved && <SolvedDot aria-hidden="true" />}
                <span>
                  {r.plate}
                  {solved && <SrOnly> (solved)</SrOnly>}
                </span>
              </RoundBtn>
            );
          })}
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
          <PlateMeta>{round.plate} · System design challenge</PlateMeta>
          <RoundTitle>{round.title}</RoundTitle>
          <RoundPrompt>{round.prompt}</RoundPrompt>
        </div>

        <div>
          <ZoneLabel>Active pipeline (select a placed block to remove)</ZoneLabel>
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
                  disabled={!item}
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
          <ZoneLabel>Shuffled modules (select to place next)</ZoneLabel>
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
              <SlotHint>All modules placed — verify the pipeline</SlotHint>
            )}
          </PoolRow>
        </div>

        {checked && (
          <FeedbackBox $ok={isAllCorrect} role="status" aria-live="polite">
            {isAllCorrect ? (
              <CheckCircleOutlineRounded style={{ fontSize: 18 }} />
            ) : (
              <ErrorOutlineRounded style={{ fontSize: 18 }} />
            )}
            <div>
              <strong>
                {isAllCorrect
                  ? "Pipeline verified. "
                  : "Sequence mismatch. "}
              </strong>
              {isAllCorrect
                ? round.note
                : "Select a highlighted block to pull it out and try a different order."}
            </div>
          </FeedbackBox>
        )}

        <Actions>
          <Btn
            type="button"
            onClick={() => {
              setPlaced(makeEmptySlots(round.steps.length));
              setChecked(false);
              setAnnouncement("Cleared all pipeline slots.");
            }}
          >
            <RestartAltRounded style={{ fontSize: 16 }} /> Reset
          </Btn>

          <ActionGroup>
            {!isAllCorrect && (
              <Btn
                type="button"
                $primary
                disabled={!allPlaced}
                onClick={handleVerify}
              >
                Verify pipeline
              </Btn>
            )}
            {isAllCorrect && roundIdx < ROUNDS.length - 1 && (
              <Btn
                type="button"
                $primary
                onClick={() => switchRound(roundIdx + 1)}
              >
                Next plate <ArrowForwardRounded style={{ fontSize: 16 }} />
              </Btn>
            )}
            {isAllCorrect && roundIdx === ROUNDS.length - 1 && (
              <Btn type="button" $primary onClick={() => switchRound(0)}>
                <RefreshRounded style={{ fontSize: 16 }} /> Replay
              </Btn>
            )}
          </ActionGroup>
        </Actions>
      </Board>
    </Wrap>
  );
};

export default StackCircuit;
