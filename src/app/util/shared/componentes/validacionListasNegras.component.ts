import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { DatePickerModule } from 'primeng/datepicker';
import { DialogModule } from 'primeng/dialog';

@Component({
  selector: 'valida-listas-negras',
  templateUrl: 'validacionListasNegras.html',
  standalone: true,
  imports: [DialogModule, FormsModule, DatePickerModule, CheckboxModule, ButtonModule]
})

export class ValidacionListasNegrasComponent {
  mostrarDialogoGenerico: boolean = false;

  //muestra quien es la persona peps titular o conyugue
  titular: boolean = false;

  conyugue: boolean = false;

  //formulario
  fnombramiento: any;

  fculminacion: any;

  //mensaje completo del servicio listas negras
  message: string = "";

  //nombre de la persona peps
  nombrepeps: string = null;
  identpep: string = "";


  @Input()
  componente: BaseComponent;

  @Output() registroevent = new EventEmitter();

  constructor(private confirmationService: ConfirmationService) {
  }

  validarlistas(resp) {
    if (resp.cod === 'PER-012') {
      if (this.verificarLista(resp.LISTASNEGRAS)) {
        this.message = resp.msgusu;
        this.mostrarDialogoGenerico = true;

      } else {
        this.confirmationService.confirm({
          message: resp.msgusu + '<br/><br/> ¿SOLICITAR REVISIÓN?',
          header: 'Confirmación',
          acceptLabel: 'Sí',
          rejectLabel: 'No',
          acceptIcon: 'pi pi-check',
          rejectIcon: 'pi pi-times',
          accept: () => {
            this.registroevent.emit({ form: false });
          }
        });
      }
    }
  }


  onSubmit() {
    this.mostrarDialogoGenerico = false
    this.registroevent.emit({ form: true });
  }


  verificarLista(listanegra): boolean {
    let estadopeps = null;
    this.reinicarvariables();
    // Filtrar PEPS directos
    const peps = listanegra.filter(item =>
      item.tipo.toUpperCase() === "PEPS"
    );

    if (peps.length > 0) {
      this.titular = !peps[0].conyugue;
      this.conyugue = peps[0].conyugue;
      this.nombrepeps = peps[0].nombres;
      this.identpep = peps[0].identificacion;
      estadopeps = peps[0].estado;

      if (!this.componente.estaVacio(peps[0].fnombramiento)) {
        this.fnombramiento = this.componente.integerToDate(peps[0].fnombramiento);
      }
      if (!this.componente.estaVacio(peps[0].fculminacion)) {
        this.fculminacion = this.componente.integerToDate(peps[0].fculminacion);
      }
    }

    return !this.componente.estaVacio(estadopeps) && estadopeps === "A";
  }


  cancelar() {
    this.mostrarDialogoGenerico = false;
    this.reinicarvariables();
  }

  reinicarvariables() {
    this.nombrepeps = null;
    this.identpep = "";
    this.titular = false;
    this.conyugue = false;
    this.fnombramiento = null;
    this.fculminacion = null;
  }

  cargarMantenimiento(event: any, mantenimiento: any) {
    if (event.form) {
      mantenimiento.identpeps = this.identpep;

      if (!this.componente.estaVacio(this.fnombramiento)) {
        mantenimiento.fnombramiento = this.componente.fechaToInteger(this.fnombramiento);
      }

      if (!this.componente.estaVacio(this.fculminacion)) {
        mantenimiento.fculminacion = this.componente.fechaToInteger(this.fculminacion);
      }
    }
  }

}

