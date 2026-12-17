"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { HOSPITAL_TYPES, type HospitalType } from "@/lib/columns/hospital-type";

const TABS = [{ id: "all", label: "전체" }, ...HOSPITAL_TYPES] as const;
type TabId = (typeof TABS)[number]["id"];

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function readTab(): TabId {
  const hash = window.location.hash.slice(1);
  return TABS.find((tab) => tab.id === hash)?.id ?? "all";
}

function selectTab(id: TabId) {
  const { pathname, search } = window.location;
  window.history.replaceState(
    window.history.state,
    "",
    `${pathname}${search}${id === "all" ? "" : `#${id}`}`,
  );
  // replaceState는 hashchange를 발생시키지 않으므로 직접 알린다
  window.dispatchEvent(new Event("hashchange"));
}

/**
 * 칼럼 목록 분류 탭.
 * 모든 카드를 HTML에 렌더링해 두고 숨기기만 한다 — 크롤러는 탭과 무관하게 전체 링크를 본다.
 * 탭 상태는 URL 해시(#korean-medicine-hospital 등)로 공유할 수 있다.
 */
export default function ColumnTabs({
  items,
}: {
  items: { slug: string; type: HospitalType; card: ReactNode }[];
}) {
  const active = useSyncExternalStore<TabId>(subscribe, readTab, () => "all");

  return (
    <>
      <div
        role="group"
        aria-label="칼럼 분류"
        className="mt-7 flex flex-wrap gap-2"
      >
        {TABS.map((tab) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={selected}
              onClick={() => selectTab(tab.id)}
              className={`min-h-11 rounded-full border px-4 text-[15px] font-semibold transition-colors ${
                selected
                  ? "border-navy bg-navy text-white"
                  : "border-line bg-white text-ink/70 hover:border-navy hover:text-navy"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <ul className="mt-7 flex flex-col gap-4">
        {items.map((item) => (
          <li
            key={item.slug}
            hidden={active !== "all" && item.type !== active}
          >
            {item.card}
          </li>
        ))}
      </ul>
    </>
  );
}
