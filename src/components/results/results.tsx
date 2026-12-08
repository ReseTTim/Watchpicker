"use client"

import { useRouter } from "next/navigation"

import type { Title } from "@/lib/types";

export default function Results ({ list, t }: { 
  list: Title[], 
  t : Title|null;
 }) {
  const router = useRouter();

  const alts:Title[] = t ? list.filter((x) => x.id !== t.id) : list;

  const handleClick = (t:Title) => {
    if (t === null) return;

    router.push(`?id=${t.id}`);
  }

  return (
    <div className="alts">
      <h3>Also on your services</h3>
      <div className="alt-row">
        {alts.map((t) => (
          <button key={t.id} className="alt" onClick={() => handleClick(t)}>
            {t.poster ? <img src={t.poster} alt="" /> : <img alt="" />}
            <span>{t.title}</span>
          </button>
        ))}
      </div>
    </div>
  )
}