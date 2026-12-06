import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { cleanToInternal, internalToClean } from "@/lib/clean-urls";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    rewrite: { input: ({ url }) => cleanToInternal(url), output: ({ url }) => internalToClean(url) },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
