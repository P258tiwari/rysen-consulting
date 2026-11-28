import { StrictMode } from "react";
import { prerender } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import App from "./App";
import { seoHeadHtml } from "./utils/seoHead";
import { InitialDataContext, ServerRenderContext, type InitialData, type ServerRenderState } from "./utils/renderContext";

export { sanitizeArticleHtml } from "./utils/sanitizeHtml";

/** Renders one public URL to HTML. `prerender` waits for lazy pages, so the output is complete. */
export async function render(url: string, data: InitialData) {
  const state: ServerRenderState = {};
  const { prelude } = await prerender(
    <StrictMode>
      <InitialDataContext.Provider value={data}>
        <ServerRenderContext.Provider value={state}>
          <StaticRouter location={url}>
            <App />
          </StaticRouter>
        </ServerRenderContext.Provider>
      </InitialDataContext.Provider>
    </StrictMode>,
    { onError: (error) => console.error("SSR render error:", error) },
  );
  const html = await new Response(prelude).text();
  return { html, head: state.seo ? seoHeadHtml(state.seo) : "", status: state.seo?.notFound ? 404 : 200 };
}
