/**
 * Movimento reduzido: só a preferência do sistema (prefers-reduced-motion).
 * O botão "Reduzir movimento" do Footer saiu em 2026-12-02 (pedido da usuária): a escolha ficava
 * salva para sempre no navegador e desligava vídeos e animações sem a pessoa perceber.
 * `html[data-motion="reduced"]` segue suportado no CSS/JS, mas nada mais o liga.
 */
export const MOTION_STORAGE_KEY = 'nodo-motion';

/** Script inline: apaga a preferência antiga de quem tinha ativado o botão. */
export const motionPreferenceScript = `try{localStorage.removeItem('${MOTION_STORAGE_KEY}')}catch(e){}`;
