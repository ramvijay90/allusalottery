'use client';

import LuckyGenerator from './LuckyGenerator';
import type { LotteryCategory } from '@/lib/lotteryCategories';
import type { GamePageGeneratorContext } from './LuckyGenerator';

interface LuckyGeneratorWrapperProps {
  initialCategoryId?: string;
  presetCategory?: LotteryCategory;
  gamePageContext?: GamePageGeneratorContext;
}

export default function LuckyGeneratorWrapper({
  initialCategoryId,
  presetCategory,
  gamePageContext,
}: LuckyGeneratorWrapperProps) {
  return (
    <LuckyGenerator
      initialCategoryId={initialCategoryId}
      presetCategory={presetCategory}
      gamePageContext={gamePageContext}
    />
  );
}
