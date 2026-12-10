import { mkdir, writeFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { rateLimitHit } from '../utils/rateLimit'

const MAX_SIZE = 8 * 1024 * 1024
const MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
}

function hasValidSignature(data: Buffer, type: string) {
  if (type === 'image/jpeg') return data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))
  if (type === 'image/png') return data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  if (type === 'image/webp') return data.subarray(0, 4).toString() === 'RIFF' && data.subarray(8, 12).toString() === 'WEBP'
  return false
}

export default defineEventHandler(async (event) => {
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const limited = rateLimitHit(`uploads:${ip}`, 5, 10 * 60 * 1000)
  if (!limited.ok) {
    throw createError({ statusCode: 429, statusMessage: 'Слишком много загрузок. Попробуйте позже.' })
  }

  const parts = await readMultipartFormData(event)
  const photo = parts?.find((part) => part.name === 'photo')

  if (!photo?.data?.length) {
    throw createError({ statusCode: 400, statusMessage: 'Фото не найдено' })
  }
  if (!MIME_EXTENSIONS[photo.type || '']) {
    throw createError({ statusCode: 415, statusMessage: 'Поддерживаются JPG, PNG и WebP' })
  }
  if (!hasValidSignature(photo.data, photo.type || '')) {
    throw createError({ statusCode: 415, statusMessage: 'Файл не является корректным изображением' })
  }
  if (photo.data.length > MAX_SIZE) {
    throw createError({ statusCode: 413, statusMessage: 'Размер фото не должен превышать 8 МБ' })
  }

  const extension = MIME_EXTENSIONS[photo.type || ''] || extname(photo.filename || '').toLowerCase()
  const filename = `${randomUUID()}${extension}`
  const directory = process.env.UPLOADS_DIR || join(process.cwd(), 'public', 'uploads')
  await mkdir(directory, { recursive: true })
  await writeFile(join(directory, filename), photo.data)

  const requestUrl = getRequestURL(event)
  return { url: `${requestUrl.origin}/uploads/${filename}` }
})