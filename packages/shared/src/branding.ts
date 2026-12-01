/**
 * Zynt.OS — marca e endereços centrais.
 *
 * Zynt.OS é baseado no Craft Agents (Apache 2.0). Este arquivo foi alterado
 * pela Zyntos: nome, logo e endereços da Zyntos; nenhum serviço do Craft é usado.
 */

export const PRODUCT_NAME = 'Zynt.OS';
export const PRODUCT_ATTRIBUTION = 'Zynt.OS, baseado no Craft Agents (Apache 2.0)';
export const ZYNTOS_SITE_URL = 'https://zyntos.com';
/** Ajuda do produto. Página ainda a publicar pela Zyntos. */
export const ZYNT_OS_DOCS_URL = 'https://zyntos.com/zynt-os/ajuda';
/** Modelo padrão de uma conexão OpenRouter nova (o recomendado para o Diagnóstico). */
export const ZYNTOS_OPENROUTER_DEFAULT_MODEL = 'pi/anthropic/claude-sonnet-5.5';

/** Servidor de créditos grátis (desligado até medir o custo real). */
export const ZYNTOS_CREDITS_URL = 'https://creditos.zyntos.com';

/** Logo em texto, usado nas páginas de retorno do login (OAuth). */
export const CRAFT_LOGO = [
  '███████ ██    ██ ███    ██ ████████     ██████  ███████',
  '   ███   ██  ██  ████   ██    ██       ██    ██ ██     ',
  '  ███     ████   ██ ██  ██    ██       ██    ██ ███████',
  ' ███       ██    ██  ██ ██    ██       ██    ██      ██',
  '███████    ██    ██   ████    ██    ██  ██████  ███████',
] as const;

/** Logo as a single string for HTML templates */
export const CRAFT_LOGO_HTML = CRAFT_LOGO.map((line) => line.trimEnd()).join('\n');

/**
 * Visualizador de sessões compartilhadas. Vazio: o compartilhamento usava o
 * servidor do Craft e está desligado no Zynt.OS.
 */
export const VIEWER_URL = '';
