import { queryOptions } from "@tanstack/react-query";
import { obtenerCatalogo } from "./notion.functions";
export const catalogoQuery = () => queryOptions({ queryKey: ["catalogo-notion"], queryFn: () => obtenerCatalogo(), staleTime: 60000, retry: false, refetchOnWindowFocus: false });
