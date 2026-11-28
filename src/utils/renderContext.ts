import { createContext, useContext } from "react";
import type { CaseStudy } from "../data/content";
import type { ResourceArticle } from "./resourceStore";

// Published content the server embeds in the page so the first render matches the server HTML.
export type InitialData = { blogs?: ResourceArticle[]; caseStudies?: CaseStudy[] };

export const InitialDataContext = createContext<InitialData>({});
export const useInitialData = () => useContext(InitialDataContext);

// Server only: pages write their SEO settings here while rendering. In the browser it stays null.
export type ServerRenderState = { seo?: import("./seoHead").SeoProps };
export const ServerRenderContext = createContext<ServerRenderState | null>(null);

// One canonical origin for both server and browser, so canonical URLs and share links match.
export const SITE_URL = String(import.meta.env.VITE_SITE_URL || "https://www.rysenconsulting.com").replace(/\/$/, "");

export const caseStudyPath = (study: CaseStudy) => `/case-studies/${study.slug || study.id}`;
