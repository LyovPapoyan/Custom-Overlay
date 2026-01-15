import { ComponentRef, TemplateRef, Type } from '@angular/core';

/**
 * Опции для позиционирования и отрисовки оверлея
 */
export interface LayoutOptions {
  /** X координата для позиционирования */
  coordHorizontal?: number;
  /** Y координата для позиционирования */
  coordVertical?: number;
  /** Ширина оверлея */
  width?: number | string;
  /** Высота оверлея */
  height?: number | string;
  /** Закрывать при клике вне элемента */
  closeOnBackdropClick?: boolean;
  /** Показывать фон (backdrop) */
  showBackdrop?: boolean;
  /** Z-index для оверлея */
  zIndex?: number;
  /** CSS классы для дополнительного стилизования */
  cssClass?: string | string[];
  /** Позиционирование относительно элемента */
  position?: 'absolute' | 'fixed' | 'relative';
  /** Выравнивание по горизонтали */
  horizontalAlign?: 'left' | 'center' | 'right';
  /** Выравнивание по вертикали */
  verticalAlign?: 'top' | 'center' | 'bottom';
}

/**
 * Опции для передачи в компонент при его создании
 */
export type ComponentOptions<T> = {
  [P in keyof T]?: T[P];
};

/**
 * Опции для передачи данных в шаблон
 */
export type TemplateOptions<T> = T;

/**
 * Типы оверлеев
 */
export type OverlayType = 'template' | 'component';

/**
 * Запись в стеке оверлеев
 */
export interface OverlayEntry<T = any> {
  /** Уникальный идентификатор оверлея */
  id: string;
  /** Тип оверлея */
  type: OverlayType;
  /** Ссылка на шаблон (если type === 'template') */
  templateRef?: TemplateRef<any>;
  /** Тип компонента (если type === 'component') */
  componentType?: Type<T>;
  /** Опции компонента */
  componentOptions?: ComponentOptions<T>;
  /** Опции шаблона */
  templateOptions?: TemplateOptions<T>;
  /** Опции позиционирования */
  layoutOptions: LayoutOptions;
  /** Ссылка на созданный компонент */
  componentRef?: ComponentRef<T>;
  /** Ссылка на созданное embedded view */
  embeddedViewRef?: any;
  /** Функция обратного вызова при закрытии */
  onClose?: () => void;
}
