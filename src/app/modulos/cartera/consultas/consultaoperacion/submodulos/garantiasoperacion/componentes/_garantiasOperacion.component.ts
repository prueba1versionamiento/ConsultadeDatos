import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-garantias-ope',
  templateUrl: '_garantiasOperacion.html',
  standalone: true,
  imports: [SharedModule],
})
export class GarantiasOperacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lestadoregistro: any = [{ label: '...', value: null }];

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

  public cargarPaginaGarantias(reg: any) {
    if (this.estaVacio(reg.pk.coperaciongarantia)) {
      this.mostrarMensajeError('NO DE GARANTIA NO ENVIADO');
      return;
    }

    const queryParams = { coperacion: reg.pk.coperaciongarantia, cpersona: this.mcampos.cpersona, npersona: this.mcampos.npersona };
    this.appService.cargarPagina('9-10', queryParams);
  }

  consultar() {

  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.coperaciongarantia', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TgarTipoGarantia', 'nombre', 'ntipogar', 'i.pk = (select ctipogarantia from TgarOperacion g where g.pk = t.pk.coperaciongarantia)');
    consulta.addSubquery('TgarTipoBien', 'nombre', 'ntipobien', '(i.pk.ctipogarantia, i.pk.ctipobien) = (select ctipogarantia, ctipobien from TgarOperacion g where g.pk = t.pk.coperaciongarantia)');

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
