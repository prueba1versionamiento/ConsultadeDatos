import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';


@Component({
  selector: 'app-custodio-documento',
  template: ``,
  standalone: true
})
export class CustodioDocumentoComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lregistroTransferenciasDetalle: any[] = [];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcusDocumento', 'TCUSDOCUMENTO', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.cdocumento', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.cantidad = 5000;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {

  }

  validaFiltrosConsulta(): boolean {
    return true;
  }
  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  validaGrabar() {
    return true
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  crearMasivaRegistros(lreg: any[]) {
    this.lregistros = [];

    lreg.forEach(reg => {

      if (reg.mdatos.recibedocumento) {
        super.crearNuevo();
        this.registro.pk.cdocumento = reg.pk.coperacion;
        this.registro.pk.ctipodocumento = reg.pk.ctipodocumento;
        this.registro.mdatos = reg.mdatos;
        this.registro.cpersona = reg.cpersona;
        this.registro.cmodulo = reg.cmodulo;
        this.registro.csucursal = reg.csucursal;
        this.registro.cagencia = reg.cagencia;
        this.lregistros.push(this.registro);
      }

    })
  }

  /** Actualizar los registros de forma masiva */
  public actualizarRegistros(registro: any) {

    const [reg] = this.lregistros.filter(reg => { return reg.pk.cdocumento == registro.pk.coperacion && reg.pk.ctipodocumento == registro.pk.ctipodocumento });

    if (!this.estaVacio(reg)) {
      this.selectRegistro(reg);
      this.registro.cestatus = 'REC';
      this.registro.mdatos = registro.mdatos;
      super.actualizar();
    }
  }

}