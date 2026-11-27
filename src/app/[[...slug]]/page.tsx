import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MirroredPage from "@/components/MirroredPage";
import {
  getAllPagePaths,
  getPageByPath,
  normalizePath,
} from "@/lib/pages";

type Params = { slug?: string[] };

// Pages are large Elementor HTML snapshots; generate known paths at build time.
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  const paths = getAllPagePaths().filter((p) => p !== "/404/");
  if (!paths.length) {
    return [{ slug: undefined }];
  }
  return paths.map((p) => {
    if (p === "/") return { slug: undefined };
    const parts = p.replace(/^\/|\/$/g, "").split("/").filter(Boolean);
    return { slug: parts };
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pathname = slug?.length ? `/${slug.join("/")}/` : "/";
  const page = getPageByPath(normalizePath(pathname));
  if (!page) return { title: "Auregon" };
  return {
    title: page.title,
    description: page.description || undefined,
  };
}

export default async function Page({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const pathname = slug?.length ? `/${slug.join("/")}/` : "/";
  const page = getPageByPath(normalizePath(pathname));

  if (!page) {
    const alt = getPageByPath(pathname.replace(/\/$/, "") || "/");
    if (!alt) notFound();
    return <MirroredPage page={alt} />;
  }

  return <MirroredPage page={page} />;
}
