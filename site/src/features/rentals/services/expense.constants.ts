import { ExpenseCategory } from '@common';

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  [ExpenseCategory.FUEL]: 'Паливо',
  [ExpenseCategory.MAINTENANCE]: 'ТО',
  [ExpenseCategory.INSURANCE]: 'Страхування',
  [ExpenseCategory.OTHER]: 'Інше',
};

export const EXPENSE_CATEGORY_OPTIONS = (Object.values(ExpenseCategory) as ExpenseCategory[]).map(
  (value) => ({ value, label: EXPENSE_CATEGORY_LABELS[value] }),
);
