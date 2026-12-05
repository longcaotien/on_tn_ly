import { useEffect, useMemo, useRef, useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import {
  allQuestions,
  multipleQuestions,
  trueFalseQuestions,
} from "./data/questions";
import type {
  MultipleQuestion,
  StudyQuestion,
  TrueFalseQuestion,
  VisualKind,
} from "./data/questions";
import { makeToken, startVersionWatch } from "./reload";
import type { VersionWatcher } from "./reload";
import {
  getStoredGitHubToken,
  notifyLocalTabs,
  publishReloadToken,
} from "./publishReload";
import { APP_VERSION } from "./version";

type Mode = "multiple" | "truefalse" | "review";
type QuestionStatus = "idle" | "partial" | "correct" | "wrong";
type UserResponse = {
  selected?: string;
  revealed?: boolean;
  statementAnswers?: Record<string, boolean>;
};

const WRONG_STORAGE_KEY = "song-va-anh-sang:wrong-v1";
const AUTO_STORAGE_KEY = "song-va-anh-sang:auto-advance";
const questionIds = new Set(allQuestions.map((question) => question.id));

function shuffleList<T>(items: T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
  }
  return result;
}

function readWrongQuestions(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = JSON.parse(window.localStorage.getItem(WRONG_STORAGE_KEY) ?? "[]");
    return Array.isArray(stored)
      ? stored.filter((id): id is string => typeof id === "string" && questionIds.has(id))
      : [];
  } catch {
    return [];
  }
}

function MathText({ text }: { text: string }) {
  const parts = text.split(/(\$[^$]+\$)/g);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("$") && part.endsWith("$")) {
          const math = part.slice(1, -1);
          return (
            <span
              className="math-fragment"
              key={index}
              dangerouslySetInnerHTML={{
                __html: katex.renderToString(math, {
                  throwOnError: false,
                  strict: "ignore",
                }),
              }}
            />
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

function Icon({ name }: { name: "arrow" | "shuffle" | "wave" | "check" | "close" }) {
  const shared = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (name === "arrow") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" {...shared}>
        <path d="M4 12h15M13 5l7 7-7 7" />
      </svg>
    );
  }
  if (name === "shuffle") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" {...shared}>
        <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
      </svg>
    );
  }
  if (name === "check") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" {...shared}>
        <path d="m5 12 4 4L19 6" />
      </svg>
    );
  }
  if (name === "close") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" {...shared}>
        <path d="m6 6 12 12M18 6 6 18" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" {...shared}>
      <path d="M2 12c2.3 0 2.3-6 4.7-6s2.3 12 4.6 12 2.4-12 4.7-12 2.3 6 4.7 6H22" />
    </svg>
  );
}

function HeroWave() {
  return (
    <svg className="hero-wave" viewBox="0 0 900 430" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Đồ thị sóng hình sin lan truyền">
      <defs>
        <linearGradient id="heroLine" x1="0" x2="1">
          <stop offset="0" stopColor="#b9ef6a" stopOpacity="0.12" />
          <stop offset="0.48" stopColor="#c9fb7e" />
          <stop offset="1" stopColor="#75d9dc" />
        </linearGradient>
        <linearGradient id="heroFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#c6f879" stopOpacity="0.14" />
          <stop offset="1" stopColor="#c6f879" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="hero-grid">
        {[70, 140, 210, 280, 350].map((y) => <line key={`y-${y}`} x1="0" y1={y} x2="900" y2={y} />)}
        {[80, 190, 300, 410, 520, 630, 740, 850].map((x) => <line key={`x-${x}`} x1={x} y1="0" x2={x} y2="430" />)}
      </g>
      <path className="hero-area" d="M0 215 C55 215 55 98 110 98 S165 332 220 332 275 98 330 98 385 332 440 332 495 98 550 98 605 332 660 332 715 98 770 98 825 332 880 332 L900 332 L900 215 Z" />
      <path className="hero-wave-line hero-wave-line--back" d="M-30 215 C25 215 25 120 80 120 S135 310 190 310 245 120 300 120 355 310 410 310 465 120 520 120 575 310 630 310 685 120 740 120 795 310 850 310 905 120 960 120" />
      <path className="hero-wave-line" d="M-30 215 C25 215 25 98 80 98 S135 332 190 332 245 98 300 98 355 332 410 332 465 98 520 98 575 332 630 332 685 98 740 98 795 332 850 332 905 98 960 98" />
      <line className="hero-axis" x1="0" y1="215" x2="900" y2="215" />
    </svg>
  );
}

function makeWavePath(
  start: number,
  end: number,
  center: number,
  amplitude: number,
  period: number,
  shape: "cos" | "sin",
) {
  const points: string[] = [];
  const step = 3;
  for (let x = start; x <= end; x += step) {
    const phase = ((x - start) / period) * Math.PI * 2;
    const offset = shape === "cos" ? Math.cos(phase) : Math.sin(phase);
    const y = center - amplitude * offset;
    points.push(`${x === start ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return points.join(" ");
}

function WaveDistanceVisual() {
  const left = 88;
  const right = 710;
  const axisY = 148;
  const path = makeWavePath(left, right, axisY, 55, (right - left) / 3, "cos");
  const xTicks = [0, 25, 50, 75, 100, 125, 150];
  const yTicks = [6, 4, 2, 0, -2, -4, -6];

  return (
    <figure className="question-visual graph-visual">
      <div className="visual-heading">
        <span>HÌNH 8.1</span>
        <span>Li độ theo quãng đường</span>
      </div>
      <svg viewBox="0 0 760 290" role="img" aria-label="Đồ thị li độ theo quãng đường, biên độ 5 xentimét và bước sóng 50 xentimét">
        <defs>
          <marker id="distance-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0 0 8 4 0 8" fill="none" stroke="#607089" strokeWidth="1.5" />
          </marker>
        </defs>
        {yTicks.map((value) => {
          const y = axisY - value * 11;
          return <g key={`yt-${value}`}><line className="graph-grid-line" x1={left} y1={y} x2={right} y2={y} /><text className="graph-label graph-label--y" x={left - 18} y={y + 4}>{value}</text></g>;
        })}
        {xTicks.map((value) => {
          const x = left + (value / 150) * (right - left);
          return <g key={`xt-${value}`}><line className="graph-grid-line graph-grid-line--vertical" x1={x} y1="82" x2={x} y2="223" /><line className="graph-tick" x1={x} y1={axisY - 4} x2={x} y2={axisY + 4} /><text className="graph-label" x={x} y={axisY + 24} textAnchor="middle">{value}</text></g>;
        })}
        <line className="graph-axis" x1={left} y1={axisY} x2={right + 20} y2={axisY} markerEnd="url(#distance-arrow)" />
        <line className="graph-axis" x1={left} y1="226" x2={left} y2="42" markerEnd="url(#distance-arrow)" />
        <path className="graph-wave" d={path} />
        <text className="graph-axis-title" x="24" y="36">Li độ (cm)</text>
        <text className="graph-axis-title" x="592" y="250">Quãng đường (cm)</text>
        <line className="direction-arrow" x1="340" y1="41" x2="620" y2="41" markerEnd="url(#distance-arrow)" />
        <text className="graph-direction" x="480" y="28" textAnchor="middle">Hướng truyền sóng</text>
      </svg>
      <figcaption>Hai đỉnh liên tiếp cách nhau một bước sóng.</figcaption>
    </figure>
  );
}

function WaveTimeVisual() {
  const left = 86;
  const right = 708;
  const axisY = 143;
  const path = makeWavePath(left, right, axisY, 55, right - left, "sin");
  const timeTicks = ["0", "0,25", "0,5", "0,75", "1,0"];

  return (
    <figure className="question-visual graph-visual">
      <div className="visual-heading">
        <span>HÌNH 8.2</span>
        <span>Li độ theo thời gian</span>
      </div>
      <svg viewBox="0 0 760 280" role="img" aria-label="Đồ thị li độ theo thời gian, biên độ 5 xentimét và chu kì 1 giây">
        <defs>
          <marker id="time-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0 0 8 4 0 8" fill="none" stroke="#607089" strokeWidth="1.5" />
          </marker>
        </defs>
        {[5, 0, -5].map((value) => {
          const y = axisY - value * 11;
          return <g key={`yt-${value}`}><line className="graph-grid-line" x1={left} y1={y} x2={right} y2={y} /><text className="graph-label graph-label--y" x={left - 18} y={y + 4}>{value}</text></g>;
        })}
        {timeTicks.map((value, index) => {
          const x = left + (index / 4) * (right - left);
          return <g key={`tt-${value}`}><line className="graph-grid-line graph-grid-line--vertical" x1={x} y1="70" x2={x} y2="220" /><line className="graph-tick" x1={x} y1={axisY - 4} x2={x} y2={axisY + 4} /><text className="graph-label" x={x} y={axisY + 24} textAnchor="middle">{value}</text></g>;
        })}
        <line className="graph-axis" x1={left} y1={axisY} x2={right + 20} y2={axisY} markerEnd="url(#time-arrow)" />
        <line className="graph-axis" x1={left} y1="224" x2={left} y2="38" markerEnd="url(#time-arrow)" />
        <path className="graph-wave" d={path} />
        <text className="graph-axis-title" x="26" y="34">Li độ (cm)</text>
        <text className="graph-axis-title" x="610" y="239">Thời gian (s)</text>
      </svg>
      <figcaption>Một chu kì hoàn chỉnh ứng với khoảng thời gian từ 0 đến 1 giây.</figcaption>
    </figure>
  );
}

function SpectrumVisual() {
  const regions = ["Tia gamma", "Tia X", "A", "Ánh sáng nhìn thấy", "B", "Sóng vô tuyến"];
  return (
    <figure className="question-visual spectrum-visual">
      <div className="visual-heading">
        <span>THANG SÓNG ĐIỆN TỪ</span>
        <span>theo bước sóng tăng dần</span>
      </div>
      <div className="spectrum-row" role="img" aria-label="Theo bước sóng tăng dần: tia gamma, tia X, A, ánh sáng nhìn thấy, B, sóng vô tuyến">
        {regions.map((region, index) => (
          <div className={`spectrum-cell ${index === 2 || index === 4 ? "spectrum-cell--unknown" : ""}`} key={region}>
            <span>{region}</span>
            {index === 3 && <i className="visible-spectrum" aria-hidden="true" />}
          </div>
        ))}
      </div>
      <div className="spectrum-scale"><span>Bước sóng ngắn</span><span className="scale-line" aria-hidden="true" /><span>Bước sóng dài</span></div>
      <figcaption>A và B là hai vùng bức xạ cần nhận diện trong phổ điện từ.</figcaption>
    </figure>
  );
}

function RoverVisual() {
  return (
    <figure className="question-visual rover-visual">
      <div className="visual-heading"><span>LIÊN LẠC KHÔNG GIAN</span><span>Sóng vô tuyến</span></div>
      <svg viewBox="0 0 720 300" role="img" aria-label="Minh họa xe tự hành khám phá bề mặt Sao Hỏa">
        <defs>
          <linearGradient id="mars-sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d6aa82" /><stop offset="1" stopColor="#f0c28d" /></linearGradient>
          <linearGradient id="mars-ground" x1="0" x2="1"><stop offset="0" stopColor="#9c573e" /><stop offset="1" stopColor="#c77c4f" /></linearGradient>
        </defs>
        <rect width="720" height="300" rx="14" fill="url(#mars-sky)" />
        <circle cx="590" cy="62" r="28" fill="#f4d5a4" opacity=".75" />
        <path d="M0 202 84 151l74 42 97-77 99 84 104-92 107 82 91-50 64 31v129H0Z" fill="#b4765a" opacity=".72" />
        <path d="M0 230 130 194l92 31 115-51 119 53 109-42 155 39v76H0Z" fill="url(#mars-ground)" />
        <path d="M0 268c144-26 216 6 341-4s243-31 379 2v34H0Z" fill="#7a493b" opacity=".55" />
        <g className="rover-drawing" stroke="#364354" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M284 202h193l27 43H263Z" fill="#d6d7cc" />
          <path d="M314 202v-47h128v47" fill="#f0eee1" />
          <path d="M328 155v-31h82l32 31" fill="#c9d0cf" />
          <path d="M371 124V83l35-19" fill="none" />
          <circle cx="407" cy="62" r="8" fill="#f0eee1" />
          <path d="M316 164h-69v32h68M442 166h71v28h-71" fill="#6b90a5" />
          <path d="M251 174h-29v14h29M513 176h27v13h-27" fill="none" />
          <path d="M291 204 270 239M469 204l29 35" fill="none" />
          <circle cx="290" cy="248" r="24" fill="#27313c" />
          <circle cx="374" cy="251" r="24" fill="#27313c" />
          <circle cx="484" cy="249" r="24" fill="#27313c" />
          <circle cx="290" cy="248" r="8" fill="#a9a99b" stroke="none" />
          <circle cx="374" cy="251" r="8" fill="#a9a99b" stroke="none" />
          <circle cx="484" cy="249" r="8" fill="#a9a99b" stroke="none" />
        </g>
        <path d="M414 67c48-44 115-46 174-20" fill="none" stroke="#fff2d2" strokeWidth="2" strokeDasharray="5 8" opacity=".8" />
      </svg>
      <figcaption>Tín hiệu điều khiển được gửi qua khoảng không gian giữa Trái Đất và Sao Hỏa.</figcaption>
    </figure>
  );
}

function QuestionVisual({ visual }: { visual: VisualKind }) {
  if (visual === "wave-distance") return <WaveDistanceVisual />;
  if (visual === "wave-time") return <WaveTimeVisual />;
  if (visual === "spectrum") return <SpectrumVisual />;
  return <RoverVisual />;
}

function getQuestionStatus(
  question: StudyQuestion,
  response: UserResponse | undefined,
  wrongIds: string[],
): QuestionStatus {
  if (wrongIds.includes(question.id)) return "wrong";
  if (question.kind === "multiple") {
    if (!response?.selected) return "idle";
    return response.selected === question.answer ? "correct" : "wrong";
  }
  const answers = response?.statementAnswers ?? {};
  const answered = Object.keys(answers).length;
  if (answered === 0) return "idle";
  const hasIncorrect = question.statements.some(
    (statement) => answers[statement.id] !== undefined && answers[statement.id] !== statement.answer,
  );
  if (hasIncorrect) return "wrong";
  return answered === question.statements.length ? "correct" : "partial";
}

function questionIsComplete(question: StudyQuestion, response: UserResponse | undefined) {
  if (question.kind === "multiple") return Boolean(response?.selected);
  return Object.keys(response?.statementAnswers ?? {}).length === question.statements.length;
}

function questionIsCorrect(question: StudyQuestion, response: UserResponse | undefined) {
  if (question.kind === "multiple") return response?.selected === question.answer;
  const answers = response?.statementAnswers ?? {};
  return question.statements.every((statement) => answers[statement.id] === statement.answer);
}

function questionDisplayNumber(question: StudyQuestion) {
  const number = String(question.number).padStart(2, "0");
  return question.kind === "multiple" ? number : `Đ${question.number}`;
}

function QuestionNavigator({
  questions,
  activeIndex,
  responses,
  wrongIds,
  onSelect,
  mobile = false,
}: {
  questions: StudyQuestion[];
  activeIndex: number;
  responses: Record<string, UserResponse>;
  wrongIds: string[];
  onSelect: (index: number) => void;
  mobile?: boolean;
}) {
  const groups = useMemo(() => {
    const result = new Map<string, Array<{ question: StudyQuestion; index: number }>>();
    questions.forEach((question, index) => {
      const group = result.get(question.chapter) ?? [];
      group.push({ question, index });
      result.set(question.chapter, group);
    });
    return Array.from(result.entries());
  }, [questions]);

  const content = (
    <div className="navigator-groups">
      {groups.map(([chapter, items]) => (
        <div className="navigator-group" key={chapter}>
          <p className="navigator-group-title">{chapter}</p>
          <div className="navigator-items">
            {items.map(({ question, index }) => {
              const status = getQuestionStatus(question, responses[question.id], wrongIds);
              const active = index === activeIndex;
              const label = question.kind === "multiple" ? `Trắc nghiệm câu ${question.number}` : `Đúng sai câu ${question.number}`;
              return (
                <button
                  aria-current={active ? "step" : undefined}
                  aria-label={`${label}${status === "wrong" ? ", cần ôn lại" : status === "correct" ? ", đã đúng" : ""}`}
                  className={`navigator-item navigator-item--${status}${active ? " is-active" : ""}`}
                  key={question.id}
                  onClick={() => {
                    onSelect(index);
                    if (mobile) document.activeElement instanceof HTMLElement && document.activeElement.closest("details")?.removeAttribute("open");
                  }}
                  type="button"
                >
                  {questionDisplayNumber(question)}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  if (mobile) {
    return (
      <details className="mobile-question-nav">
        <summary>
          <span>Danh sách câu hỏi</span>
          <span className="mobile-nav-current">{questions[activeIndex] ? questionDisplayNumber(questions[activeIndex]) : "--"} / {questions.length}</span>
        </summary>
        {content}
      </details>
    );
  }

  return (
    <aside className="question-navigator" aria-label="Danh sách câu hỏi">
      <div className="navigator-heading">
        <div>
          <span className="micro-label">MỤC LỤC</span>
          <h3>Câu hỏi</h3>
        </div>
        <span className="navigator-total">{questions.length}</span>
      </div>
      {content}
      <div className="navigator-legend">
        <span><i className="legend-dot legend-dot--done" /> Đã đúng</span>
        <span><i className="legend-dot legend-dot--wrong" /> Cần ôn</span>
      </div>
    </aside>
  );
}

function MultipleChoiceQuestion({
  question,
  response,
  options,
  onChoose,
  onReveal,
  onReset,
}: {
  question: MultipleQuestion;
  response: UserResponse | undefined;
  options: MultipleQuestion["choices"];
  onChoose: (choiceId: string) => void;
  onReveal: () => void;
  onReset: () => void;
}) {
  const hasAnswer = Boolean(response?.selected || response?.revealed);
  const isCorrect = response?.selected === question.answer;
  const correctChoice = question.choices.find((choice) => choice.id === question.answer);
  const answerPosition = options.findIndex((choice) => choice.id === question.answer);
  const correctLabel = String.fromCharCode(65 + Math.max(answerPosition, 0));

  return (
    <>
      <div className="choice-grid" role="group" aria-label="Các phương án trả lời">
        {options.map((choice, index) => {
          const label = String.fromCharCode(65 + index);
          const selected = response?.selected === choice.id;
          const isAnswer = choice.id === question.answer;
          let className = "answer-choice";
          if (hasAnswer && isAnswer) className += " is-correct";
          if (selected && !isAnswer) className += " is-wrong";
          if (hasAnswer && !selected && !isAnswer) className += " is-muted";

          return (
            <button
              aria-pressed={selected}
              className={className}
              disabled={hasAnswer}
              key={choice.id}
              onClick={() => onChoose(choice.id)}
              type="button"
            >
              <span className="choice-label">{label}</span>
              <span className="choice-copy"><MathText text={choice.text} /></span>
              {hasAnswer && isAnswer && <span className="choice-state"><Icon name="check" /></span>}
              {selected && !isAnswer && <span className="choice-state"><Icon name="close" /></span>}
            </button>
          );
        })}
      </div>

      {!hasAnswer ? (
        <button className="reveal-answer" onClick={onReveal} type="button">
          Chưa muốn chọn? <span>Hiện đáp án ngay</span>
        </button>
      ) : (
        <div className={`answer-feedback ${response?.revealed ? "answer-feedback--revealed" : isCorrect ? "answer-feedback--correct" : "answer-feedback--wrong"}`} aria-live="polite">
          <div className="feedback-mark"><Icon name={response?.revealed || isCorrect ? "check" : "close"} /></div>
          <div className="feedback-body">
            <div className="feedback-title-row">
              <h3>{response?.revealed ? "Đáp án đã mở" : isCorrect ? "Chính xác" : "Chưa chính xác"}</h3>
              <span className="feedback-answer-label">Đáp án {correctLabel}</span>
            </div>
            <p className="feedback-answer-copy"><MathText text={correctChoice?.text ?? ""} /></p>
            <p className="feedback-explanation"><MathText text={question.explanation} /></p>
            <button className="try-again" onClick={onReset} type="button">Làm lại câu này</button>
          </div>
        </div>
      )}
    </>
  );
}

function TrueFalseQuestionView({
  question,
  response,
  onChoose,
  onReveal,
  onReset,
}: {
  question: TrueFalseQuestion;
  response: UserResponse | undefined;
  onChoose: (statementId: string, value: boolean) => void;
  onReveal: () => void;
  onReset: () => void;
}) {
  const answers = response?.statementAnswers ?? {};
  const answeredCount = Object.keys(answers).length;
  const rightCount = question.statements.filter((statement) => answers[statement.id] === statement.answer).length;
  const allAnswered = answeredCount === question.statements.length;

  return (
    <>
      <div className="statement-list">
        {question.statements.map((statement) => {
          const hasPick = answers[statement.id] !== undefined;
          const picked = answers[statement.id];
          const feedbackVisible = hasPick || response?.revealed;
          const isRight = hasPick && picked === statement.answer;
          const rowClass = `statement-row${feedbackVisible ? isRight || response?.revealed ? " is-correct" : " is-wrong" : ""}`;

          return (
            <div className={rowClass} key={statement.id}>
              <div className="statement-main">
                <span className="statement-label">{statement.label}</span>
                <p><MathText text={statement.text} /></p>
              </div>
              <div className="truth-controls" role="group" aria-label={`Chọn đúng hoặc sai cho ý ${statement.label}`}>
                {[true, false].map((value) => {
                  const selected = hasPick && picked === value;
                  const correctOption = statement.answer === value;
                  let buttonClass = "truth-button";
                  if (response?.revealed && correctOption) buttonClass += " is-correct";
                  else if (selected) buttonClass += correctOption ? " is-correct" : " is-wrong";
                  else if (hasPick && correctOption) buttonClass += " is-correct";
                  return (
                    <button
                      aria-pressed={selected}
                      className={buttonClass}
                      disabled={Boolean(response?.revealed)}
                      key={String(value)}
                      onClick={() => onChoose(statement.id, value)}
                      type="button"
                    >
                      {value ? "Đúng" : "Sai"}
                    </button>
                  );
                })}
              </div>
              {feedbackVisible && (
                <p className="statement-explanation">
                  <strong>{statement.answer ? "Kết luận: Đúng." : "Kết luận: Sai."}</strong>{" "}
                  <MathText text={statement.explanation} />
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="truefalse-actions">
        {answeredCount < question.statements.length && !response?.revealed && (
          <button className="reveal-answer" onClick={onReveal} type="button">
            {answeredCount === 0 ? "Chưa muốn chọn? " : "Còn lại chưa làm? "}<span>Hiện toàn bộ đáp án</span>
          </button>
        )}
        {allAnswered && !response?.revealed && (
          <p className="group-score" aria-live="polite">
            Bạn đúng <strong>{rightCount}/{question.statements.length}</strong> nhận định.
          </p>
        )}
        {response?.revealed && <p className="group-score">Đã xem đáp án và giải thích của cả 4 nhận định.</p>}
        {answeredCount > 0 || response?.revealed ? <button className="try-again" onClick={onReset} type="button">Làm lại nhóm này</button> : null}
      </div>
    </>
  );
}

function EmptyReview({ onChangeMode }: { onChangeMode: (mode: Mode) => void }) {
  return (
    <div className="empty-review">
      <div className="empty-symbol"><Icon name="check" /></div>
      <p className="micro-label">BỘ NHỚ ĐÃ SẠCH</p>
      <h3>Không còn câu sai cần ôn.</h3>
      <p>Những câu trả lời chưa đúng sẽ tự xuất hiện ở đây. Thử chuyển sang phần đúng / sai để luyện tiếp.</p>
      <button className="button button--dark" onClick={() => onChangeMode("truefalse")} type="button">Luyện đúng / sai <Icon name="arrow" /></button>
    </div>
  );
}

export default function App() {
  const [mode, setMode] = useState<Mode>("multiple");
  const [activeIndex, setActiveIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, UserResponse>>({});
  const [wrongIds, setWrongIds] = useState<string[]>(readWrongQuestions);
  const [shuffleAnswers, setShuffleAnswers] = useState(true);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(AUTO_STORAGE_KEY) !== "off";
    } catch {
      return true;
    }
  });
  const [optionOrders, setOptionOrders] = useState<Record<string, string[]>>(() =>
    Object.fromEntries(
      multipleQuestions.map((question) => [question.id, shuffleList(question.choices.map((choice) => choice.id))]),
    ),
  );
  const [reloadNotice, setReloadNotice] = useState<string | null>(null);
  const versionWatcher = useRef<VersionWatcher | null>(null);

  // Theo dõi bản mới: máy nào đang mở app sẽ tự tải lại khi thấy mốc version mới.
  useEffect(() => {
    const watcher = startVersionWatch();
    versionWatcher.current = watcher;
    return () => {
      watcher.stop();
      versionWatcher.current = null;
    };
  }, []);

  const [reloadBusy, setReloadBusy] = useState(false);

  // Phát lệnh thật (ghi reload.json lên GitHub) để cả thiết bị đã cache cũng cập nhật.
  const broadcastReloadAll = async () => {
    const token = makeToken();
    versionWatcher.current?.broadcast(token);
    setReloadNotice(token);

    const ghToken = getStoredGitHubToken();
    if (!ghToken) return; // chưa có token: chỉ đồng bộ các tab cùng máy
    setReloadBusy(true);
    try {
      const written = await publishReloadToken(ghToken, token);
      notifyLocalTabs(written);
      setReloadNotice(written);
    } catch (error) {
      setReloadNotice(`${token} — lỗi khi ghi lên GitHub: ${error instanceof Error ? error.message : "không rõ"}`);
    } finally {
      setReloadBusy(false);
    }
  };

  const updateNow = () => {
    void versionWatcher.current?.updateNow();
  };

  const activeQuestions = useMemo(() => {
    if (mode === "multiple") return multipleQuestions;
    if (mode === "truefalse") return trueFalseQuestions;
    return allQuestions.filter((question) => wrongIds.includes(question.id));
  }, [mode, wrongIds]);

  const currentQuestion = activeQuestions[activeIndex];
  const completedCount = activeQuestions.filter((question) => questionIsComplete(question, responses[question.id])).length;
  const correctCount = activeQuestions.filter((question) => questionIsCorrect(question, responses[question.id])).length;
  const progress = activeQuestions.length === 0 ? 0 : (completedCount / activeQuestions.length) * 100;
  const modeTitle = mode === "multiple" ? "Trắc nghiệm" : mode === "truefalse" ? "Đúng / sai" : "Ôn câu sai";

  useEffect(() => {
    window.localStorage.setItem(WRONG_STORAGE_KEY, JSON.stringify(wrongIds));
  }, [wrongIds]);

  useEffect(() => {
    setActiveIndex((index) => Math.min(index, Math.max(activeQuestions.length - 1, 0)));
  }, [activeQuestions.length]);

  useEffect(() => {
    try {
      window.localStorage.setItem(AUTO_STORAGE_KEY, autoAdvance ? "on" : "off");
    } catch {
      /* bỏ qua nếu trình duyệt chặn lưu trữ */
    }
  }, [autoAdvance]);

  const currentResponse = currentQuestion ? responses[currentQuestion.id] : undefined;
  const currentComplete = currentQuestion ? questionIsComplete(currentQuestion, currentResponse) : false;
  const currentCorrect = currentQuestion ? questionIsCorrect(currentQuestion, currentResponse) : false;
  const currentRevealed = Boolean(currentResponse?.revealed);
  const isLastQuestion = activeIndex >= activeQuestions.length - 1;

  // Tự chuyển câu: đúng thì chuyển nhanh, sai thì chờ lâu hơn để kịp đọc giải thích.
  useEffect(() => {
    if (!autoAdvance || mode === "review" || !currentQuestion || isLastQuestion) return;
    if (!currentComplete || currentRevealed) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((index) => Math.min(index + 1, activeQuestions.length - 1));
    }, currentCorrect ? 700 : 2200);
    return () => window.clearTimeout(timer);
  }, [autoAdvance, mode, currentQuestion, currentComplete, currentCorrect, currentRevealed, isLastQuestion, activeQuestions.length]);

  // Đổi câu thì cuộn về đầu câu hỏi nếu đang ở xa (hữu ích trên điện thoại).
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const node = document.getElementById("active-question");
    if (node && node.getBoundingClientRect().top < 0) {
      node.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [activeIndex, mode]);

  const updateWrongStatus = (questionId: string, isWrong: boolean) => {
    setWrongIds((previous) => {
      if (isWrong) return previous.includes(questionId) ? previous : [...previous, questionId];
      return previous.filter((id) => id !== questionId);
    });
  };

  const changeMode = (nextMode: Mode) => {
    setMode(nextMode);
    setActiveIndex(0);
  };

  const chooseMultiple = (question: MultipleQuestion, choiceId: string) => {
    const current = responses[question.id];
    if (current?.selected || current?.revealed) return;
    setResponses((previous) => ({
      ...previous,
      [question.id]: { ...previous[question.id], selected: choiceId },
    }));
    updateWrongStatus(question.id, choiceId !== question.answer);
  };

  const chooseStatement = (question: TrueFalseQuestion, statementId: string, value: boolean) => {
    if (responses[question.id]?.revealed) return;
    const nextAnswers = { ...(responses[question.id]?.statementAnswers ?? {}), [statementId]: value };
    setResponses((previous) => ({
      ...previous,
      [question.id]: { ...previous[question.id], statementAnswers: nextAnswers },
    }));
    const hasIncorrect = question.statements.some(
      (statement) => nextAnswers[statement.id] !== undefined && nextAnswers[statement.id] !== statement.answer,
    );
    const allAnswered = question.statements.every((statement) => nextAnswers[statement.id] !== undefined);
    if (hasIncorrect) updateWrongStatus(question.id, true);
    else if (allAnswered) updateWrongStatus(question.id, false);
  };

  const revealQuestion = (question: StudyQuestion) => {
    setResponses((previous) => ({
      ...previous,
      [question.id]: { ...previous[question.id], revealed: true },
    }));
  };

  const resetQuestion = (question: StudyQuestion) => {
    setResponses((previous) => {
      const next = { ...previous };
      delete next[question.id];
      return next;
    });
  };

  const toggleShuffle = () => {
    const nextShuffle = !shuffleAnswers;
    setShuffleAnswers(nextShuffle);
    setOptionOrders(Object.fromEntries(
      multipleQuestions.map((question) => [
        question.id,
        nextShuffle
          ? shuffleList(question.choices.map((choice) => choice.id))
          : question.choices.map((choice) => choice.id),
      ]),
    ));
  };

  const optionsFor = (question: MultipleQuestion) => {
    const order = optionOrders[question.id] ?? question.choices.map((choice) => choice.id);
    return order.map((id) => question.choices.find((choice) => choice.id === id)).filter((choice) => choice !== undefined);
  };

  const beginPractice = () => {
    changeMode("multiple");
    document.getElementById("practice")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const reviewMistakes = () => {
    changeMode("review");
    document.getElementById("practice")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand-lockup" href="#top" aria-label="Sóng học, về đầu trang">
          <span className="brand-mark"><Icon name="wave" /></span>
          <span className="brand-name">SÓNG HỌC<span>VẬT LÝ 11</span></span>
        </a>
        <nav className="top-nav" aria-label="Điều hướng chính">
          <a href="#practice">Bộ câu hỏi</a>
          <button className="top-nav-review" onClick={reviewMistakes} type="button">Ôn câu sai <span>{wrongIds.length}</span></button>
        </nav>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="hero-eyebrow"><span className="eyebrow-line" /> VẬT LÝ 11 <span>/</span> CHƯƠNG SÓNG</p>
              <h1 id="hero-title">SÓNG <em>&amp; ÁNH SÁNG</em></h1>
              <p className="hero-description">40 câu hỏi, đáp án hiện ngay và tự lưu những câu cần luyện lại.</p>
              <div className="hero-actions">
                <button className="button button--lime" onClick={beginPractice} type="button">Bắt đầu ôn tập <Icon name="arrow" /></button>
                <button className="hero-text-link" onClick={reviewMistakes} type="button">Ôn câu sai <span>{wrongIds.length}</span></button>
              </div>
            </div>
            <div className="hero-art" aria-hidden="true"><HeroWave /></div>
          </div>
        </section>

        <section className="practice-section" id="practice" aria-labelledby="practice-title">
          <div className="practice-heading">
            <div className="practice-heading-copy">
              <p className="section-eyebrow">BÀN LUYỆN TẬP <span>01 — 40</span></p>
              <h2 id="practice-title">Ôn theo nhịp của bạn.</h2>
              <p>Chọn phương án để xem kết quả tức thì. Công thức được trình bày bằng LaTeX.</p>
            </div>
            <div className="mode-tabs" role="tablist" aria-label="Chọn dạng bài ôn tập">
              <button aria-selected={mode === "multiple"} className={mode === "multiple" ? "is-active" : ""} onClick={() => changeMode("multiple")} role="tab" type="button">
                <span>01</span> Trắc nghiệm <small>32</small>
              </button>
              <button aria-selected={mode === "truefalse"} className={mode === "truefalse" ? "is-active" : ""} onClick={() => changeMode("truefalse")} role="tab" type="button">
                <span>02</span> Đúng / sai <small>08</small>
              </button>
              <button aria-selected={mode === "review"} className={mode === "review" ? "is-active" : ""} onClick={() => changeMode("review")} role="tab" type="button">
                <span>03</span> Câu sai <small>{wrongIds.length}</small>
              </button>
            </div>
          </div>

          {reloadNotice ? (
            <div className="reload-banner" role="status">
              <p>
                <strong>Đã phát lệnh tải lại</strong> lúc {reloadNotice}. Các máy khác tự tải lại trong
                khoảng 60 giây; nếu trình duyệt còn giữ bản cũ, bấm “Cập nhật ngay” để lấy bản mới.
              </p>
              <div className="reload-banner-actions">
                <button className="button button--dark" onClick={updateNow} type="button">Cập nhật ngay</button>
                <button className="reload-banner-close" onClick={() => setReloadNotice(null)} type="button">Đóng</button>
              </div>
            </div>
          ) : null}

          <div className="study-toolbar">
            <div className="study-progress-copy" aria-live="polite">
              <span className="active-mode-label">{modeTitle}</span>
              {activeQuestions.length > 0 ? (
                <span>{String(activeIndex + 1).padStart(2, "0")} <i>/</i> {String(activeQuestions.length).padStart(2, "0")} <b className="progress-divider">·</b> Đúng {correctCount}</span>
              ) : <span>Chưa có câu cần ôn lại</span>}
            </div>
<div className="toolbar-toggles">
                        <button aria-pressed={shuffleAnswers} className={`shuffle-toggle${shuffleAnswers ? " is-on" : ""}`} onClick={toggleShuffle} type="button">
              <Icon name="shuffle" />
              <span>Xáo trộn đáp án</span>
              <i className="switch-track"><b /></i>
            </button>
            <button aria-pressed={autoAdvance} className={`shuffle-toggle${autoAdvance ? " is-on" : ""}`} onClick={() => setAutoAdvance((value) => !value)} type="button">
              <Icon name="arrow" />
              <span>Tự chuyển câu</span>
              <i className="switch-track"><b /></i>
            </button>
            <button className="update-now" onClick={updateNow} title="Tải lại trang ngay để lấy bản mới nhất" type="button">
              <Icon name="shuffle" />
              <span>Cập nhật</span>
            </button>
            <button className="update-now" disabled={reloadBusy} onClick={() => void broadcastReloadAll()} title="Báo mọi thiết bị đang mở tự tải lại trang (cần GitHub token ở trang quản trị)" type="button">
              <Icon name="wave" />
              <span>{reloadBusy ? "Đang phát…" : "Tải lại tất cả"}</span>
            </button>
          </div>
            <div className="progress-track" aria-label={`Hoàn thành ${completedCount} trên ${activeQuestions.length} câu`}>
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>

          {activeQuestions.length === 0 ? (
            <EmptyReview onChangeMode={changeMode} />
          ) : currentQuestion ? (
            <div className="practice-layout">
              <QuestionNavigator
                activeIndex={activeIndex}
                onSelect={setActiveIndex}
                questions={activeQuestions}
                responses={responses}
                wrongIds={wrongIds}
              />
              <div className="study-content">
                <QuestionNavigator
                  activeIndex={activeIndex}
                  mobile
                  onSelect={setActiveIndex}
                  questions={activeQuestions}
                  responses={responses}
                  wrongIds={wrongIds}
                />
                <article className="question-sheet" id="active-question" key={`${mode}-${currentQuestion.id}`}>
                  <div className="question-sheet-top">
                    <div className="question-classification">
                      <span className="question-kind-label">{currentQuestion.kind === "multiple" ? "TRẮC NGHIỆM" : "ĐÚNG / SAI"}</span>
                      <span className="classification-dot" />
                      <span>{currentQuestion.chapter}</span>
                    </div>
                    <span className="question-big-number">{String(currentQuestion.number).padStart(2, "0")}</span>
                  </div>

                  <h3 className="question-stem"><span className="stem-number">Câu {currentQuestion.number}.</span> <MathText text={currentQuestion.stem} /></h3>
                  {currentQuestion.visual && <QuestionVisual visual={currentQuestion.visual} />}

                  {currentQuestion.kind === "multiple" ? (
                    <MultipleChoiceQuestion
                      key={currentQuestion.id}
                      onChoose={(choiceId) => chooseMultiple(currentQuestion, choiceId)}
                      onReset={() => resetQuestion(currentQuestion)}
                      onReveal={() => revealQuestion(currentQuestion)}
                      options={optionsFor(currentQuestion)}
                      question={currentQuestion}
                      response={responses[currentQuestion.id]}
                    />
                  ) : (
                    <TrueFalseQuestionView
                      key={currentQuestion.id}
                      onChoose={(statementId, value) => chooseStatement(currentQuestion, statementId, value)}
                      onReset={() => resetQuestion(currentQuestion)}
                      onReveal={() => revealQuestion(currentQuestion)}
                      question={currentQuestion}
                      response={responses[currentQuestion.id]}
                    />
                  )}

                  <div className="question-navigation-controls">
                    <button className="nav-control nav-control--previous" disabled={activeIndex === 0} onClick={() => setActiveIndex((index) => Math.max(index - 1, 0))} type="button">
                      <span aria-hidden="true">←</span> Câu trước
                    </button>
                    <span className="question-position">{String(activeIndex + 1).padStart(2, "0")} <i>/</i> {String(activeQuestions.length).padStart(2, "0")}</span>
                    <button className="nav-control nav-control--next" disabled={activeIndex >= activeQuestions.length - 1} onClick={() => setActiveIndex((index) => Math.min(index + 1, activeQuestions.length - 1))} type="button">
                      Câu tiếp theo <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </article>
              </div>
            </div>
          ) : null}

          {activeQuestions.length > 0 && completedCount === activeQuestions.length && mode !== "review" && (
            <p className="completion-note" aria-live="polite">Đã hoàn thành phần này: đúng {correctCount}/{activeQuestions.length}. Câu sai đã được lưu vào mục ôn tập.</p>
          )}
        </section>

        <section className="formula-ribbon" aria-label="Công thức sóng cơ bản">
          <p className="micro-label">NHỚ NHANH</p>
          <div className="formula-ribbon-main"><MathText text={"$v = \\lambda f = \\dfrac{\\lambda}{T}$"} /><span className="formula-ribbon-caption">tốc độ truyền sóng</span></div>
          <p className="formula-ribbon-note">Mỗi chu kì, sóng truyền đi đúng một bước sóng.</p>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand-lockup brand-lockup--footer" href="#top">
          <span className="brand-mark"><Icon name="wave" /></span>
          <span className="brand-name">SÓNG HỌC<span>VẬT LÝ 11</span></span>
        </a>
        <span className="footer-note">
          Học chắc từng nhịp. <b>·</b> Bản {APP_VERSION}{" "}
          <a href="?reload=all" title="Trang quản trị: phát lệnh tải lại cho mọi thiết bị">quản trị</a>
        </span>
        <a href="#practice">Quay lại luyện tập ↑</a>
      </footer>
    </div>
  );
}