import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';

@Component({
  // tslint:disable-next-line:component-selector
  selector: 'acciones-reg',
  templateUrl: 'accionesRegistro.html',
  standalone: true,
  imports: [CommonModule, ButtonModule]
})

export class AccionesRegistroComponent {

  @Input()
  componente: BaseComponent;

  @Input()
  reg: any;

  @Input()
  mostrarEditar = true;

  @Input()
  mostrarEliminar = true;

  @Input()
  mostrarVisualizar = true;

  @Input()
  float = 'left';

  /**
   * line: Botones en linea
   * column: Botones en columna
   */
  @Input()
  alineacion = 'line';

  @Input()
  desabilitarBotones = false;

  @Output() eventoEliminar = new EventEmitter();

  constructor(private confirmationService: ConfirmationService) {
  }


  eliminarRegistro(reg: any) {
    this.confirmationService.confirm({
      message: 'Está seguro que desea eliminar?',
      header: 'Confirmación',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      acceptIcon: 'pi pi-check',
      rejectIcon: 'pi pi-times',
      accept: () => {
        this.componente.selectRegistro(reg);
        this.componente.eliminar();
        this.eventoEliminar.emit({ registro: reg });
      }
    });
  }

}
