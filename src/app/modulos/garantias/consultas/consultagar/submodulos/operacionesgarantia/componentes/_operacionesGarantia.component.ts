import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';

@Component({
  selector: 'app-operaciones-garantia',
  templateUrl: '_operacionesGarantia.html',
  standalone: true,
  imports: [SharedModule]
})
export class OperacionesGarantiaComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lestadosope: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarOperacionGarantia', 'TCAROPERACIONGARANTIA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {

  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
  }

  public cargarPaginaCredito(reg: any) {
    if (this.estaVacio(reg.pk.coperacion)) {
      this.mostrarMensajeError('NO DE CRÉDITO NO ENVIADO');
      return;
    }

    const queryParams = { coperacion: reg.pk.coperacion, cpersona: this.mcampos.cpersona, npersona: this.mcampos.npersona };
    this.appService.cargarPagina('7-1001', queryParams);
  }

  consultar() {

  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.coperaciongarantia', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TcarOperacion', 'montooriginal', 'montooriginal', 'i.pk = t.pk.coperacion');
    consulta.addSubquery('TcarOperacion', 'cestatus', 'cestatuscredito', 'i.pk = t.pk.coperacion');

    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  grabar(): void {
  }
}
