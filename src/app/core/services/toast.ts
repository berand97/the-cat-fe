import { Injectable, signal } from '@angular/core';
import { Toast, ToastType } from '../models/common.model';
import { TOAST_CONFIG } from '../constants/app.constants';

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private readonly _toasts = signal<Toast[]>([]);
  
  readonly toasts = this._toasts.asReadonly();

  show(message: string, type: ToastType = 'info', duration?: number): string {
    const id = this.generateId();
    const toast: Toast = {
      id,
      message,
      type,
      duration: duration ?? this.getDefaultDuration(type)
    };

    this._toasts.update(toasts => [...toasts, toast]);

    if (toast.duration && toast.duration > 0) {
      setTimeout(() => {
        this.remove(id);
      }, toast.duration);
    }

    return id;
  }

  success(message: string, duration?: number): string {
    return this.show(message, 'success', duration ?? TOAST_CONFIG.SUCCESS_DURATION);
  }

  error(message: string, duration?: number): string {
    return this.show(message, 'error', duration ?? TOAST_CONFIG.ERROR_DURATION);
  }

  info(message: string, duration?: number): string {
    return this.show(message, 'info', duration);
  }

  warning(message: string, duration?: number): string {
    return this.show(message, 'warning', duration);
  }

  remove(id: string): void {
    this._toasts.update(toasts => toasts.filter(toast => toast.id !== id));
  }

  clear(): void {
    this._toasts.set([]);
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  private getDefaultDuration(type: ToastType): number {
    switch (type) {
      case 'success':
        return TOAST_CONFIG.SUCCESS_DURATION;
      case 'error':
        return TOAST_CONFIG.ERROR_DURATION;
      default:
        return TOAST_CONFIG.DEFAULT_DURATION;
    }
  }
}