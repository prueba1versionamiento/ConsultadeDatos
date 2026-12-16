import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { PrimeNG } from 'primeng/config';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CardModule } from 'primeng/card';

@Component({
  selector: 'app-servicios',
  templateUrl: '_servicios.html',
  standalone: true,
  imports: [SharedModule, CardModule]
})
export class ServiciosComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lservicios = [];
  public objHuellas = {};

  private primengConfig: PrimeNG

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CONSOLIDADO', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.primengConfig.ripple.set(true);
  }

  ngAfterViewInit() {
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    if (this.estaVacio(this.mcampos.identificacion)) {
      this.mostrarMensajeError('PERSONA REQUERIDA');
    }
    this.rqConsulta.mdatos.identificacion = this.mcampos.identificacion;
    this.rqConsulta.mdatos.cpersona = this.mcampos.cpersona;
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'OCTUPUS-SERVICIOS';
    super.consultar();
  }

  public fijarFiltrosConsulta() {

  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod !== 'OK') {
      return;
    }
    this.lservicios = resp.mdatos;
    this.objHuellas = resp.huella;
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    //
  }

  public postCommit(resp: any, dtoext = null) {
    //
  }

}
