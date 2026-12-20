import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PracticeRunner from "@/components/PracticeRunner";
import { PRACTICE } from "@/content/practice";
import { LESSONS } from "@/content/lessons";

export function generateStaticParams() {
  return PRACTICE.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const item = PRACTICE.find((p) => p.id === id);
  return item ? { title: item.title, description: item.blurb } : {};
}

export default async function PracticeItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = PRACTICE.find((p) => p.id === id);
  if (!item) notFound();
  const lesson = LESSONS.find((l) => l.slug === item.lesson);
  return <PracticeRunner item={item} lessonTitle={lesson?.title ?? ""} lessonSlug={item.lesson} />;
}
