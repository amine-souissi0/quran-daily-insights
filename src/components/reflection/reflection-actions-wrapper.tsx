"use client";

import { ReflectionActions } from "@/components/reflection/reflection-actions";
import { useLocale } from "@/components/layout/locale-provider";

interface ReflectionActionsWrapperProps {
  reflectionId: string;
  slug: string;
  isAuthenticated: boolean;
  initialBookmarked?: boolean;
  initialNote?: string;
}

export function ReflectionActionsWrapper(props: ReflectionActionsWrapperProps) {
  const { locale } = useLocale();
  return <ReflectionActions {...props} locale={locale} />;
}
