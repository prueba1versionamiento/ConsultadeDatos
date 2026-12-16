import { CommonModule } from '@angular/common';
import { Component, Input, AfterViewInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ButtonModule } from 'primeng/button';

@Component({
  // tslint:disable-next-line:component-selector
  selector: 'acciones-editar',
  templateUrl: 'accionesEditar.html',
  standalone: true,
  imports: [ButtonModule, CommonModule]
})

export class AccionesEditarComponent implements AfterViewInit {

  @Input()
  formAcciones: NgForm;

  @Input()
  componentes: BaseComponent[];

  @Input()
  mostrarEditar = true;

  @Input()
  labelCrear = 'Crear';

  @Input()
  float = 'right';

  public indregprincipal = 0;

  public labelAccion = 'Editar';


  ngAfterViewInit() {
    if (this.componentes.length >= 2) {
      this.indregprincipal = 1;
    }
  }

  habilitarEdicion(): boolean {
    this.obtenerLabelAccion();
    let habilita = true;
    for (const i in this.componentes) {
      if (this.componentes.hasOwnProperty(i) && this.componentes[i].esform) {
        const habilitaitem = this.componentes[i].habilitarEdicion();
        habilita = habilita && habilitaitem;
        if (!habilita) {
          break;
        }
      }
    }
    if (habilita) {
      for (const i in this.componentes) {
        if (this.componentes.hasOwnProperty(i) && this.componentes[i].esform) {
          this.componentes[i].selectRegistro(this.componentes[i].registro);
        }
      }
    } else {
      for (const i in this.componentes) {
        if (this.componentes.hasOwnProperty(i) && this.componentes[i].esform) {
          this.componentes[i].deshabilitarEdicion();
        }
      }
    }

    return habilita;
  }

  actualizar(): void {
    this.obtenerLabelAccion();
    for (const i in this.componentes) {
      if (this.componentes.hasOwnProperty(i) && this.componentes[i].esform) {
        this.componentes[i].actualizarFormulario();
      }
    }
  }

  cancelar(): void {
    this.obtenerLabelAccion();
    for (const i in this.componentes) {
      if (this.componentes.hasOwnProperty(i) && this.componentes[i].esform) {
        this.componentes[i].deshabilitarEdicion();
        this.componentes[i].cancelar();
      }
    }
  }

  obtenerLabelAccion() {
    if (this.estaVacio(this.componentes[this.indregprincipal].registro.pk)) {
      this.labelAccion = this.labelCrear;
    } else {
      this.labelAccion = 'Editar';
    }
    return this.labelAccion;
  }

  public estaVacio(obj: any): boolean {
    if (obj === undefined || obj === null || obj === '' || (typeof obj === 'object' && !(obj instanceof Date) && Object.keys(obj).length === 0) || obj.length <= 0) {
      return true;
    }
    return false;
  }
}
