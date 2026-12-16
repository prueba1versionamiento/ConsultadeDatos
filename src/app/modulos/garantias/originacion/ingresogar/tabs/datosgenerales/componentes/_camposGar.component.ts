import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { LovCatalogosDetalleComponent } from '../../../../../../generales/lov/catalogosdetalle/componentes/lov.catalogosDetalle.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-datos',
  template: `<app-lov-catalogos-detalle (eventoCliente)=fijarLovCatalogosSelec($event)></app-lov-catalogos-detalle>`,
  standalone: true,
  imports: [SharedModule, LovCatalogosDetalleComponent]
})
export class CamposGarComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovCatalogosDetalleComponent, { static: false })
  private lovCatalogosDetalle: LovCatalogosDetalleComponent;

  public lclasecredito: SelectItem[] = [{ label: '...', value: null }];

  public regcatalogoselect: any = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgarOperacionInfAdicional', 'TGAROPERACIONINFADICIONAL', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();

    this.camposdinamicos = true;
    this.mcampos.camposfecha.valor = null;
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
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.orden', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ncatalogo', 'i.pk.ccatalogo = t.valorccatalogo and i.pk.cdetalle = t.valorcdetalle');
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
    if (this.estaVacio(this.lregistros)) {
      this.consultarCamposParametros();
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

  }

  validaGrabar() {
    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[DATOS GENERAL]');
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }


  public consultarCamposParametros() {
    if (this.estaVacio(this.mcampos.ctipogarantia)) {
      return;
    }

    const rqConsulta: any = new Object();
    rqConsulta.CODMODULOORIGEN = this.mod;
    rqConsulta.CODTRANSACCIONORIGEN = this.tran;
    rqConsulta.CODIGOCONSULTA = 'CONSULTAGARCAMPOS';
    rqConsulta.ctipogarantia = this.mcampos.ctipogarantia;
    rqConsulta.ctipobien = this.mcampos.ctipobien;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          this.manejaRespuestaCampos(resp);
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  public manejaRespuestaCampos(resp: any) {
    while (this.lregistros.length > 0) {
      this.selectRegistro(this.lregistros.pop());
      this.eliminar();
    }

    const lcampos = resp.lcampos;
    for (const i in lcampos) {
      if (lcampos.hasOwnProperty(i)) {
        const item = lcampos[i];
        this.crearNuevo();
        this.registro.pk.ccampo = item.pk;
        this.registro.tipodatoccatalogo = item.tipodatoccatalogo;
        this.registro.tipodatocdetalle = item.tipodatocdetalle;
        this.registro.nombre = item.nombre;
        this.registro.longitud = item.longitud;
        this.registro.requerido = item.requerido;
        this.registro.valorccatalogo = item.ccatalogo;
        this.registro.orden = item.orden;
        this.selectRegistro(this.registro);
        this.actualizar();
      }
    }
  }

  /**Muestra lov de catalogos detalle */
  mostrarLovCatalogos(reg: any): void {
    this.regcatalogoselect = reg;
    this.lovCatalogosDetalle.mdesabilitaFiltros['pk_ccatalogo'] = true;
    this.lovCatalogosDetalle.mfiltros.pk_ccatalogo = this.regcatalogoselect.valorccatalogo;

    if (!this.lovCatalogosDetalle.consulto) {
      this.lovCatalogosDetalle.consultar();
    }
    this.lovCatalogosDetalle.showDialog();
  }

  /**Retorno de lov de catalogos detalle */
  fijarLovCatalogosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.regcatalogoselect.valorccatalogo = reg.registro.pk.ccatalogo;
      this.regcatalogoselect.valorcdetalle = reg.registro.pk.cdetalle;
      this.regcatalogoselect.mdatos.ncatalogo = reg.registro.nombre;
    }
  }

}
