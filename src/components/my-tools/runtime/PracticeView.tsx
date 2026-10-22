import { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Star, Bookmark, RotateCcw, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ExamOptionList } from './ExamOptionList';
import { cn } from '@/lib/utils';
import type { PracticeQuestion } from '@/lib/my-tools/practice.functions';
type AnswerMap = Record<string,'A'|'B'|'C'|'D'>;
export function PracticeView({
  item, index, total, questions, answers, favorites, wrongBook,
  onPick, onGoTo, onToggleFavorite, onToggleWrong, onReset, onExit,
}: {
  item: PracticeQuestion;
  index: number;
  total: number;
  questions: PracticeQuestion[];
  answers: AnswerMap;
  favorites: Record<string, true>;
  wrongBook: Record<string, true>;
  onPick: (pick: "A" | "B" | "C" | "D") => void;
  onGoTo: (i: number) => void;
  onToggleFavorite: () => void;
  onToggleWrong: () => void;
  onReset: () => void;
  onExit: () => void;
}) {
  const picked = answers[item.id] ?? null;
  const answered = !!picked;
  const isCorrect = answered && picked === item.correct_answer;
  const progress = total > 0 ? ((index + 1) / total) * 100 : 0;

  const options = ([
    { key: "A" as const, text: item.option_a, textEn: item.option_a_en },
    { key: "B" as const, text: item.option_b, textEn: item.option_b_en },
    { key: "C" as const, text: item.option_c, textEn: item.option_c_en },
    { key: "D" as const, text: item.option_d, textEn: item.option_d_en },
  ]).filter((o) => !!o.text && o.text.trim() !== "");

  // Navigator is paginated (30 per page) and follows the current question.
  const windowSize = 30;
  const navPageCount = Math.max(1, Math.ceil(total / windowSize));
  const [navPage, setNavPage] = useState(Math.floor(index / windowSize));
  useEffect(() => {
    setNavPage(Math.floor(index / windowSize));
  }, [index]);
  const safeNavPage = Math.min(navPage, navPageCount - 1);
  const start = safeNavPage * windowSize;
  const navItems = questions.slice(start, start + windowSize);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-3xl px-4 md:px-6 py-6 md:py-10 space-y-5">
        {/* Progress header */}
        <div className="rounded-2xl overflow-hidden shadow-sm border border-border/20">
          <div className="bg-primary text-primary-foreground p-5 md:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs">小型车 C1 题库 · 顺序练习</div>
                <div className="mt-1 text-lg md:text-xl font-bold tabular-nums">
                  第 {index + 1} / {total} 题
                </div>
              </div>
              <Button size="sm" variant="secondary" className="rounded-full bg-card text-foreground hover:bg-card border-0" onClick={onExit}>
                结束练习
              </Button>
            </div>
            <div className="mt-4 h-2 w-full rounded-full bg-primary-foreground/20 overflow-hidden">
              <div className="h-full rounded-full bg-primary-foreground transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>

        {/* Question */}
        <Card className="border-border shadow-sm rounded-2xl">
          <CardContent className="p-5 md:p-8 space-y-6">
            <div className="flex gap-3 items-baseline">
              <span className="text-2xl md:text-3xl font-bold text-foreground tabular-nums">{index + 1}.</span>
              <div className="min-w-0">
                <h2 className="text-base md:text-lg font-semibold leading-relaxed whitespace-pre-wrap text-foreground">
                  {item.question}
                </h2>
                {item.question_en && (
                  <p className="mt-1.5 text-sm text-foreground leading-relaxed whitespace-pre-wrap italic">
                    {item.question_en}
                  </p>
                )}
              </div>
            </div>

            {item.image_url && (
              <div className="flex justify-center">
                <img
                  src={item.image_url}
                  alt="题目配图"
                  loading="lazy"
                  className="w-auto max-h-[420px] object-contain rounded-xl border border-border bg-card p-3"
                />
              </div>
            )}

            <ExamOptionList
              options={options}
              selected={picked}
              onSelect={(k) => !answered && onPick(k)}
              readOnly={answered}
              stateFor={(k) => {
                if (answered) {
                      if (k === item.correct_answer) return "correct";
                      if (k === picked) return "wrong";
                      return "neutral";
                }
                return "neutral";
              }
              }
            />

            {answered && (
              <>
                <div
                  className={cn(
                    "rounded-xl border px-4 py-3 text-sm flex items-center gap-2",
                    isCorrect
                      ? "border-border bg-card text-foreground"
                      : "border-border bg-card text-foreground",
                  )}
                >
                  {isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                  {isCorrect ? (
                    <span>回答正确</span>
                  ) : (
                    <span>回答错误 · 正确答案是 <b className="font-semibold">{item.correct_answer}</b></span>
                  )}
                </div>

                <div className="rounded-xl border border-border bg-card p-4 space-y-2 text-sm text-foreground">
                  <div className="font-semibold text-foreground">答案解析</div>
                  <p><span className="text-foreground">正确答案：</span><b>{item.correct_answer}</b></p>
                  {item.explanation && <p className="leading-relaxed whitespace-pre-wrap">{item.explanation}</p>}
                  {item.explanation_en && (
                    <p className="leading-relaxed whitespace-pre-wrap text-foreground italic">{item.explanation_en}</p>
                  )}
                  {(item.manual_name || item.manual_chapter || item.manual_page || item.official_source) && (
                    <p className="text-xs text-foreground">
                      法律依据 / 出处：
                      {[item.official_source, item.manual_name, item.manual_chapter, item.manual_page && `第 ${item.manual_page} 页`]
                        .filter(Boolean).join(" · ")}
                    </p>
                  )}
                  {item.google_keywords && (
                    <p className="text-xs text-foreground">考试技巧关键词：{item.google_keywords}</p>
                  )}
                  {!item.explanation && !item.explanation_en && (
                    <p className="text-xs text-foreground">该题暂无文字解析。</p>
                  )}
                </div>
              </>
            )}

            {/* Action buttons */}
            <div className="pt-2 flex flex-wrap justify-center gap-2 border-t border-border">
              <Button
                variant="outline"
                className="mt-4 min-w-[104px] rounded-full"
                disabled={index === 0}
                onClick={() => onGoTo(index - 1)}
              >
                <ArrowLeft size={16} className="mr-1" /> 上一题
              </Button>
              <Button
                className="mt-4 min-w-[104px] rounded-full"
                disabled={index >= total - 1}
                onClick={() => onGoTo(index + 1)}
              >
                下一题 <ArrowRight size={16} className="ml-1" />
              </Button>
              <Button
                variant="outline"
                className={cn(
                  "mt-4 min-w-[92px] rounded-full",
                  favorites[item.id] && "border-primary bg-accent text-primary",
                )}
                onClick={onToggleFavorite}
              >
                <Star size={15} className={cn("mr-1", favorites[item.id] && "fill-primary")} />
                {favorites[item.id] ? "已收藏" : "收藏"}
              </Button>
              <Button
                variant="outline"
                className={cn(
                  "mt-4 min-w-[104px] rounded-full",
                  wrongBook[item.id] && "border-border bg-card text-foreground",
                )}
                onClick={onToggleWrong}
              >
                <Bookmark size={15} className="mr-1" />
                {wrongBook[item.id] ? "已在错题本" : "加入错题"}
              </Button>
              <Button
                variant="ghost"
                className="mt-4 min-w-[92px] rounded-full text-foreground hover:bg-card"
                disabled={!answered}
                onClick={onReset}
              >
                <RotateCcw size={15} className="mr-1" /> 重新作答
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Navigator */}
        <Card className="border-border shadow-sm rounded-2xl">
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-foreground">题号导航</h3>
              <span className="text-xs text-foreground tabular-nums">
                显示 {start + 1} - {Math.min(total, start + windowSize)} / {total}
              </span>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-10 gap-2">
              {navItems.map((nq, i) => {
                const absolute = start + i;
                const pick = answers[nq.id];
                const active = absolute === index;
                return (
                  <Button
                    key={nq.id}
                    type="button"
                    onClick={() => onGoTo(absolute)}
                    className={cn(
                      "h-10 rounded-md text-sm font-medium border transition-colors tabular-nums",
                      active
                        ? "bg-card border-border text-foreground shadow ring-2 ring-blue-300"
                        : pick
                          ? pick === nq.correct_answer
                            ? "bg-card border-border text-foreground"
                            : "bg-card border-border text-foreground"
                          : "bg-card border-border text-foreground hover:border-border",
                    )}
                  >
                    {absolute + 1}
                  </Button>
                );
              })}
            </div>
            <div className="flex items-center justify-center gap-3">
              <Button
                variant="outline"
                className="rounded-full min-w-[92px] h-10"
                disabled={safeNavPage === 0}
                onClick={() => setNavPage((p) => Math.max(0, p - 1))}
              >
                <ArrowLeft size={16} className="mr-1" /> 上一页
              </Button>
              <span className="text-sm text-foreground tabular-nums">
                {safeNavPage + 1} / {navPageCount}
              </span>
              <Button
                variant="outline"
                className="rounded-full min-w-[92px] h-10"
                disabled={safeNavPage >= navPageCount - 1}
                onClick={() => setNavPage((p) => Math.min(navPageCount - 1, p + 1))}
              >
                下一页 <ArrowRight size={16} className="ml-1" />
              </Button>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <Button variant="outline" size="sm" className="rounded-full" disabled={safeNavPage === 0} onClick={() => setNavPage(0)}>
                跳到第 1 页
              </Button>
              <Button variant="outline" size="sm" className="rounded-full" disabled={index === 0} onClick={() => onGoTo(0)}>
                回到第 1 题
              </Button>
              <Button variant="outline" size="sm" className="rounded-full" disabled={safeNavPage >= navPageCount - 1} onClick={() => setNavPage(navPageCount - 1)}>
                跳到最后一页
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
