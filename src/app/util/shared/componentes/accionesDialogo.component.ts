import { Component, Input } from '@angular/core';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ButtonModule } from 'primeng/button';
import { FieldsetModule } from 'primeng/fieldset';

@Component({
  // tslint:disable-next-line:component-selector
  selector: 'acciones-dialogo',
  templateUrl: 'accionesDialogo.html',
  standalone: true,
  imports: [FieldsetModule, ButtonModule]
})

export class AccionesDialogoComponent {
  @Input()
  formAcciones: NgForm;

  @Input()
  componente: BaseComponent;

  @Input()
  mostrarEliminar = true;

  @Input()
  mostrarConfirmar = true;

  @Input()
  mostrarCerrar = true;

  @Input()
  etiquetaActualizar = 'Confirmar';

  @Input()
  etiquetaCancelar = 'Cerrar';

  @Input()
  metodoActualizar = 'actualizar';

  @Input()
  metodoCancelar = 'cancelar';

  @Input()
  position = 'left';

  actualizar() {
    this.componente[this.metodoActualizar]();
  }

  cancelar() {
    this.componente[this.metodoCancelar]();
  }
}
