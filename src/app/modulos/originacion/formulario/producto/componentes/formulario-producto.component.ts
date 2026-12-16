import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { SelectItem } from 'primeng/api';

@Component({
    selector: 'formulario-componente-producto',
    templateUrl: './formulario-producto.html',
    standalone: false
})
export class FormularioProductoComponent implements OnInit {

  @Input() lproducto: SelectItem[] = [];
  @Input() ltipoproducto: SelectItem[] = [];

  @Input() editable: boolean;
  @Input() regproducto!: any;

  @Output() eventoCambiarProducto = new EventEmitter<number>();
  @Output() eventoMostrar = new EventEmitter<number>();

  constructor() { }

  ngOnInit(): void {

  }
  cambiarTipoProducto(event: any) {
    this.eventoCambiarProducto.emit(event.value);
  }

  mostrar(e: any) {
    this.eventoMostrar.emit(e.value);
  }

}
