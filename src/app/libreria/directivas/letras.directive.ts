import { Directive, Output, EventEmitter, HostListener, ElementRef } from '@angular/core';

@Directive({
  // tslint:disable-next-line:directive-selector
  selector: '[ngModel][letras]',
  standalone: true,
})

// npm i ng2-currency-mask    esta es la directiva original.
export class LetrasDirective {
  @Output() ngModelChange: EventEmitter<any> = new EventEmitter();
  value: any;

  constructor(private elementRef: ElementRef) {
  }

  @HostListener('keyup', ['$event']) onKeyup($event: any) {
    this.value = $event.target.value;
    if (this.value) {
      this.value = this.value.replace(/[^a-zA-Z ]/g, '');
    }
    this.ngModelChange.emit(this.value.toUpperCase());
  }
}
