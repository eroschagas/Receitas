"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import type {
  RecipeSearchResult,
  RecipeSuggestion,
} from "@/domain/recipe-search";
import { Button } from "./ui/Button";
import { Icon } from "./ui/Icon";
import { TextField } from "./ui/TextField";
import styles from "./RecipeAutocomplete.module.scss";
import { RecipeSearchResults, type SearchStatus } from "./RecipeSearchResults";

export const RecipeAutocomplete = () => {
  const id = useId();
  const listId = `${id}-suggestions`;
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<RecipeSuggestion[]>([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const term = query.trim();
  const showDropdown = isOpen && term.length >= 2;

  useEffect(() => {
    if (term.length < 2) return;
    let ignore = false;
    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/receitas/sugestoes?${new URLSearchParams({ q: term })}`,
          { signal: controller.signal, cache: "no-store" },
        );
        if (!response.ok) throw new Error("Suggestions unavailable");
        const result: RecipeSearchResult = await response.json();
        if (!ignore) {
          setSuggestions(result.suggestions);
          setTotal(result.total);
          setStatus("success");
        }
      } catch {
        if (!ignore) setStatus("error");
      }
    }, 250);

    return () => {
      ignore = true;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [term]);

  useEffect(() => {
    if (showDropdown && activeIndex >= 0)
      document
        .getElementById(`${id}-option-${activeIndex}`)
        ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, id, showDropdown]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (
      (event.key === "ArrowDown" || event.key === "ArrowUp") &&
      suggestions.length
    ) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((previous) =>
        event.key === "ArrowDown"
          ? (previous + 1) % suggestions.length
          : previous <= 0
            ? suggestions.length - 1
            : previous - 1,
      );
    }
  };

  const changeQuery = (value: string) => {
    setQuery(value);
    setIsOpen(true);
    if (value.trim() === term) return;
    setSuggestions([]);
    setTotal(0);
    setActiveIndex(-1);
    setStatus(value.trim().length >= 2 ? "loading" : "idle");
  };

  const finishSearchInteraction = () => {
    setIsOpen(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
  };

  return (
    <div
      className={styles.autocomplete}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
          setActiveIndex(-1);
        }
      }}
    >
      <form
        action="/receitas"
        role="search"
        aria-label="Buscar receitas no caderno"
        onSubmit={(event) => {
          event.preventDefault();
          finishSearchInteraction();
          router.push(
            `/receitas${term ? `?${new URLSearchParams({ q: term })}` : ""}`,
          );
        }}
      >
        <TextField
          density="compact"
          id={`${id}-input`}
          label="Buscar receitas por nome ou ingrediente"
          hideLabel
          inputRef={inputRef}
          name="q"
          type="search"
          enterKeyHint="search"
          role="combobox"
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-expanded={showDropdown}
          aria-controls={showDropdown ? listId : undefined}
          aria-activedescendant={
            showDropdown && activeIndex >= 0
              ? `${id}-option-${activeIndex}`
              : undefined
          }
          autoComplete="off"
          maxLength={150}
          placeholder="Nome ou ingrediente"
          value={query}
          onChange={(event) => changeQuery(event.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          leading={<Icon name="search" size={19} />}
          trailing={
            <>
              {query && (
                <Button
                  type="button"
                  size="small"
                  variant="ghost"
                  iconOnly
                  aria-label="Limpar busca"
                  onClick={() => {
                    changeQuery("");
                    setIsOpen(false);
                    inputRef.current?.focus();
                  }}
                >
                  <Icon name="close" size={16} />
                </Button>
              )}
              <Button
                type="submit"
                size="compact"
                shape="circle"
                variant="ghost"
                iconOnly
                aria-label="Buscar receitas"
              >
                <Icon name="arrowRight" size={18} />
              </Button>
            </>
          }
        />
      </form>
      <span className="sr-only" role="status" aria-live="polite">
        {status === "success"
          ? `${total} ${total === 1 ? "receita encontrada" : "receitas encontradas"}.`
          : status === "error"
            ? "Sugestões indisponíveis. Você ainda pode enviar a busca."
            : ""}
      </span>
      {showDropdown && (
        <RecipeSearchResults
          id={id}
          query={term}
          suggestions={suggestions}
          total={total}
          status={status}
          activeIndex={activeIndex}
          onActiveChange={setActiveIndex}
          onSelect={finishSearchInteraction}
        />
      )}
    </div>
  );
};
