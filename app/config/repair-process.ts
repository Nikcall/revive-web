/** Клиентская цепочка. Согласование нельзя пропускать: сначала диагностика, потом согласие, потом ремонт. */
export const REPAIR_PROCESS_STEPS = ['Заявка', 'Диагностика', 'Согласование', 'Ремонт', 'Выдача'] as const

export const REPAIR_PROCESS_LINE = REPAIR_PROCESS_STEPS.join(' → ')
