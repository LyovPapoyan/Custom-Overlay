import { Component } from '@angular/core';
import { OverlayEngineService } from './overlay/services/overlay-engine.service';
import { PopupComponent } from './overlay/demo/popup/popup.component';
import { IButtonClickEvent } from './custom-button/custom-button.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {

  title = 'custom-overlay';

   value = [
    {
      id: 1,
      text: 'Fisrt',
    },
    {
      id: 2,
      text: 'Second',
    },
  ];

  constructor(private overlayEngine: OverlayEngineService) {}

  onOpenComponentPopup(event: IButtonClickEvent) {
    event.options.wait = true;
    setTimeout(() => {
      this.overlayEngine.placeElement(PopupComponent, { values: this.value });
      event.options.wait = false;
    }, 1000);
  }
}
