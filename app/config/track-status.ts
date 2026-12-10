/** Клиентские этапы. Внутренний статус CRM маппится сюда, детали остаются в подписи. */
export const CLIENT_STAGES = [
  { id: 'accepted', label: 'Заявка' },
  { id: 'diag', label: 'Диагностика' },
  { id: 'agree', label: 'Согласование' },
  { id: 'repair', label: 'Ремонт' },
  { id: 'done', label: 'Выдача' },
] as const

export type ClientStageId = (typeof CLIENT_STAGES)[number]['id']

const CRM_TO_STAGE: Record<string, ClientStageId> = {
  new: 'accepted',
  accepted: 'accepted',
  diagnosis: 'diag',
  diag: 'diag',
  repair: 'repair',
  in_progress: 'repair',
  waiting_parts: 'repair',
  ready: 'done',
  issued: 'done',
  done: 'done',
  closed: 'done',
}

const FINISHED = new Set(['ready', 'issued', 'done', 'closed', 'refused', 'cancelled'])

const CRM_DETAIL: Record<string, string> = {
  new: 'Заявка зарегистрирована',
  accepted: 'Техника принята',
  diag: 'Идёт диагностика',
  diagnosis: 'Идёт диагностика',
  repair: 'В ремонте',
  in_progress: 'В ремонте',
  waiting_parts: 'Ожидаем запчасть',
  ready: 'Можно забрать',
  issued: 'Выдано',
  closed: 'Выполнено',
  refused: 'Отказ от ремонта',
  cancelled: 'Отказ от ремонта',
}

export function clientStageId(status?: string | null, approval?: string | null): ClientStageId {
  const raw = String(status || '')
  if (approval === 'pending' && !FINISHED.has(raw)) return 'agree'
  return CRM_TO_STAGE[raw] || 'accepted'
}

export function clientStageIndex(status?: string | null, approval?: string | null) {
  const id = clientStageId(status, approval)
  return CLIENT_STAGES.findIndex((step) => step.id === id)
}

export function clientStageLabel(status?: string | null, approval?: string | null) {
  if (status === 'refused' || status === 'cancelled') return 'Отказ'
  const id = clientStageId(status, approval)
  return CLIENT_STAGES.find((step) => step.id === id)?.label || 'Заявка'
}

export function clientStatusDetail(status?: string | null, approval?: string | null) {
  if (approval === 'pending' && !FINISHED.has(String(status || ''))) return 'Нужно согласование'
  return CRM_DETAIL[String(status || '')] || ''
}

export function clientStatusHint(status?: string | null, approval?: string | null) {
  if (approval === 'pending' && !FINISHED.has(String(status || ''))) {
    return 'Сообщим, что нашли, и согласуем стоимость. К ремонту приступим после вашего согласия.'
  }
  const hints: Record<string, string> = {
    new: 'Заявка зарегистрирована. Свяжемся, чтобы уточнить детали.',
    accepted: 'Техника принята. Следующий этап — диагностика.',
    diag: 'Мастер проводит диагностику. Стоимость согласуем до ремонта.',
    diagnosis: 'Мастер проводит диагностику. Стоимость согласуем до ремонта.',
    repair: 'Ремонт выполняется. Если понадобятся дополнительные работы, согласуем их отдельно.',
    in_progress: 'Ремонт выполняется. Если понадобятся дополнительные работы, согласуем их отдельно.',
    waiting_parts: 'Ожидаем запчасть. Срок обновится после подтверждения поставки.',
    ready: 'Устройство готово. Можно забрать или договориться о доставке.',
    issued: 'Техника выдана. Спасибо, что выбрали REVIVE.',
    closed: 'Заявка закрыта.',
    refused: 'По этой заявке ремонт не выполнялся.',
  }
  return hints[String(status || '')] || 'Статус обновляет мастер.'
}
