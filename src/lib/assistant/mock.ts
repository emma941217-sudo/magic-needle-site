import 'server-only';
import type { Lang } from '@/i18n/config';

/**
 * Used while no ANTHROPIC_API_KEY is set and MOCK_BACKEND is not "false". It never pretends to be the real assistant:
 * the text says it is a preview and only points to pages.
 */
export function mockReply(lang: Lang): string {
  const L = `/${lang}`;
  if (lang === 'zh') return `这是 AI 助理的预览模式，还没有连接真实的 AI 服务，所以我暂时不能回答具体问题。\n您可以先看看这些页面：\n- [服务与价格](${L}/services)\n- [在线预约](${L}/book)\n- [联系我们](${L}/contact)`;
  if (lang === 'es') return `Esta es una vista previa del asistente de IA. Todavía no está conectado a un servicio real, así que por ahora no puedo responder preguntas concretas.\nPuede empezar por estas páginas:\n- [Servicios y precios](${L}/services)\n- [Reservar en línea](${L}/book)\n- [Contacto](${L}/contact)`;
  return `This is a preview of the AI assistant. It is not connected to a real AI service yet, so I can't answer specific questions for now.\nYou can start with these pages:\n- [Services & pricing](${L}/services)\n- [Book online](${L}/book)\n- [Contact](${L}/contact)`;
}
