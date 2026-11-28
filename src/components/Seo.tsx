import { useContext, useEffect } from "react";
import { ServerRenderContext } from "../utils/renderContext";
import { seoHeadHtml, type SeoProps } from "../utils/seoHead";

export function Seo(props: SeoProps) {
  const serverState = useContext(ServerRenderContext);
  if (serverState) serverState.seo = props;
  const head = seoHeadHtml(props);

  useEffect(() => {
    document.head.querySelectorAll("[data-seo]").forEach((node) => node.remove());
    document.head.insertAdjacentHTML("beforeend", head);
  }, [head]);

  return null;
}
