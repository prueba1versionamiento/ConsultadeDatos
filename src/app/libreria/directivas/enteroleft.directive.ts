import {Directive, Output, EventEmitter, HostListener, ElementRef} from '@angular/core';
import {AfterViewInit} from '@angular/core';

@Directive({
  // tslint:disable-next-line:directive-selector
  selector: '[ngModel][entero-l]',
  standalone: true,
})

export class EnteroLeftDirective implements AfterViewInit {
  @Output() ngModelChange: EventEmitter<any> = new EventEmitter();
  value: any;

  optionsTemplate = {
    align: 'left'
  };

  constructor(private elementRef: ElementRef) {
  }
  ngAfterViewInit() {
    this.elementRef.nativeElement.style.textAlign = this.optionsTemplate.align;
  }

  @HostListener('keyup', ['$event']) onKeyup($event: any) {
    this.value = $event.target.value;
    if (this.value) {
      this.value = this.value.replace(/[^0-9]/g, '');
    }
    this.ngModelChange.emit(this.value);
  }
}
