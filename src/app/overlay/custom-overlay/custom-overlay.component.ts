import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ViewChild,
  ViewContainerRef,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { OverlayEntry } from '../interfaces/overlay-options';
import { OverlayEngineService } from '../services/overlay-engine.service';

@Component({
  selector: 'custom-overlay',
  templateUrl: './custom-overlay.component.html',
  styleUrls: ['./custom-overlay.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomOverlayComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('overlayContainer', { read: ViewContainerRef }) overlayContainer!: ViewContainerRef;

  overlayStack: OverlayEntry[] = [];
  private destroy$ = new Subject<void>();

  constructor(
    private overlayEngine: OverlayEngineService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Подписка на изменения стека
    this.overlayEngine.stackChange$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.updateStack();
    });
    this.updateStack();
  }

  ngAfterViewInit(): void {
    // Инициализация сервиса после создания ViewContainerRef
    if (this.overlayContainer) {
      this.overlayEngine.initialize(this.overlayContainer);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  //Обновление стека оверлеев
  updateStack(): void {
    this.overlayStack = this.overlayEngine.getStack();
    this.cdr.detectChanges();
  }

  //Обработка клика по backdrop
  onBackdropClick(entry: OverlayEntry): void {
    if (entry.layoutOptions.showBackdrop === true && entry.layoutOptions.closeOnBackdropClick !== false) {
      this.overlayEngine.close();
    }
  }

  // Получение CSS классов для оверлея
  getOverlayClasses(entry: OverlayEntry): string[] {
    const classes: string[] = ['custom-overlay-item'];
    const layout = entry.layoutOptions;

    if (layout.cssClass) {
      if (Array.isArray(layout.cssClass)) {
        classes.push(...layout.cssClass);
      } else {
        classes.push(layout.cssClass);
      }
    }

    if (layout.showBackdrop) {
      classes.push('with-backdrop');
    }

    return classes;
  }
}
