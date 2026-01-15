import { Component, Input, TemplateRef, ViewChild } from '@angular/core';
import { IButtonClickEvent } from 'src/app/custom-button/custom-button.component';
import { OverlayEngineService } from '../../services/overlay-engine.service';

@Component({
  selector: 'app-popup',
  templateUrl: './popup.component.html',
  styleUrls: ['./popup.component.scss'],
})
export class PopupComponent {
  @ViewChild('template') template!: TemplateRef<any>;
  @Input() values!: { id: number; text: string }[];

  constructor(private overlayEngine: OverlayEngineService) {}

  onOpenTemplatePopup(event: IButtonClickEvent) {
    this.overlayEngine.placeElement(
      this.template,
      { text: 'Template Popup without backdrop' },
      {
        verticalAlign: 'top',
        horizontalAlign: 'center',
        showBackdrop: false,
        closeOnBackdropClick: false
      }
    );
  }

  onOpenTemplateBackDropPopup(event: IButtonClickEvent) {
    this.overlayEngine.placeElement(
      this.template,
      { text: 'Template Popup with Backdrop' },
      {
        verticalAlign: 'bottom',
        horizontalAlign: 'center',
      }
    );
  }

  closeTemplate() {
    this.overlayEngine.close();
  }
}
