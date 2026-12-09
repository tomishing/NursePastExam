import type { Card } from "../types/card.ts";
import { normalise } from "./search.ts";

export type Lesson = {
  id: string;
  title: string;
  keywords: string[];
  /** Card IDs assigned to the lesson by hand, included even when no keyword matches. */
  cardIds?: string[];
};

/**
 * Lessons of the undergraduate epidemiology course (疫学, 授業計画 第2回–第12回), each with the terms
 * (用語) taught in it. A card belongs to a lesson when its category (分野) is 疫学 and its question or
 * choices contain any of the terms, or when its ID is listed in cardIds.
 */
export const LESSONS: Lesson[] = [
  {
    id: "疫学2",
    title: "疫学の展開",
    keywords: ["臨床疫学", "EBN", "エビデンス", "政策疫学", "環境疫学", "遺伝疫学", "ライフコース疫学", "栄養疫学", "社会疫学", "フィールド疫学"],
  },
  {
    id: "疫学3",
    title: "疫学的な考え方",
    keywords: [
      "疫学研究", "記述疫学", "分析疫学", "危険因子", "環境要因", "宿主要因", "自然史", "疫学要因",
      "疫学研究の流れ", "疫学研究の解釈", "実務での利用の流れ",
    ],
  },
  {
    id: "疫学4",
    title: "疫学の基本的な用語",
    keywords: ["曝露群", "非曝露群", "症例群", "対照群", "観察集団", "危険曝露人口", "人年", "観察人年"],
  },
  {
    id: "疫学5",
    title: "疫学的因果関係",
    keywords: ["因果関係", "因果推論", "関連の強固性", "関連の一致性", "関連の特異性", "関連の時間性", "時間的関係", "整合性", "必要条件", "十分条件", "疫学的因果関係"],
  },
  {
    id: "疫学6",
    title: "疫学頻度の指標",
    keywords: [
      "罹患率", "累積罹患率", "発症率", "有病率", "有病割合", "平均有病期間", "死亡率", "粗死亡率", "年齢階級別死亡率",
      "死因別死亡率", "致命率", "致死率", "年齢調整", "年齢調整死亡率", "標準化", "基準集団", "直接法", "間接法",
      "標準化死亡比", "SMR", "期待死亡数", "乳児死亡率", "新生児死亡率", "周産期死亡率", "妊産婦死亡率", "死産率",
      "死亡数", "罹患数",
    ],
  },
  {
    id: "疫学7",
    title: "相対危険と寄与危険",
    keywords: ["相対危険", "相対危険度", "罹患率比", "累積罹患率比", "オッズ比", "寄与危険", "寄与危険割合", "人口寄与危険", "人口寄与危険割合", "リスク比"],
    cardIds: ["ph-99-PM-53"],
  },
  {
    id: "疫学8",
    title: "疫学研究のデザイン",
    keywords: [
      "研究デザイン", "観察研究", "記述研究", "生態学的研究", "横断研究", "症例対照研究", "マッチング", "コホート研究",
      "前向き", "介入研究", "無作為化比較試験", "無作為割付", "二重盲検", "エビデンスレベル", "横断調査",
      "倫理的配慮",
    ],
    cardIds: ["ph-98-PM-46"],
  },
  {
    id: "疫学9",
    title: "疫学研究の質",
    keywords: [
      "偶然誤差", "系統誤差", "バイアス", "選択バイアス", "情報バイアス", "脱落", "交絡", "交絡因子", "限定", "層化",
      "多変量解析", "妥当性", "信頼性", "母集団", "標本", "標本調査", "全数調査", "悉皆調査", "無作為抽出",
      "単純無作為抽出", "系統抽出", "層化抽出", "多段抽出", "クラスター抽出",
    ],
  },
  {
    id: "疫学10",
    title: "スクリーニング検査",
    keywords: [
      "スクリーニング", "感度", "敏感度", "特異度", "偽陽性", "偽陰性", "偽陽性率", "的中度", "陽性反応的中度",
      "陰性反応的中度", "ROC曲線", "検診受診率", "精密検査受診率", "発見率", "リードタイムバイアス",
    ],
    cardIds: ["ph-97-AM-51"],
  },
  {
    id: "疫学11",
    title: "疫学調査の実際（フィールド疫学）",
    keywords: ["アウトブレイク", "疫学調査", "流行曲線", "システマティックレビュー", "感染経路", "実態調査"],
  },
  {
    id: "疫学12",
    title: "社会疫学",
    keywords: ["健康の社会的決定要因", "ハイリスクアプローチ"],
  },
];

const normalisedKeywords = new Map(LESSONS.map((lesson) => [lesson.id, lesson.keywords.map(normalise)]));
const assignedIds = new Map(LESSONS.map((lesson) => [lesson.id, new Set(lesson.cardIds)]));

/**
 * True when the card is assigned to the lesson by ID, or is in 分野 疫学 and its question or choices contain
 * any term of the lesson. Unknown lesson IDs match nothing.
 */
export function matchesLesson(card: Card, lessonId: string): boolean {
  const keywords = normalisedKeywords.get(lessonId);
  if (assignedIds.get(lessonId)?.has(card.id)) return true;
  if (!keywords || card.category !== "疫学") return false;
  const text = normalise([card.question, ...card.choices].join("\n"));
  return keywords.some((keyword) => text.includes(keyword));
}
