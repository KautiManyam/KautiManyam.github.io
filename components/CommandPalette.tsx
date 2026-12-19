"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";

export type Command = {
  id: string;
  title: string;
  category: string;
  keywords?: string;
  run: () => void;
};

export function CommandPalette({ commands }: { commands: Command[] }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const term = query.trim().toLowerCase();
  const matches = commands.filter(command => `${command.title} ${command.category} ${command.keywords ?? ""}`.toLowerCase().includes(term));
  const current = Math.min(selected, Math.max(matches.length - 1, 0));

  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => { list.current?.querySelector("[aria-selected=true]")?.scrollIntoView({block:"nearest"}); }, [current]);

  return <div className="command-palette">
    <div className="command-search"><Search size={20}/><input ref={input} autoFocus aria-label="Search projects, skills and actions" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="command-results" aria-activedescendant={matches[current] ? `command-${matches[current].id}` : undefined} placeholder="Search projects, skills, actions…" value={query} onChange={event=>{setQuery(event.target.value);setSelected(0)}} onKeyDown={event=>{
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        setSelected(Math.max(0,Math.min(matches.length-1,current+(event.key==="ArrowDown"?1:-1))));
      } else if(event.key==="Enter" && matches[current]) {event.preventDefault();matches[current].run();}
    }}/><kbd>Esc</kbd></div>
    <div className="command-results" id="command-results" role="listbox" ref={list} aria-label="Search results">
      {matches.map((command,i)=><button key={command.id} id={`command-${command.id}`} role="option" aria-selected={current===i} onMouseMove={()=>setSelected(i)} onClick={command.run} tabIndex={-1}><span>{command.title}<small>{command.category}</small></span><ArrowUpRight size={15}/></button>)}
      {!matches.length && <p className="no-results">No matching results.</p>}
    </div>
    <div className="command-footer"><span><kbd>↑</kbd> <kbd>↓</kbd> Navigate</span><span><kbd>↵</kbd> Open</span></div>
  </div>;
}
