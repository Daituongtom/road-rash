import './style.css';
import { Game } from './game/Game';

function bootstrap(): void {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  const uiRoot = document.getElementById('ui-root') as HTMLElement | null;
  const touchRoot = document.getElementById('touch-root') as HTMLElement | null;
  const appRoot = document.getElementById('app') as HTMLElement | null;

  if (!canvas || !uiRoot) {
    throw new Error('Missing required #game-canvas or #ui-root elements');
  }

  const game = new Game(canvas, uiRoot, touchRoot, appRoot);
  game.start();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
