import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { PersonasRelacionadasComponent } from '../submodulos/personasrelacionadas/componentes/_personasRelacionadas.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { GarantiasOperacionComponent } from '../submodulos/garantiasoperacion/componentes/_garantiasOperacion.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DatosGeneralesComponent } from '../submodulos/datosgenerales/componentes/_datosGenerales.component';
import { SolicitudComponent } from '../submodulos/datosgenerales/componentes/_solicitud.component';

@Component({
  selector: 'app-sustitucion-gar',
  templateUrl: 'sustitucionGarantias.html',
  standalone: true,
  imports: [SharedModule, LovOperCarteraComponent, SolicitudComponent, DatosGeneralesComponent,
    PersonasRelacionadasComponent, GarantiasOperacionComponent],
})
export class SustitucionGarantiasComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovOperCarteraComponent, { static: false })
  private lovOperacion: LovOperCarteraComponent;

  @ViewChild(DatosGeneralesComponent, { static: true })
  datosGeneralesComponent: DatosGeneralesComponent;

  @ViewChild(SolicitudComponent, { static: true })
  operacion: SolicitudComponent;

  @ViewChild(PersonasRelacionadasComponent, { static: true })
  personasRelComponent: PersonasRelacionadasComponent;

  @ViewChild(GarantiasOperacionComponent, { static: true })
  garantias: GarantiasOperacionComponent;

  constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
    super(router, appService, 'ABSTRACT', 'CONSULTAOPERACION', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros, this.route);
    this.garantias.componenteprincipal = this.componentehijo;
    this.personasRelComponent.componenteprincipal = this.componentehijo;

    this.consultarCatalogos();
  }

  ngAfterViewInit() {
    this.operacion.verificaValidacionForm = false;
  }

  selectRegistro(registro: any) {
    // No existe para el padre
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

  consultar() {
    this.crearDtoConsulta();

    // Espera hasta que el componente this.operacion se consulte
    setTimeout(() => {
      super.consultar();
    }, 500);
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();

    this.operacion.consultar();

    if (this.personasRelComponent) {
      this.personasRelComponent.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
      const conPerRel = this.personasRelComponent.crearDtoConsulta();
      this.addConsultaPorAlias(this.personasRelComponent.alias, conPerRel);
    }

    if (this.garantias) {
      this.garantias.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
      const conGar = this.garantias.crearDtoConsulta();
      this.addConsultaPorAlias(this.garantias.alias, conGar);
    }
  }

  private fijarFiltrosConsulta() {
    this.operacion.mfiltrosigual.cpersona = this.lovOperacion.mcampos.cpersona;
    this.operacion.mfiltrosigual.coperacion = this.mcampos.coperacion;
    this.operacion.rqConsulta.grabarlog = '0';
    this.operacion.fijarFiltrosConsulta();

    if (this.personasRelComponent) {
      this.personasRelComponent.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
      this.personasRelComponent.fijarFiltrosConsulta();
    }

    if (this.garantias) {
      this.garantias.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
      this.garantias.fijarFiltrosConsulta();
    }
  }

  validaFiltrosConsulta(): boolean {
    return this.operacion.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    if (this.personasRelComponent) {
      this.personasRelComponent.postQuery(resp);
    }

    if (this.garantias) {
      this.garantias.postQuery(resp);
      this.garantias.mcampos.cpersona = this.lovOperacion.mcampos.cpersona;
      this.garantias.mcampos.npersona = this.lovOperacion.mcampos.npersona;
    }
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.coperacion = this.operacion.registro.pk;

    super.addMantenimientoPorAlias(this.garantias.alias, this.garantias.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.personasRelComponent.alias, this.personasRelComponent.getMantenimiento(2));
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
  }

  validaGrabar() {
    return this.operacion.validaGrabar();
  }

  public postCommit(resp: any) {
    this.mcampos.csolicitud = resp.csolicitud;
    this.operacion.postCommit(resp, this.getDtoMantenimiento(this.operacion.alias));
    this.personasRelComponent.postCommit(resp, this.getDtoMantenimiento(this.personasRelComponent.alias));

    if (resp.cod == 'OK') {
      this.enproceso = false;
      this.consultar();
    }
  }

  mostrarLovOperacionCartera(): void {
    this.lovOperacion.showDialogPersona();
  }

  fijarLovOperacionCarteraSelec(reg: any): void {
    this.limpiarMensajes();
    this.mcampos.coperacion = reg.registro.coperacion;
    this.mcampos.cmoneda = reg.registro.cmoneda;
    this.consultar();
  }

  public manejarDatosLovOperacionCartera(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
    this.consultar();
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfiltrosProf: any = { 'pk_ccatalogo': 9385 };
    const consultaProf = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosProf, {});
    consultaProf.cantidad = 50;
    this.addConsultaCatalogos('ESTADOREGISTRO', consultaProf, this.garantias.lestadoregistro, this.llenaListaEstadoRegistro, 'pk.cdetalle', this.componentehijo);


    const mfiltrosEtnia: any = { 'pk_ccatalogo': 9386 };
    const consultaEtnia = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosEtnia, {});
    consultaEtnia.cantidad = 50;
    this.addConsultaCatalogos('CAUSAELIMINACION', consultaEtnia, this.personasRelComponent.lcausaeliminacion, super.llenaListaCatalogo, 'pk.cdetalle');

    const consultaRel = super.crearConsulta('TcarRelacionPersona', 'Y', 't.nombre', {}, {});
    consultaRel.cantidad = 50;
    this.addConsultaCatalogos('PERSONASRELACION', consultaRel, this.personasRelComponent.lrelacion, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  public llenaListaEstadoRegistro(pLista: any, pListaResp, campopk = 'pk', agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(componentehijo.garantias.lestadoregistro, pListaResp, campopk, agregaRegistroVacio, componentehijo);
    super.llenaListaCatalogo(componentehijo.personasRelComponent.lestadoregistro, pListaResp, campopk, agregaRegistroVacio, componentehijo);
  }
}
