import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LessonPlayer from "@/components/LessonPlayer";
import { LESSONS, lessonBySlug } from "@/content/lessons";
import { MODULES } from "@/content/modules";

export function generateStaticParams() {
  return LESSONS.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const lesson = lessonBySlug(slug);
  return lesson ? { title: lesson.title, description: lesson.summary } : {};
}

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = lessonBySlug(slug);
  if (!lesson) notFound();
  const mod = MODULES.find((m) => m.id === lesson.module)!;
  const index = LESSONS.findIndex((l) => l.slug === slug);
  const pick = (l?: { slug: string; title: string }) => (l ? { slug: l.slug, title: l.title } : null);
  return (
    <LessonPlayer
      lesson={lesson}
      moduleTitle={mod.title}
      moduleNumber={mod.number}
      lessonIndex={index}
      lessonCount={LESSONS.length}
      prev={pick(LESSONS[index - 1])}
      next={pick(LESSONS[index + 1])}
    />
  );
}
