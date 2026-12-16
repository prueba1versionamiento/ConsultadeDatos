import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { BpmFlujosComponent } from '../../../../../../bpm/parametros/bpmflujosreglas/componentes/_bpmFlujos.component';
import { LovBpmBaseConocimientoComponent } from '../../../../../../bpm/lov/bpmbaseconocimiento/componentes/lov.bpmBaseConocimiento.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-prod-tarjeta-credito',
  templateUrl: '_productoTarjetaCredito.html',
  standalone: true,
  imports: [SharedModule]
})
export class ProductoTarjetaCreditoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(BpmFlujosComponent, { static: false })
  bpmFlujos: BpmFlujosComponent;

  @ViewChild(LovBpmBaseConocimientoComponent, { static: false })
  lovBaseConocimiento: LovBpmBaseConocimientoComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TtcrProducto', 'PRODUCTO', true, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.cmodulo = this.mfiltros.pk_cmodulo;
    this.registro.pk.cproducto = this.mfiltros.pk_cproducto;
    this.registro.pk.ctipoproducto = this.mfiltros.pk_ctipoproducto;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ctipoproducto', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  habilitarEdicion() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    return super.habilitarEdicion();
  }


  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public getMantenimiento(posicion: any) {
    if (this.registro.esnuevo === true) {
      this.registro.optlock = 0;
      this.registro.pk.cmodulo = 37;
      this.registro.pk.cproducto = this.mfiltros.pk_cproducto;
      this.registro.pk.ctipoproducto = this.mfiltros.pk_ctipoproducto;
    }
    const mantenimiento = super.getMantenimiento(posicion);
    return mantenimiento;
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  /**Muestra lov de personas */
  mostrarLovBaseConocimiento(): void {
    this.lovBaseConocimiento.consultar();
    this.lovBaseConocimiento.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovBaseConocimientoSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cbaseconocimiento = reg.registro.pk;
      this.mcampos.nbaseconocimiento = reg.registro.nombre;

      this.bpmFlujos.mfiltros.pk_cbaseconocimiento = reg.registro.pk;
      this.bpmFlujos.bpmFlujosCampos.mfiltros.pk_cbaseconocimiento = reg.registro.pk;

      this.consultar();
    }
  }


}
