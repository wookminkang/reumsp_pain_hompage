import type { ColumnArticle } from "@/lib/columns/types";

/**
 * 칼럼 목록 상단 탭 분류 (병원 / 한방병원 / 한의원).
 * 원고마다 값을 적지 않고 타깃 키워드에서 자동으로 정한다.
 */
export const HOSPITAL_TYPES = [
  { id: "hospital", label: "병원" },
  { id: "korean-medicine-hospital", label: "한방병원" },
  { id: "korean-medicine-clinic", label: "한의원" },
] as const;

export type HospitalType = (typeof HOSPITAL_TYPES)[number]["id"];

function matchType(text: string): HospitalType | null {
  if (text.includes("한방병원")) return "korean-medicine-hospital";
  if (text.includes("한의원")) return "korean-medicine-clinic";
  if (text.includes("병원")) return "hospital";
  return null;
}

/** 키워드 → 제목 순으로 보고, 종별 표현이 없는 글(증상·치료 정보)은 병원 탭에 둔다 */
export function getHospitalType(
  column: Pick<ColumnArticle, "keyword" | "title">,
): HospitalType {
  return matchType(column.keyword) ?? matchType(column.title) ?? "hospital";
}
