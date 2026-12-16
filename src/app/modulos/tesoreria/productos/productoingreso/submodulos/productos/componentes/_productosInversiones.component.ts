import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';


@Component({
  selector: 'app-prod-inversiones',
  templateUrl: '_productosInversiones.html',
  standalone: true,
  imports: [SharedModule]
})
export class ProductosInversionesComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lbasecalculo: SelectItem[] = [{ label: '...', value: null }];
  public lfrecuenciainteres: SelectItem[] = [{ label: '...', value: null }];
  public lcalificacionriesgo: SelectItem[] = [{ label: '...', value: null }];


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TtesProducto', 'PRODUCTO', true, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.mcampos.camposfecha.fcaducidad = null;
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
    if (this.registro.montominimo >= this.registro.montomaximo) {
      this.mostrarMensajeError('MONTO MÁXIMO TIENE QUE SER MAYOR AL MONTO MÍNIMO');
      return;
    }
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
      this.registro.pk.cmodulo = 11;
      this.registro.pk.cproducto = this.mfiltros.pk_cproducto;
      this.registro.pk.ctipoproducto = this.mfiltros.pk_ctipoproducto;
      this.registro.ctabla = 1;
      this.registro.cmoneda = 'USD';
    }
    const mantenimiento = super.getMantenimiento(posicion);
    return mantenimiento;
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }


}
