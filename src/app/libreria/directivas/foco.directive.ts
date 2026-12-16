import { Directive, AfterViewInit, ElementRef, DoCheck } from '@angular/core';

// tslint:disable-next-line:directive-selector
@Directive({
  selector: '[autofoco]',
  standalone: true,
})
export class FocoDirective implements AfterViewInit, DoCheck {
  private lastVisible = false;
  private initialised = false;
  constructor(private el: ElementRef) { }

  ngAfterViewInit() {
    this.initialised = true;
    this.ngDoCheck();
  }

  ngDoCheck() {
    if (!this.initialised) { return; }
    const visible = !!this.el.nativeElement.offsetParent;
    if (visible && !this.lastVisible) {
      setTimeout(() => { this.el.nativeElement.focus(); }, 100);
    }
    this.lastVisible = visible;
  }
}

