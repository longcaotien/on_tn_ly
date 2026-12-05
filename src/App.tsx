import { useEffect, useMemo, useRef, useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import {
  questions,
  topics,
  type MultipleChoiceQuestion,
  type Question,
  type Topic,
  type TrueFalseQuestion,
} from "./questions";

type FilterKey = "all" | "choice" | "truefalse" | "wrong" | `topic:${Topic}`;
type ChoiceResponse = { kind: "choice"; selected: string };
type TrueFalseResponse = { kind: "truefalse"; values: Record<string, boolean> };
type Response = ChoiceResponse | TrueFalseResponse;
type ResponseMap = Record<string, Response>;

const STORAGE_KEY = "song-vat-ly-11-wrong-questions";
const AUTO_ADVANCE_KEY = "song-vat-ly-11:auto-advance";
// Trả lời đúng thì chuyển nhanh; trả lời sai thì giữ lại lâu hơn để kịp đọc giải thích.
const AUTO_ADVANCE_DELAY_CORRECT = 700;
const AUTO_ADVANCE_DELAY_WRONG = 2200;

function shuffle<T,>(items: T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function makeOptionOrders(): Record<string, string[]> {
  return Object.fromEntries(
    questions
      .filter((question): question is MultipleChoiceQuestion => question.kind === "choice")
      .map((question) => [question.id, shuffle(question.options.map((option) => option.id))]),
  );
}

function readWrongIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(saved)) return [];
    const questionIds = new Set(questions.map((question) => question.id));
    return saved.filter((id): id is string => typeof id === "string" && questionIds.has(id));
  } catch {
    return [];
  }
}

function filterQuestions(filter: FilterKey, wrongIds: string[]): Question[] {
  if (filter === "choice") return questions.filter((question) => question.kind === "choice");
  if (filter === "truefalse") return questions.filter((question) => question.kind === "truefalse");
  if (filter === "wrong") return questions.filter((question) => wrongIds.includes(question.id));
  if (filter.startsWith("topic:")) {
    const topic = filter.slice("topic:".length);
    return questions.filter((question) => question.topic === topic);
  }
  return questions;
}

export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\))/g);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("\\(") || part.startsWith("\\[")) {
          const displayMode = part.startsWith("\\[");
          const latex = part.slice(2, -2);
          return (
            <span
              className={displayMode ? "math-display" : "math-inline"}
              key={`${index}-${part}`}
              dangerouslySetInnerHTML={{
                __html: katex.renderToString(latex, {
                  displayMode,
                  throwOnError: false,
                  strict: "ignore",
                }),
              }}
            />
          );
        }
        return <span key={`${index}-${part}`}>{part}</span>;
      })}
    </>
  );
}

function BrandMark() {
  return (
    <svg viewBox="0 0 42 42" aria-hidden="true" className="brand-mark">
      <rect x="1" y="1" width="40" height="40" rx="13" />
      <path d="M7 22h5l3.4-8 6.2 16 4.5-11 2.8 5H35" />
    </svg>
  );
}

function ArrowIcon({ direction = "right" }: { direction?: "right" | "left" }) {
  return direction === "left" ? (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M15.8 10H4.2m0 0 5-5m-5 5 5 5" />
    </svg>
  ) : (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4.2 10h11.6m0 0-5-5m5 5-5 5" />
    </svg>
  );
}

function ShuffleIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M3 5h2.1c3.5 0 5.2 10 8.8 10H17m0 0-2.8-2.8M17 15l-2.8 2.8M3 15h2.1c1.4 0 2.5-1.8 3.6-3.7M12.9 7c.4-1.1.9-2 1.8-2H17m0 0-2.8-2.8M17 5l-2.8 2.8" />
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 6.5A6.7 6.7 0 1 1 3.3 11M4 3v3.8h3.8" />
    </svg>
  );
}

function HeroWave() {
  return (
    <svg className="hero-art" viewBox="0 0 720 380" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="waveStroke" x1="58" y1="194" x2="701" y2="194" gradientUnits="userSpaceOnUse">
          <stop stopColor="#D4F777" />
          <stop offset="1" stopColor="#74D9C2" stopOpacity=".42" />
        </linearGradient>
        <radialGradient id="waveGlow" cx="0" cy="0" r="1" gradientTransform="matrix(180 160 -190 214 402 185)" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4AC1A7" stopOpacity=".24" />
          <stop offset="1" stopColor="#4AC1A7" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="414" cy="190" r="205" fill="url(#waveGlow)" />
      <g className="hero-orbit">
        <circle cx="415" cy="188" r="157" stroke="#E8F5DE" strokeOpacity=".12" />
        <circle cx="415" cy="188" r="117" stroke="#E8F5DE" strokeOpacity=".1" />
        <circle cx="572" cy="188" r="4" fill="#D4F777" />
      </g>
      <path className="hero-wave-line hero-wave-line-back" d="M46 190h89c26 0 28-89 56-89s30 178 58 178 30-178 59-178 29 178 58 178 31-178 59-178 29 178 58 178 31-89 57-89h102" />
      <path className="hero-wave-line" d="M46 190h89c26 0 28-89 56-89s30 178 58 178 30-178 59-178 29 178 58 178 31-178 59-178 29 178 58 178 31-89 57-89h102" />
      <path d="M46 190h628" stroke="#E8F5DE" strokeOpacity=".18" strokeDasharray="3 10" />
      <circle cx="303" cy="101" r="4" fill="#D4F777" />
      <circle cx="423" cy="279" r="4" fill="#74D9C2" />
    </svg>
  );
}

function WaveSnapshotFigure() {
  const points = Array.from({ length: 101 }, (_, index) => {
    const x = 72 + index * 5.2;
    const y = 116 - Math.sin(((x - 105) / 270) * Math.PI * 2) * 51;
    return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");

  return (
    <figure className="graph-figure" aria-label="Đồ thị li độ theo vị trí, biên độ 5 xentimét và bước sóng 50 xentimét">
      <figcaption>Hình 8.1 · Dạng sóng theo vị trí</figcaption>
      <svg viewBox="0 0 620 230" role="img" aria-hidden="true">
        <defs>
          <marker id="arrow-end-snapshot" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
            <path d="M0 0 7 3.5 0 7" fill="none" stroke="#2E5550" strokeWidth="1.2" />
          </marker>
          <marker id="arrow-start-snapshot" markerWidth="7" markerHeight="7" refX="2" refY="3.5" orient="auto-start-reverse">
            <path d="M7 0 0 3.5 7 7" fill="none" stroke="#2E5550" strokeWidth="1.2" />
          </marker>
        </defs>
        <path className="graph-grid" d="M60 60h530M60 116h530M60 172h530" />
        <path className="graph-axis" d="M60 18v176M48 116h535" />
        <path className="graph-wave" d={points} />
        <path className="graph-measure" d="M240 33v22M510 33v22M246 43h258" markerStart="url(#arrow-start-snapshot)" markerEnd="url(#arrow-end-snapshot)" />
        <path className="graph-measure" d="M173 116v-51" markerEnd="url(#arrow-end-snapshot)" />
        <text className="graph-label" x="370" y="32" textAnchor="middle">λ = 50 cm</text>
        <text className="graph-label" x="184" y="60">A = 5 cm</text>
        <text className="graph-small" x="25" y="64">+5</text>
        <text className="graph-small" x="37" y="120">0</text>
        <text className="graph-small" x="25" y="176">−5</text>
        <text className="graph-small" x="614" y="136" textAnchor="end">x (cm)</text>
        <text className="graph-small" x="40" y="20">u</text>
      </svg>
    </figure>
  );
}

function WaveTimeFigure() {
  const points = Array.from({ length: 101 }, (_, index) => {
    const x = 74 + index * 5.15;
    const y = 119 - Math.sin(((x - 74) / 309) * Math.PI * 2) * 49;
    return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");

  return (
    <figure className="graph-figure" aria-label="Đồ thị li độ theo thời gian, biên độ 5 xentimét và chu kì 1 giây">
      <figcaption>Hình 8.2 · Li độ theo thời gian</figcaption>
      <svg viewBox="0 0 620 230" role="img" aria-hidden="true">
        <defs>
          <marker id="arrow-end-time" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
            <path d="M0 0 7 3.5 0 7" fill="none" stroke="#2E5550" strokeWidth="1.2" />
          </marker>
        </defs>
        <path className="graph-grid" d="M60 66h530M60 119h530M60 172h530" />
        <path className="graph-axis" d="M60 20v174M48 119h535" />
        <path className="graph-wave" d={points} />
        <path className="graph-measure" d="M151 119v-49" markerEnd="url(#arrow-end-time)" />
        <path className="graph-measure" d="M74 39v-12M383 39v-12M80 31h297" markerEnd="url(#arrow-end-time)" />
        <text className="graph-label" x="225" y="22" textAnchor="middle">T = 1 s</text>
        <text className="graph-label" x="92" y="68">A = 5 cm</text>
        <text className="graph-small" x="30" y="69">+5</text>
        <text className="graph-small" x="37" y="123">0</text>
        <text className="graph-small" x="30" y="176">−5</text>
        <text className="graph-small" x="614" y="138" textAnchor="end">t (s)</text>
        <text className="graph-small" x="39" y="21">u</text>
        <text className="graph-small" x="72" y="146">0</text>
        <text className="graph-small" x="377" y="146">1</text>
      </svg>
    </figure>
  );
}

function SpectrumFigure() {
  const bands = [
    { label: "Sóng vô tuyến", color: "#D5E9D8" },
    { label: "Vi ba", color: "#B7DACC" },
    { label: "Hồng ngoại", color: "#E9B79C" },
    { label: "Ánh sáng thấy được", color: "linear-gradient(90deg, #A9D6FF, #B5E1C0, #FFE59B, #E8A4AC)" },
    { label: "Tử ngoại", color: "#C5A9E9" },
    { label: "Tia X", color: "#98B1DE" },
    { label: "Tia gamma", color: "#7CA1A1" },
  ];

  return (
    <figure className="spectrum-figure" aria-label="Phổ điện từ từ sóng vô tuyến có bước sóng dài đến tia gamma có bước sóng ngắn">
      <figcaption>Phổ điện từ · bước sóng giảm dần</figcaption>
      <div className="spectrum-bands">
        {bands.map((band) => (
          <div className="spectrum-band" key={band.label} style={{ background: band.color }}>
            <span>{band.label}</span>
          </div>
        ))}
      </div>
      <div className="spectrum-axis"><span>Bước sóng dài</span><span>Bước sóng ngắn</span></div>
    </figure>
  );
}

function QuestionFigure({ question }: { question: Question }) {
  if (!question.figure) return null;
  if (question.figure === "rover") {
    return (
      <figure className="rover-figure">
        <img src="images/mars-rover.jpg" alt="Xe tự hành khảo sát trên bề mặt đỏ của một thiên thể" />
        <figcaption>Liên lạc vô tuyến với xe thăm dò</figcaption>
      </figure>
    );
  }
  if (question.figure === "wave-snapshot") return <WaveSnapshotFigure />;
  if (question.figure === "wave-time") return <WaveTimeFigure />;
  return <SpectrumFigure />;
}

function isCompleteCorrect(question: Question, response: Response | undefined): boolean {
  if (!response) return false;
  if (question.kind === "choice") {
    return response.kind === "choice" && response.selected === question.answer;
  }
  if (response.kind !== "truefalse") return false;
  return question.statements.every(
    (statement) => response.values[statement.id] !== undefined && response.values[statement.id] === statement.answer,
  );
}

function isComplete(question: Question, response: Response | undefined): boolean {
  if (!response) return false;
  if (question.kind === "choice") return response.kind === "choice";
  return response.kind === "truefalse" && question.statements.every((statement) => response.values[statement.id] !== undefined);
}

function questionStatus(question: Question, response: Response | undefined): "empty" | "partial" | "correct" | "wrong" {
  if (!response) return "empty";
  if (question.kind === "choice") {
    if (response.kind !== "choice") return "empty";
    return response.selected === question.answer ? "correct" : "wrong";
  }
  if (response.kind !== "truefalse") return "empty";
  const answered = question.statements.filter((statement) => response.values[statement.id] !== undefined);
  if (answered.some((statement) => response.values[statement.id] !== statement.answer)) return "wrong";
  if (answered.length === question.statements.length) return "correct";
  return answered.length > 0 ? "partial" : "empty";
}

function App() {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [currentId, setCurrentId] = useState(questions[0]?.id ?? "");
  const [responses, setResponses] = useState<ResponseMap>({});
  const [wrongIds, setWrongIds] = useState<string[]>(readWrongIds);
  const [shuffleEnabled, setShuffleEnabled] = useState(true);
  const [optionOrders, setOptionOrders] = useState<Record<string, string[]>>(makeOptionOrders);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(AUTO_ADVANCE_KEY) !== "off";
    } catch {
      return true;
    }
  });
  const prevCurrentIdRef = useRef(currentId);
  const wasCompleteRef = useRef(false);

  const visibleQuestions = useMemo(() => filterQuestions(filter, wrongIds), [filter, wrongIds]);
  const currentIndex = Math.max(0, visibleQuestions.findIndex((question) => question.id === currentId));
  const activeQuestion = visibleQuestions[currentIndex];
  const activeResponse = activeQuestion ? responses[activeQuestion.id] : undefined;
  const completedCount = visibleQuestions.filter((question) => isComplete(question, responses[question.id])).length;
  const correctCount = visibleQuestions.filter((question) => isCompleteCorrect(question, responses[question.id])).length;
  const completionPercent = visibleQuestions.length ? (completedCount / visibleQuestions.length) * 100 : 0;
  const choiceCount = questions.filter((question) => question.kind === "choice").length;
  const trueFalseCount = questions.filter((question) => question.kind === "truefalse").length;

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(wrongIds));
    }
  }, [wrongIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(AUTO_ADVANCE_KEY, autoAdvance ? "on" : "off");
    } catch {
      /* bỏ qua nếu trình duyệt chặn localStorage */
    }
  }, [autoAdvance]);

  // Câu mới: đánh dấu lại trạng thái trả lời và cuộn về đầu panel nếu nó đang ngoài màn hình.
  useEffect(() => {
    if (prevCurrentIdRef.current === currentId) return;
    prevCurrentIdRef.current = currentId;

    const response = activeQuestion ? responses[activeQuestion.id] : undefined;
    wasCompleteRef.current = activeQuestion ? isComplete(activeQuestion, response) : false;

    const node = document.getElementById("question-panel");
    if (!node) return;
    const top = node.getBoundingClientRect().top;
    if (top < -8 || top > window.innerHeight * 0.55) {
      node.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId]);

  // Tự chuyển câu: chỉ bấm giờ khi vừa trả lời xong (không tự chuyển khi xem lại câu đã làm).
  useEffect(() => {
    const response = activeQuestion ? responses[activeQuestion.id] : undefined;
    const complete = activeQuestion ? isComplete(activeQuestion, response) : false;
    const becameComplete = complete && !wasCompleteRef.current;
    wasCompleteRef.current = complete;

    if (!autoAdvance || !becameComplete || !activeQuestion) return;
    if (currentIndex >= visibleQuestions.length - 1) return;

    const isCorrect = isCompleteCorrect(activeQuestion, response);
    const timer = window.setTimeout(
      () => moveQuestion(1),
      isCorrect ? AUTO_ADVANCE_DELAY_CORRECT : AUTO_ADVANCE_DELAY_WRONG,
    );
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoAdvance, activeQuestion, responses, currentIndex, visibleQuestions.length, filter, wrongIds]);

  useEffect(() => {
    if (visibleQuestions.length > 0 && !visibleQuestions.some((question) => question.id === currentId)) {
      setCurrentId(visibleQuestions[0].id);
    }
  }, [currentId, visibleQuestions]);

  function setWrong(questionId: string, shouldAdd: boolean) {
    setWrongIds((current) => {
      if (shouldAdd) return current.includes(questionId) ? current : [...current, questionId];
      return current.filter((id) => id !== questionId);
    });
  }

  function handleFilterChange(nextFilter: FilterKey) {
    setFilter(nextFilter);
    const nextQuestions = filterQuestions(nextFilter, wrongIds);
    setCurrentId(nextQuestions[0]?.id ?? "");

    if (nextFilter === "wrong") {
      setResponses((current) => {
        const next = { ...current };
        wrongIds.forEach((id) => delete next[id]);
        return next;
      });
    }
  }

  function handleChoice(question: MultipleChoiceQuestion, selected: string) {
    if (responses[question.id]?.kind === "choice") return;
    setResponses((current) => ({ ...current, [question.id]: { kind: "choice", selected } }));
    if (selected === question.answer) {
      if (filter !== "wrong") setWrong(question.id, false);
    } else {
      setWrong(question.id, true);
    }
  }

  function handleTrueFalse(question: TrueFalseQuestion, statementId: string, value: boolean) {
    const existing = responses[question.id];
    const currentValues = existing?.kind === "truefalse" ? existing.values : {};
    if (currentValues[statementId] !== undefined) return;

    const updatedValues = { ...currentValues, [statementId]: value };
    const updatedResponse: TrueFalseResponse = { kind: "truefalse", values: updatedValues };
    setResponses((current) => ({ ...current, [question.id]: updatedResponse }));

    const statement = question.statements.find((item) => item.id === statementId);
    if (statement && statement.answer !== value) {
      setWrong(question.id, true);
      return;
    }

    const isNowComplete = question.statements.every((item) => updatedValues[item.id] !== undefined);
    const allCorrect = isNowComplete && question.statements.every((item) => updatedValues[item.id] === item.answer);
    if (allCorrect && filter !== "wrong") setWrong(question.id, false);
  }

  function resetActiveQuestion() {
    if (!activeQuestion) return;
    setResponses((current) => {
      const next = { ...current };
      delete next[activeQuestion.id];
      return next;
    });
  }

  function refreshOptionOrder() {
    setOptionOrders(makeOptionOrders());
  }

  function toggleShuffle() {
    if (!shuffleEnabled) refreshOptionOrder();
    setShuffleEnabled(!shuffleEnabled);
  }

  function moveQuestion(direction: -1 | 1) {
    if (!activeQuestion || visibleQuestions.length < 1) return;
    const response = responses[activeQuestion.id];
    const targetIndex = currentIndex + direction;
    const targetQuestion = visibleQuestions[targetIndex];

    if (filter === "wrong" && direction === 1 && isCompleteCorrect(activeQuestion, response)) {
      if (targetQuestion) setCurrentId(targetQuestion.id);
      setWrong(activeQuestion.id, false);
      return;
    }

    if (targetQuestion) setCurrentId(targetQuestion.id);
  }

  function scrollToPractice() {
    document.getElementById("practice")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function answerOrder(question: MultipleChoiceQuestion): string[] {
    if (!shuffleEnabled) return question.options.map((option) => option.id);
    return optionOrders[question.id] ?? question.options.map((option) => option.id);
  }

  const filterItems: { key: FilterKey; label: string; count: number }[] = [
    { key: "all", label: "Tất cả câu hỏi", count: questions.length },
    { key: "choice", label: "Trắc nghiệm", count: choiceCount },
    { key: "truefalse", label: "Đúng / Sai", count: trueFalseCount },
    { key: "wrong", label: "Câu cần ôn lại", count: wrongIds.length },
  ];

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand-lockup" href="#top" aria-label="Vật lý 11, về đầu trang">
          <BrandMark />
          <span className="brand-name">VẬT LÝ <b>11</b></span>
        </a>
        <span className="header-caption">GÓC ÔN TẬP · CHƯƠNG SÓNG</span>
        <button
          className={`header-wrong-link ${filter === "wrong" ? "is-active" : ""}`}
          onClick={() => {
            handleFilterChange("wrong");
            scrollToPractice();
          }}
        >
          <span className="wrong-link-dot" />
          Ôn câu sai <span className="header-wrong-count">{wrongIds.length}</span>
        </button>
      </header>

      <main id="top">
        <section className="hero-section" aria-labelledby="hero-title">
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="hero-kicker"><span /> BỘ ÔN TẬP 15 PHÚT · KHỐI 11</p>
              <h1 id="hero-title">SÓNG <i>&amp;</i> ĐIỆN TỪ</h1>
              <p className="hero-description">Ôn trọn bộ trắc nghiệm và đúng - sai. Chạm một lần, biết ngay mình đã hiểu tới đâu.</p>
              <button className="hero-cta" onClick={scrollToPractice}>
                Bắt đầu ôn tập <ArrowIcon />
              </button>
            </div>
            <div className="hero-visual">
              <HeroWave />
              <span className="visual-caption visual-caption-top">DAO ĐỘNG</span>
              <span className="visual-caption visual-caption-bottom">LAN TRUYỀN</span>
            </div>
          </div>
          <div className="hero-bottom-rule"><span>01</span><span>VẬT LÝ · SÓNG CƠ HỌC &amp; SÓNG ĐIỆN TỪ</span><span>2026</span></div>
        </section>

        <section className="practice-section" id="practice" aria-label="Khu vực ôn tập">
          <div className="practice-heading">
            <div>
              <p className="section-kicker">CHỌN CÂU HỎI · LÀM TỚI ĐÂU, BIẾT TỚI ĐÓ</p>
              <h2>Vào guồng ôn tập</h2>
            </div>
            <div className="overall-progress" aria-label={`Đã hoàn thành ${completedCount} trên ${visibleQuestions.length} câu`}>
              <div className="progress-label"><span>TIẾN ĐỘ</span><strong>{completedCount}<i> / {visibleQuestions.length}</i></strong></div>
              <div className="progress-track"><span style={{ width: `${completionPercent}%` }} /></div>
            </div>
          </div>

          <div className="practice-layout">
            <aside className="study-rail" aria-label="Bộ lọc và danh sách câu hỏi">
              <div className="rail-block">
                <div className="rail-heading"><span>CHẾ ĐỘ LUYỆN</span><span>{visibleQuestions.length}</span></div>
                <nav className="filter-list" aria-label="Lọc câu hỏi">
                  {filterItems.map((item) => (
                    <button
                      className={`filter-button ${filter === item.key ? "is-active" : ""} ${item.key === "wrong" ? "filter-wrong" : ""}`}
                      key={item.key}
                      onClick={() => handleFilterChange(item.key)}
                      aria-pressed={filter === item.key}
                    >
                      <span className="filter-marker" />
                      <span>{item.label}</span>
                      <b>{item.count}</b>
                    </button>
                  ))}
                </nav>
              </div>

              <div className="rail-block topic-block">
                <div className="rail-heading"><span>THEO CHỦ ĐỀ</span></div>
                <nav className="filter-list topic-list" aria-label="Lọc theo chủ đề">
                  {topics.map((topic) => {
                    const count = questions.filter((question) => question.topic === topic).length;
                    const key: FilterKey = `topic:${topic}`;
                    return (
                      <button
                        className={`filter-button topic-button ${filter === key ? "is-active" : ""}`}
                        key={topic}
                        onClick={() => handleFilterChange(key)}
                        aria-pressed={filter === key}
                      >
                        <span>{topic}</span><b>{count}</b>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="rail-block question-map-block">
                <div className="rail-heading"><span>DANH SÁCH CÂU</span><span>{visibleQuestions.length} câu</span></div>
                {visibleQuestions.length > 0 ? (
                  <nav className="question-map" aria-label="Đi tới câu hỏi">
                    {visibleQuestions.map((question) => {
                      const attemptStatus = questionStatus(question, responses[question.id]);
                      const status = attemptStatus === "empty" && wrongIds.includes(question.id) ? "wrong" : attemptStatus;
                      const label = question.kind === "choice" ? String(question.number).padStart(2, "0") : `Đ${String(question.number).padStart(2, "0")}`;
                      return (
                        <button
                          key={question.id}
                          className={`map-question ${question.id === activeQuestion?.id ? "is-current" : ""} status-${status}`}
                          onClick={() => setCurrentId(question.id)}
                          aria-label={`${question.kind === "choice" ? "Câu" : "Đúng sai"} ${question.number}${status === "wrong" ? ", cần ôn lại" : ""}`}
                          aria-current={question.id === activeQuestion?.id ? "step" : undefined}
                        >
                          <span className="map-number">{label}</span>
                          <span className="map-question-name">{question.kind === "choice" ? "Trắc nghiệm" : "Đúng / Sai"} {question.number}</span>
                          <span className="map-status" aria-hidden="true" />
                        </button>
                      );
                    })}
                  </nav>
                ) : (
                  <p className="map-empty">Chưa có câu nào trong mục này.</p>
                )}
              </div>
            </aside>

            <div className="question-column">
              {activeQuestion ? (
                <>
                  <div className="question-toolbar">
                    <div className="question-position"><span>{String(currentIndex + 1).padStart(2, "0")}</span><i>/</i>{String(visibleQuestions.length).padStart(2, "0")}</div>
                    <div className="toolbar-actions">
                      <button className={`shuffle-button ${shuffleEnabled ? "is-on" : ""}`} onClick={toggleShuffle} aria-pressed={shuffleEnabled}>
                        <ShuffleIcon /><span>Xáo đáp án</span><i className="toggle-track"><b /></i>
                      </button>
                      <button
                        className={`shuffle-button auto-button ${autoAdvance ? "is-on" : ""}`}
                        onClick={() => setAutoAdvance((value) => !value)}
                        aria-pressed={autoAdvance}
                        title="Tự chuyển sang câu tiếp theo sau khi trả lời"
                      >
                        <ArrowIcon /><span>Tự chuyển câu</span><i className="toggle-track"><b /></i>
                      </button>
                      <button className="reset-button" onClick={resetActiveQuestion} disabled={!activeResponse}>
                        <ResetIcon /><span>Làm lại câu</span>
                      </button>
                    </div>
                  </div>

                  <QuestionPanel
                    key={activeQuestion.id}
                    question={activeQuestion}
                    response={activeResponse}
                    optionOrder={activeQuestion.kind === "choice" ? answerOrder(activeQuestion) : []}
                    onChoice={handleChoice}
                    onTrueFalse={handleTrueFalse}
                  />

                  <div className="question-navigation">
                    <button className="nav-step nav-previous" onClick={() => moveQuestion(-1)} disabled={currentIndex === 0}>
                      <ArrowIcon direction="left" /> <span>Câu trước</span>
                    </button>
                    <span className="nav-progress-note">{correctCount} câu chắc tay</span>
                    <button className="nav-step nav-next" onClick={() => moveQuestion(1)} disabled={currentIndex >= visibleQuestions.length - 1}>
                      <span>{filter === "wrong" && isCompleteCorrect(activeQuestion, activeResponse) ? "Đã nắm · tiếp tục" : "Câu tiếp theo"}</span><ArrowIcon />
                    </button>
                  </div>
                </>
              ) : (
                <div className="empty-state">
                  <div className="empty-wave" aria-hidden="true"><span /><span /><span /><span /><span /></div>
                  <p className="section-kicker">KHU VỰC ÔN CÂU SAI</p>
                  <h3>Bạn chưa có câu sai nào.</h3>
                  <p>Khi chọn nhầm đáp án, câu hỏi sẽ tự lưu ở đây để bạn luyện lại bất cứ lúc nào.</p>
                  <button className="hero-cta empty-cta" onClick={() => handleFilterChange("all")}>Quay lại toàn bộ câu hỏi <ArrowIcon /></button>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <BrandMark />
        <span>ÔN TẬP VẬT LÝ 11</span>
        <span className="footer-note">Hiểu bản chất, nhớ công thức.</span>
      </footer>
    </div>
  );
}

function QuestionPanel({
  question,
  response,
  optionOrder,
  onChoice,
  onTrueFalse,
}: {
  question: Question;
  response: Response | undefined;
  optionOrder: string[];
  onChoice: (question: MultipleChoiceQuestion, selected: string) => void;
  onTrueFalse: (question: TrueFalseQuestion, statementId: string, value: boolean) => void;
}) {
  const completed = isComplete(question, response);
  const allCorrect = isCompleteCorrect(question, response);
  const label = question.kind === "choice" ? `CÂU ${String(question.number).padStart(2, "0")}` : `ĐÚNG / SAI ${String(question.number).padStart(2, "0")}`;

  return (
    <article id="question-panel" className={`question-panel ${question.kind === "truefalse" ? "is-truefalse" : ""}`}>
      <header className="question-panel-head">
        <div className="question-meta"><span>{label}</span><i />{question.kind === "choice" ? "TRẮC NGHIỆM" : "ĐÚNG / SAI"}<i />{question.topic.toUpperCase()}</div>
        <div className="question-score-mark" aria-hidden="true">{String(question.number).padStart(2, "0")}</div>
      </header>

      <div className={`question-intro ${question.figure ? "has-figure" : ""} ${question.figure === "spectrum" ? "figure-wide" : ""}`}>
        <div className="prompt-copy"><h3><RichText text={question.prompt} /></h3></div>
        {question.figure && <div className="prompt-figure"><QuestionFigure question={question} /></div>}
      </div>

      {question.kind === "choice" ? (
        <ChoiceAnswers question={question} response={response} optionOrder={optionOrder} onChoice={onChoice} />
      ) : (
        <TrueFalseAnswers question={question} response={response} onAnswer={onTrueFalse} />
      )}

      {question.kind === "truefalse" && completed && (
        <div className={`completed-note ${allCorrect ? "is-correct" : "is-incorrect"}`} role="status">
          <span className="completed-icon">{allCorrect ? "✓" : "!"}</span>
          <div>
            <strong>{allCorrect ? "Câu này đã chắc." : "Câu này cần xem lại."}</strong>
            <p>{allCorrect ? "Bạn đã trả lời chính xác toàn bộ nội dung." : "Đọc phần giải thích, sau đó thử lại để ghi nhớ lâu hơn."}</p>
          </div>
        </div>
      )}
    </article>
  );
}

function ChoiceAnswers({
  question,
  response,
  optionOrder,
  onChoice,
}: {
  question: MultipleChoiceQuestion;
  response: Response | undefined;
  optionOrder: string[];
  onChoice: (question: MultipleChoiceQuestion, selected: string) => void;
}) {
  const selected = response?.kind === "choice" ? response.selected : undefined;
  const answered = selected !== undefined;
  const isCorrect = selected === question.answer;
  const options = optionOrder
    .map((id) => question.options.find((option) => option.id === id))
    .filter((option): option is MultipleChoiceQuestion["options"][number] => option !== undefined);

  return (
    <>
      <div className="choice-list" role="group" aria-label="Chọn một đáp án">
          {options.map((option, index) => {
          const selectedWrong = answered && selected === option.id && option.id !== question.answer;
          const correctOption = answered && option.id === question.answer;
            const displayLetter = String.fromCharCode(65 + index);
          return (
            <button
              key={option.id}
              className={`choice-option ${correctOption ? "is-correct" : ""} ${selectedWrong ? "is-wrong" : ""} ${selected === option.id ? "is-selected" : ""}`}
              onClick={() => onChoice(question, option.id)}
              disabled={answered}
              aria-pressed={selected === option.id}
            >
              <span className="option-letter">{displayLetter}</span>
              <span className="option-text"><RichText text={option.text} /></span>
              {correctOption && <span className="option-result">Đáp án đúng</span>}
              {selectedWrong && <span className="option-result">Bạn chọn</span>}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className={`answer-explanation ${isCorrect ? "is-correct" : "is-incorrect"}`} role="status">
          <span className="explanation-symbol">{isCorrect ? "✓" : "↗"}</span>
          <div className="explanation-copy">
            <strong>{isCorrect ? "Chính xác, rất tốt." : `Chưa đúng. Đáp án là ${String.fromCharCode(65 + options.findIndex((option) => option.id === question.answer))}.`}</strong>
            <p><RichText text={question.explanation} /></p>
          </div>
        </div>
      )}
    </>
  );
}

function TrueFalseAnswers({
  question,
  response,
  onAnswer,
}: {
  question: TrueFalseQuestion;
  response: Response | undefined;
  onAnswer: (question: TrueFalseQuestion, statementId: string, value: boolean) => void;
}) {
  const values = response?.kind === "truefalse" ? response.values : {};

  return (
    <div className="statement-list" aria-label="Các mệnh đề đúng sai">
      {question.statements.map((statement) => {
        const selected = values[statement.id];
        const answered = selected !== undefined;
        const correct = selected === statement.answer;
        return (
          <div className={`statement-row ${answered ? (correct ? "is-correct" : "is-incorrect") : ""}`} key={statement.id}>
            <span className="statement-letter">{statement.id}</span>
            <div className="statement-content">
              <p><RichText text={statement.text} /></p>
              <div className="statement-controls" role="group" aria-label={`Mệnh đề ${statement.id}: chọn đúng hoặc sai`}>
                <button
                  className={`verdict-button ${answered && statement.answer ? "revealed-correct" : ""} ${selected === true ? (correct ? "is-selected-correct" : "is-selected-wrong") : ""}`}
                  onClick={() => onAnswer(question, statement.id, true)}
                  disabled={answered}
                  aria-pressed={selected === true}
                >Đúng</button>
                <button
                  className={`verdict-button ${answered && !statement.answer ? "revealed-correct" : ""} ${selected === false ? (correct ? "is-selected-correct" : "is-selected-wrong") : ""}`}
                  onClick={() => onAnswer(question, statement.id, false)}
                  disabled={answered}
                  aria-pressed={selected === false}
                >Sai</button>
              </div>
              {answered && (
                <div className={`statement-explanation ${correct ? "is-correct" : "is-incorrect"}`} role="status">
                  <strong>{correct ? "Chính xác." : `Chưa đúng. Mệnh đề này là ${statement.answer ? "Đúng" : "Sai"}.`}</strong>
                  <span><RichText text={statement.explanation} /></span>
                </div>
              )}
            </div>
          </div>
        );
      })}
      <div className="statement-progress">
        <span>{question.statements.filter((statement) => values[statement.id] !== undefined).length} / {question.statements.length} mệnh đề đã trả lời</span>
        <span className="statement-progress-dots" aria-hidden="true">
          {question.statements.map((statement) => (
            <i key={statement.id} className={values[statement.id] === undefined ? "" : values[statement.id] === statement.answer ? "is-correct" : "is-incorrect"} />
          ))}
        </span>
      </div>
    </div>
  );
}

export default App;