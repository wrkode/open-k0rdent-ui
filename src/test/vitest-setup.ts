import '@testing-library/jest-dom';
import ResizeObserver from 'resize-observer-polyfill';
import { vi } from 'vitest';

global.ResizeObserver = ResizeObserver;
window.HTMLElement.prototype.scrollIntoView = vi.fn();
window.HTMLElement.prototype.hasPointerCapture = vi.fn();
window.HTMLElement.prototype.releasePointerCapture = vi.fn();
