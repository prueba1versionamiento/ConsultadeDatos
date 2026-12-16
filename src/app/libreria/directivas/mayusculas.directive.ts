import { Directive, HostListener, ElementRef } from '@angular/core';

@Directive({
  // tslint:disable-next-line:directive-selector
  selector: '[ngModel][mayusculas]',
  standalone: true,
})
export class MayusculasDirective {
  value: string;
  lastValue: string;

  constructor(public ref: ElementRef) { }

  @HostListener('input', ['$event']) onInputChange($event: any) {
    const selectInicio = $event.target.selectionStart;
    const selectFin = $event.target.selectionEnd;
    $event.target.value = $event.target.value.toUpperCase();
    $event.target.setSelectionRange(selectInicio, selectFin);
    $event.preventDefault();

    this.value = $event.target.value;
    const str = JSON.stringify(this.value);
    if (str.includes('FROM') || str.includes('SELECT') || str.includes('INSERT') || str.includes('UPDATE') || str.includes('DELETE') || str.includes('WHERE')) {
      this.value = this.value.substring(0, this.value.length - 1);
      $event.target.value = this.value;
    }

    if (!this.lastValue || (this.lastValue && $event.target.value.length > 0 && this.lastValue !== $event.target.value)) {
      this.lastValue = this.ref.nativeElement.value = $event.target.value;

      const evt = document.createEvent('HTMLEvents');
      evt.initEvent('input', false, true);
      $event.target.dispatchEvent(evt);
    }
  }
}
