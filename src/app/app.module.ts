import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppComponent } from './app.component';
import { CustomOverlayComponent } from "./overlay/custom-overlay/custom-overlay.component";
import { PopupComponent } from './overlay/demo/popup/popup.component';
import { CustomButtonComponent } from './custom-button/custom-button.component';

@NgModule({
  declarations: [
    AppComponent,
    CustomOverlayComponent,
    PopupComponent,
    CustomButtonComponent
  ],
  imports: [
    BrowserModule,
    
],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
