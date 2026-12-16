import { Component, OnInit, AfterViewInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { BpmDatosComponent } from '@cima/modulos/bpm/util/bpmdatos/componentes/bpmDatos.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { DatosComponent } from './_datos.component';
import { SolicitudComponent } from './_solicitud.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-datos-generales',
  templateUrl: '_datosGenerales.html',
  standalone: true,
  imports: [SharedModule,]
})
export class DatosGeneralesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @Input()
  solicitud: SolicitudComponent;

  @Input()
  datos: DatosComponent;

  @Input()
  digDocumentos: any;

  tieneApoderado: boolean = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'INFORMACIONGENERAL', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    // No existe para el padre
  }

  actualizar() {
    // No existe para el padre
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

  consultar() {
  }

  grabar(): void {
    // No existe para el padre
  }

  mostrarLovActEconomica(): void {
    this.datos.lovActEconomica.mcampos.pk_cmodulo = this.solicitud.registro.cmodulo;
    this.datos.lovActEconomica.mcampos.pk_cproducto = this.solicitud.registro.cproducto;
    this.datos.lovActEconomica.mcampos.pk_ctipoproducto = this.solicitud.registro.ctipoproducto;

    this.datos.lovActEconomica.consultar();
    this.datos.lovActEconomica.showDialog();
  }

  public cargarPersona(reg: any) {
    if (this.estaVacio(reg.mdatos.tipodepersona)) {
      this.mostrarMensajeError('TIPO DE PERSONA NO ENVIADO');
      return;
    }

    const queryParams = { cpersona: reg.cpersona, npersona: reg.mdatos.npersona };

    if (reg.mdatos.tipodepersona == 'N') {
      this.appService.cargarPagina('3-1', queryParams);
    } else {
      this.appService.cargarPagina('3-2', queryParams);
    }
  }

  public postQuery(resp: any) {

  }

  fijarApoderado() {
    this.tieneApoderado = false;
    if (!this.estaVacio(this.datos.registro.mdatos.napoderado)) {
      this.tieneApoderado = true;
    }
  }

  limpiarApoderado(event: any) {

  }
}
