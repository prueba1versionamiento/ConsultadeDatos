import { PersonaJuridicaComponent } from './_personaJuridica.component';
import { PersonaDetalleComponent } from './_personaDetalle.component';
import { PersonaClienteComponent } from './_personaCliente.component';
import { Component, OnInit, AfterViewInit, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';
import { PersonaDireccionComponent } from '../../clientenatural/submodulos/direccion/componentes/_personaDireccion.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-informacion-general-jur',
  templateUrl: '_informacionGeneral.html',
  standalone: true,
  imports: [SharedModule, PersonaDireccionComponent]
})
export class InformacionGeneralComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(AccionesEditarComponent, { static: false })
  accionesEditar: AccionesEditarComponent;

  @Input()
  juridica: PersonaJuridicaComponent;

  @Input()
  detalle: PersonaDetalleComponent;

  @Input()
  cliente: PersonaClienteComponent;

  @ViewChild(PersonaDireccionComponent, { static: true })
  personaDireccion: PersonaDireccionComponent;

  // true en creacion, se actualiza luego de la consulta en el componente creacionNatrales.component
  public mostrareditar = false;

  public mostrarDialogoReporte = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INFORMACIONGENERAL', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    if (this.tran === 2) {
      this.mostrareditar = true;
    }
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    // if (!this.estaVacio(this.juridica.registro.cpaisconstitucion) && this.juridica.registro.cpaisconstitucion === 'EC' && this.estaVacio(this.juridica.registro.cpersonarepresentantelegal)) {
    //   super.mostrarMensajeError('EL REPRESENTANTE LEGAL ES REQUERIDO PARA EMPRESAS CONSTITUIDAD EN EL PAÍS');
    //   this.editable = true;
    //   this.formeditable = true;
    //   return;
    // }

    if (!this.estaVacio(this.juridica.registro.cpaisconstitucion) && this.juridica.registro.cpaisconstitucion === 'EC' && this.detalle.registro.identificacion.length > 3) {
      const tercerdigito = this.detalle.registro.identificacion.substr(2, 1);
      if (tercerdigito !== '6' && tercerdigito !== '9') {
        this.editable = true;
        this.formeditable = true;
        super.mostrarMensajeError('EL TERCER DÍGITO DEL RUC PARA EMPRESAS PUBLICAS TIENE QUE SER (6) Y PARA EMPRESAS PRIVADAS (9)');
        return;
      }
    }
  }

  eliminar() {
    // No existe para el padre
  }

  cancelar() {
    // No existe para el padre
  }

  public selectRegistro(registro: any) {
    // No existe para el padre
  }

  // Inicia CONSULTA *********************
  consultar() {
    // No existe para el padre
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

  }

  mostrarDialogoReportes() {
    this.mostrarDialogoReporte = true;
  }

  cerrarDialogoReportes() {
    this.mostrarDialogoReporte = false;
  }

  public postCommit(resp: any) {
  }


}
