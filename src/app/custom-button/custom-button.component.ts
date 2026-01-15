import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-custom-button',
  templateUrl: './custom-button.component.html',
  styleUrls: ['./custom-button.component.scss']
})
export class CustomButtonComponent implements OnInit {
  @Input() stylingMode: 'contained' | 'outlined' | 'text' = 'outlined';
  @Input() text = '';
  @Input() type: 'danger' | 'default' | 'normal' | 'orange' | 'green' = 'default';
  @Input() icon?: string;
  @Input() width?: number;
  @Input() height = 32;
  @Input() disabled = false;
  @Input() disabledText?: string = '';
  @Input() wait = false;
  @Input() hint: string = '';
  @Input() popoverMode: 'hover' | 'click' = 'hover';
  @Input() isActive = false;
  @Input() isRound = false;

  @Output() onClick = new EventEmitter<IButtonClickEvent>();

  showPopover = false;

  constructor() {}

  ngOnInit() {    
    if (this.isRound) {
      this.width = this.height;
    }
  }

  onClickEvent(e: MouseEvent | PointerEvent): void {
    if (!this.disabled && !this.wait) {
      this.onClick.emit({ event: e as PointerEvent, options: this });
    }
  }
}

export interface IButtonClickEvent {
  options: CustomButtonComponent;
  event: PointerEvent;
}
