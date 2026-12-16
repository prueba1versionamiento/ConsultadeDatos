import { Directive, Output, EventEmitter, HostListener, ElementRef } from '@angular/core';
import { AfterViewInit } from '@angular/core';

@Directive({
    // tslint:disable-next-line:directive-selector
    selector: '[seleccionar]',
    standalone: true,
})

export class SeleccionarDirective implements AfterViewInit {

    constructor(private elementRef: ElementRef) {
    }

    ngAfterViewInit() {
    }

    @HostListener('focus', ['$event'])
    onFocus(event: any) {
        this.elementRef.nativeElement.select();
    }
}
