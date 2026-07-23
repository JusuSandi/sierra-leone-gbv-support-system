"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { translateToKrio } from "@/lib/krio-translations";

export type AppLanguage = "en" | "kr";

type LanguageContextValue = {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
};

const STORAGE_KEY = "gbv-support-language";
const attributeNames = ["aria-label", "title", "placeholder"] as const;
const ignoredTextParents = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "SVG", "PATH", "CODE", "PRE"]);
const LanguageContext = createContext<LanguageContextValue | null>(null);
const originalText = new WeakMap<Text, string>();
const originalAttributes = new WeakMap<Element, Partial<Record<(typeof attributeNames)[number], string>>>();

function isLanguage(value: string | null): value is AppLanguage {
  return value === "en" || value === "kr";
}

function isIgnoredElement(element: Element | null) {
  return !element || Boolean(element.closest("[data-no-translate]"));
}

function shouldTranslateTextNode(node: Text) {
  const parent = node.parentElement;
  return Boolean(parent) && !ignoredTextParents.has(parent!.tagName) && !isIgnoredElement(parent);
}

function translateTextNode(node: Text) {
  if (!shouldTranslateTextNode(node)) return;

  const current = node.nodeValue ?? "";
  const saved = originalText.get(node);
  let source = saved ?? current;
  if (saved === undefined) {
    originalText.set(node, source);
  } else {
    const previousTranslation = translateToKrio(saved);
    if (current !== saved && current !== previousTranslation) {
      source = current;
      originalText.set(node, source);
    }
  }

  const translated = translateToKrio(source);
  if (node.nodeValue !== translated) node.nodeValue = translated;
}

function restoreTextNode(node: Text) {
  const source = originalText.get(node);
  if (source !== undefined && node.nodeValue !== source) node.nodeValue = source;
}

function translateAttributes(element: Element) {
  if (isIgnoredElement(element)) return;

  for (const name of attributeNames) {
    const current = element.getAttribute(name);
    if (!current) continue;

    const saved = originalAttributes.get(element) ?? {};
    const savedSource = saved[name];
    let source = savedSource ?? current;
    if (!savedSource) {
      saved[name] = source;
      originalAttributes.set(element, saved);
    } else {
      const previousTranslation = translateToKrio(savedSource);
      if (current !== savedSource && current !== previousTranslation) {
        source = current;
        saved[name] = source;
      }
    }

    const translated = translateToKrio(source);
    if (current !== translated) element.setAttribute(name, translated);
  }
}

function restoreAttributes(element: Element) {
  const saved = originalAttributes.get(element);
  if (!saved) return;

  for (const name of attributeNames) {
    const source = saved[name];
    if (source !== undefined && element.getAttribute(name) !== source) {
      element.setAttribute(name, source);
    }
  }
}

function walkPage(root: ParentNode, visitor: (node: Text) => void, attrVisitor: (element: Element) => void) {
  if (root instanceof Element) attrVisitor(root);

  const textWalker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let textNode = textWalker.nextNode();
  while (textNode) {
    visitor(textNode as Text);
    textNode = textWalker.nextNode();
  }

  const elementWalker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
  let elementNode = elementWalker.nextNode();
  while (elementNode) {
    attrVisitor(elementNode as Element);
    elementNode = elementWalker.nextNode();
  }
}

function applyPageLanguage(language: AppLanguage) {
  const root = document.body;
  if (!root) return;

  document.documentElement.lang = language === "kr" ? "kri" : "en";

  if (language === "kr") {
    walkPage(root, translateTextNode, translateAttributes);
    return;
  }

  walkPage(root, restoreTextNode, restoreAttributes);
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    if (typeof window === "undefined") return "en";
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return isLanguage(saved) ? saved : "en";
  });

  const setLanguage = useCallback((nextLanguage: AppLanguage) => {
    setLanguageState(nextLanguage);
    window.localStorage.setItem(STORAGE_KEY, nextLanguage);
  }, []);

  useEffect(() => {
    let frame = 0;
    const translateSoon = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = 0;
        applyPageLanguage(language);
      });
    };

    translateSoon();

    const observer = new MutationObserver(() => {
      if (language === "kr") translateSoon();
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...attributeNames],
    });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [language]);

  const value = useMemo(() => ({ language, setLanguage }), [language, setLanguage]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider.");
  return context;
}
