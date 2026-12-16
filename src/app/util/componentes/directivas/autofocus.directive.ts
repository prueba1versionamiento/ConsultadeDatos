import { isPlatformBrowser } from '@angular/common';
import { Directive, ElementRef, inject, Input, OnInit, PLATFORM_ID, Renderer2 } from '@angular/core';
import { DomHandler } from 'primeng/dom';

@Directive({
  selector: '[autofocus]',
  standalone: true
})
export class AutofocusDirective {

  private platformId = inject(PLATFORM_ID);

  constructor(private el: ElementRef, private renderer: Renderer2) { }

  @Input('autofocus')
  set autofocusCondition(value: boolean) {
    if (!isPlatformBrowser(this.platformId)) return;

    if (value) {
      this.autoFocus();
    } else {
      this.el?.nativeElement?.blur();
    }
  }

  private autoFocus(): void {
    setTimeout(() => {
      const focusableElements = DomHandler.getFocusableElements(this.el?.nativeElement);
      const elementToFocus = focusableElements?.[0] || this.el.nativeElement;

      if (elementToFocus && typeof elementToFocus.focus === 'function') {
        elementToFocus.focus();
      }
    }, 100);
  }
}
