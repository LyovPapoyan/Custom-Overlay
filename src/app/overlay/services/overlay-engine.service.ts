import { Injectable, TemplateRef, Type, ViewContainerRef } from '@angular/core';
import { Subject } from 'rxjs';
import { ComponentOptions, LayoutOptions, OverlayEntry, TemplateOptions } from '../interfaces/overlay-options';

//Сервис для управления стеком оверлеев (LIFO)
//для размещения компонентов и шаблонов поверх основного контента
@Injectable({
  providedIn: 'root',
})
export class OverlayEngineService {
  private overlayStack: OverlayEntry[] = [];
  private viewContainerRef: ViewContainerRef | null = null;
  private nextId = 0;
  private stackChangeSubject = new Subject<OverlayEntry[]>();
  public stackChange$ = this.stackChangeSubject.asObservable();

  //Генерация уникального идентификатора для следующего оверлея
  private generateId(): string {
    return `overlay-${this.nextId++}`;
  }

  initialize(containerRef: ViewContainerRef): void {
    this.viewContainerRef = containerRef;
  }

  placeElement<T = unknown>(
    templateOrComponent: TemplateRef<Record<string, unknown>> | Type<T>,
    options?: TemplateOptions<T> | ComponentOptions<T>,
    layoutOptions?: LayoutOptions
  ): string {
    // Проверка типа: TemplateRef имеет свойство createEmbeddedView
    const isTemplateRef =
      templateOrComponent instanceof TemplateRef ||
      typeof (templateOrComponent as unknown as TemplateRef<Record<string, unknown>>).createEmbeddedView === 'function';

    if (isTemplateRef) {
      return this.placeTemplate(
        templateOrComponent as TemplateRef<Record<string, unknown>>,
        options as TemplateOptions<T>,
        layoutOptions
      );
    } else {
      return this.placeComponent(templateOrComponent as Type<T>, options as ComponentOptions<T>, layoutOptions);
    }
  }

  //Размещение элемента на основе TemplateRef
  private placeTemplate(
    templateRef: TemplateRef<Record<string, unknown>>,
    templateOptions?: TemplateOptions<unknown>,
    layoutOptions?: LayoutOptions
  ): string {
    if (!this.viewContainerRef) {
      throw new Error('OverlayEngineService не инициализирован. Вызовите initialize() перед использованием.');
    }

    const id = this.generateId();
    const entry: OverlayEntry = {
      id,
      type: 'template',
      templateRef,
      templateOptions: templateOptions || {},
      layoutOptions: {
        closeOnBackdropClick: true,
        showBackdrop: true,
        zIndex: 1000 + this.overlayStack.length,
        position: 'fixed',
        horizontalAlign: 'center',
        verticalAlign: 'center',
        ...layoutOptions,
      },
    };

    this.overlayStack.push(entry);
    this.renderOverlay(entry);
    this.notifyStackChange();

    return id;
  }

  //Размещение компонента
  private placeComponent<T = unknown>(
    componentType: Type<T>,
    componentOptions?: ComponentOptions<T>,
    layoutOptions?: Partial<LayoutOptions>
  ): string {
    if (!this.viewContainerRef) {
      throw new Error('OverlayEngineService не инициализирован. Вызовите initialize() перед использованием.');
    }
    const id = this.generateId();
    const entry: OverlayEntry<T> = {
      id,
      type: 'component',
      componentType,
      componentOptions: componentOptions || {},
      layoutOptions: {
        closeOnBackdropClick: true,
        showBackdrop: true,
        zIndex: 1000 + this.overlayStack.length,
        position: 'fixed',
        horizontalAlign: 'center',
        verticalAlign: 'center',
        ...layoutOptions,
      },
    };

    this.overlayStack.push(entry);
    this.renderOverlay(entry);
    this.notifyStackChange();

    return id;
  }

  //Уведомление об изменении стека
  private notifyStackChange(): void {
    this.stackChangeSubject.next([...this.overlayStack]);
  }

  //Рендеринг оверлея
  private renderOverlay(entry: OverlayEntry): void {
    if (!this.viewContainerRef) {
      return;
    }

    if (entry.type === 'template' && entry.templateRef) {
      const embeddedView = this.viewContainerRef.createEmbeddedView(entry.templateRef, entry.templateOptions);
      entry.embeddedViewRef = embeddedView;

      // Применяем стили позиционирования к корневому элементу
      if (embeddedView.rootNodes && embeddedView.rootNodes.length > 0) {
        const rootElement = embeddedView.rootNodes[0] as HTMLElement;
        if (rootElement && rootElement.style) {
          this.applyLayoutStyles(rootElement, entry.layoutOptions);
          rootElement.setAttribute('data-overlay-id', entry.id);
        }
      }

      embeddedView.detectChanges();
    } else if (entry.type === 'component' && entry.componentType) {
      const componentRef = this.viewContainerRef.createComponent(entry.componentType);

      // Передача опций в компонент
      if (entry.componentOptions) {
        Object.keys(entry.componentOptions).forEach((key) => {
          (componentRef.instance as Record<string, unknown>)[key] = entry.componentOptions?.[key];
        });
      }

      entry.componentRef = componentRef;

      // Применяем стили позиционирования к host элементу компонента
      if (componentRef.location) {
        const hostElement = componentRef.location.nativeElement as HTMLElement;
        this.applyLayoutStyles(hostElement, entry.layoutOptions);
        hostElement.setAttribute('data-overlay-id', entry.id);
      }

      componentRef.changeDetectorRef.detectChanges();
    }
  }

  //Применение стилей позиционирования к элементу
  private applyLayoutStyles(element: HTMLElement, layoutOptions: LayoutOptions): void {
    if (!element || !layoutOptions) {
      return;
    }

    const styles = element.style;

    if (layoutOptions.position) {
      styles.position = layoutOptions.position;
    }

    if (layoutOptions.coordHorizontal !== undefined) {
      styles.left = `${layoutOptions.coordHorizontal}px`;
    }
    if (layoutOptions.coordVertical !== undefined) {
      styles.top = `${layoutOptions.coordVertical}px`;
    }

    if (layoutOptions.width !== undefined) {
      styles.width = typeof layoutOptions.width === 'number' ? `${layoutOptions.width}px` : layoutOptions.width;
    }
    if (layoutOptions.height !== undefined) {
      styles.height = typeof layoutOptions.height === 'number' ? `${layoutOptions.height}px` : layoutOptions.height;
    }

    if (layoutOptions.zIndex !== undefined) {
      styles.zIndex = layoutOptions.zIndex.toString();
    }

    // Горизонтальное выравнивание
    if (layoutOptions.horizontalAlign === 'center' && layoutOptions.coordHorizontal === undefined) {
      styles.left = '50%';
      styles.transform = 'translateX(-50%)';
    } else if (layoutOptions.horizontalAlign === 'right') {
      styles.right = '10px';
      styles.left = '';
    } else if (layoutOptions.horizontalAlign === 'left') {
      styles.left = '10px';
      styles.right = '';
    }

    // Вертикальное выравнивание
    if (layoutOptions.verticalAlign === 'center' && layoutOptions.coordVertical === undefined) {
      styles.top = '50%';
      styles.transform = (styles.transform || '') + ' translateY(-50%)';
    } else if (layoutOptions.verticalAlign === 'bottom') {
      styles.bottom = '10px';
      styles.top = '';
    } else if (layoutOptions.verticalAlign === 'top') {
      styles.top = '65px';
      styles.bottom = '';
    }
  }

  // Закрытие последнего оверлея (LIFO)
  close(): void {
    const entry = this.overlayStack.pop();
    if (entry) {
      this.destroyOverlay(entry);
      this.notifyStackChange();
    }
  }

  closeAll(): void {
    while (this.overlayStack.length > 0) {
      const entry = this.overlayStack.pop();
      if (entry) {
        this.destroyOverlay(entry);
      }
    }
    this.notifyStackChange();
  }

  //Уничтожение оверлея
  private destroyOverlay(entry: OverlayEntry): void {
    if (entry.componentRef) {
      entry.componentRef.destroy();
    }
    if (entry.embeddedViewRef) {
      entry.embeddedViewRef.destroy();
    }
    if (entry.onClose) {
      entry.onClose();
    }
  }

  //Получение текущего стека оверлеев
  getStack(): OverlayEntry[] {
    return [...this.overlayStack];
  }

  hasOverlays(): boolean {
    return this.overlayStack.length > 0;
  }

  getLastOverlay(): OverlayEntry | null {
    return this.overlayStack.length > 0 ? this.overlayStack[this.overlayStack.length - 1] : null;
  }
}
