import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCantonesComponent } from '../../../../../../generales/lov/cantones/componentes/lov.cantones.component';
import { LovPaisesComponent } from '../../../../../../generales/lov/paises/componentes/lov.paises.component';
import { LovParroquiasComponent } from '../../../../../../generales/lov/parroquias/componentes/lov.parroquias.component';
import { LovProvinciasComponent } from '../../../../../../generales/lov/provincias/componentes/lov.provincias.component';
import { SelectItem } from 'primeng/api';
import { LovActEconomicaProdUltimoNivelComponent } from '@cima/modulos/cartera/lov/acteconomicaproductoultimonivel/componentes/lov.actEconomicaProdUltimoNivel.component';
import { SolicitudComponent } from './_solicitud.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-datos',
  template: `<app-lov-paises (eventoCliente)=fijarLovPaisesSelec($event)></app-lov-paises>
             <app-lov-provincias (eventoCliente)=fijarLovProvinciasSelec($event)></app-lov-provincias>
             <app-lov-cantones (eventoCliente)=fijarLovCantonesSelec($event)></app-lov-cantones>
             <app-lov-parroquias (eventoCliente)=fijarLovParroquiasSelec($event)></app-lov-parroquias>
             <app-lov-acteconomica-prod-ult-nivel (eventoLov)=fijarLovActEconomica($event)></app-lov-acteconomica-prod-ult-nivel>`,
  standalone: true,
  imports: [LovPaisesComponent, LovProvinciasComponent, LovCantonesComponent, LovParroquiasComponent, LovActEconomicaProdUltimoNivelComponent]
})
export class DatosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @Input()
  solicitud: SolicitudComponent;

  @ViewChild(LovPaisesComponent, { static: false })
  private lovPaises: LovPaisesComponent;

  @ViewChild(LovProvinciasComponent, { static: false })
  private lovProvincias: LovProvinciasComponent;

  @ViewChild(LovCantonesComponent, { static: false })
  private lovCantones: LovCantonesComponent;

  @ViewChild(LovParroquiasComponent, { static: false })
  private lovParroquias: LovParroquiasComponent;

  @ViewChild(LovActEconomicaProdUltimoNivelComponent, { static: false })
  public lovActEconomica: LovActEconomicaProdUltimoNivelComponent;

  public lclasecredito: SelectItem[] = [{ label: '...', value: null }];

  public ldestinofinanciero: SelectItem[] = [{ label: '...', value: null }];

  public ldestinofondos: SelectItem[] = [{ label: '...', value: null }];

  public letnia: SelectItem[] = [{ label: '...', value: null }];

  public destfinancierocdetalle: string = '';

  public lcondicionempr: SelectItem[] = [
    { label: 'Mujer Emprendedora Formalizada', value: 'MEF' },
    { label: 'Mujer Emprendedora no Formalizada', value: 'MEN' }
  ];

  public lporporcionalidad: any[] = [];
  datoscpersonaapoderado: any;
  datosnomapoderado: any;

  montoSugeridoAsistenciaMedica: number = 0;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarSolicitudDatos', 'TCARSOLICITUDDATOS', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
    this.mcampos.camposfecha.finiciopagos = null;
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    setTimeout(() => {
      this.registro.clasecreditocdetalle = 'I';
    }, 1000);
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

  public actualizarFormulario() {
    if (!this.validarRegistroEmprendimiento()) {
      return;
    }
    if (!this.estaVacio(this.registro.numeroempleados) && this.registro.numeroempleados === 0) {
      super.mostrarMensajeError('NUMERO DE EMPLEADOS ACTUALES TIENE QUE SER MAYOR A CERO');
      return;
    }
    super.actualizarFormulario();
  }

  // Inicia CONSULTA *********************
  consultar() {

  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenPais', 'nombre', 'npais', 'i.pk = t.cpais');
    consulta.addSubquery('TgenProvincia', 'nombre', 'nprovincia', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia');
    consulta.addSubquery('TgenCanton', 'nombre', 'ncanton', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton');
    consulta.addSubquery('TgenParroquia', 'nombre', 'nparroquia', 'i.pk.cpais = t.cpais and i.pk.cpprovincia=t.cpprovincia and i.pk.ccanton=t.ccanton and i.pk.cparroquia=t.cparroquia');
    consulta.addSubquery('TcarActEconomica', 'nombre', 'nactividad', 'i.pk = t.cactividad');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nomapoderado', 'i.pk.cpersona = t.cpersonaapoderado');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {

  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  habilitarEdicion() {
    return super.habilitarEdicion();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (!this.estaVacio(resp.TCARSOLICITUDDATOS)) {
      this.destfinancierocdetalle = resp.TCARSOLICITUDDATOS.destfinancierocdetalle;
      this.datoscpersonaapoderado = resp.TCARSOLICITUDDATOS.cpersonaapoderado;
      this.datosnomapoderado = resp.TCARSOLICITUDDATOS.mdatos.nomapoderado;
      this.montoSugeridoAsistenciaMedica = resp.TCARSOLICITUDDATOS.montoasistenciamedica;
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

  }

  validaGrabar() {
    if (!this.validarRegistroEmprendimiento()) {
      return false;
    }
    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[DATOS GENERAL]');
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  private validarRegistroEmprendimiento(): boolean {
    if (this.mod !== 7 || this.tran !== 119 || this.solicitud.registro.cproducto !== 1 || this.solicitud.registro.ctipoproducto !== 17) {
      return true;
    }
    if (this.registro.esmujeremprendedora !== true) {
      this.mostrarMensajeError('DEBE MARCAR REGISTRO NACIONAL DE EMPRENDIMIENTO');
      return false;
    }
    if (this.estaVacio(this.registro.condicionmujeremprendedora)) {
      this.mostrarMensajeError('CONDICIÓN DE MUJER EMPRENDEDORA REQUERIDA');
      return false;
    }
    return true;
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
    // si responde con el monto de asistencia medica, se asigna a la variable auxiliar para mostrar en el formulario.
    this.montoSugeridoAsistenciaMedica = (!this.estaVacio(resp.montoSugeridoAsistenciaMedica)) ? resp.montoSugeridoAsistenciaMedica : 0;
  }

  /**Muestra lov de paises */
  mostrarLovPaises(): void {
    this.lovPaises.mfiltros.pk = 'EC';
    this.lovPaises.consultar();
    this.lovPaises.showDialog();
  }

  /**Retorno de lov de paises. */
  fijarLovPaisesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpais = reg.registro.pk;
      this.registro.mdatos.npais = reg.registro.nombre;

      this.registro.cpprovincia = null;
      this.registro.mdatos.nprovincia = null;
      this.registro.ccanton = null;
      this.registro.mdatos.ncanton = null;
      this.mostrarLovProvincias();
    }
  }

  /**Muestra lov de provincias */
  mostrarLovProvincias(): void {
    if (this.estaVacio(this.registro.cpais)) {
      this.mostrarMensajeError('PAÍS REQUERIDO');
      return;
    }
    this.lovProvincias.mfiltros.pk_cpais = this.registro.cpais;
    this.lovProvincias.consultar();
    this.lovProvincias.showDialog();
  }

  /**Retorno de lov de provincias. */
  fijarLovProvinciasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpprovincia = reg.registro.pk.cpprovincia;
      this.registro.mdatos.nprovincia = reg.registro.nombre;

      this.registro.ccanton = null;
      this.registro.mdatos.ncanton = null;
      this.mostrarLovCantones();
    }
  }

  /**Muestra lov de cantones */
  mostrarLovCantones(): void {
    if (this.estaVacio(this.registro.cpais)) {
      this.mostrarMensajeError('PAÍS REQUERIDO');
      return;
    }
    if (this.estaVacio(this.registro.cpprovincia)) {
      this.mostrarMensajeError('PROVINCIA REQUERIDO');
      return;
    }
    this.lovCantones.mfiltros.pk_cpais = this.registro.cpais;
    this.lovCantones.mfiltros.pk_cpprovincia = this.registro.cpprovincia;
    this.lovCantones.consultar();
    this.lovCantones.showDialog();
  }

  /**Retorno de lov de cantones. */
  fijarLovCantonesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.ccanton = reg.registro.pk.ccanton;
      this.registro.mdatos.ncanton = reg.registro.nombre;
      this.mostrarLovParroquias();
    }
  }

  /**Muestra lov de parroquias */
  mostrarLovParroquias(): void {
    if (this.estaVacio(this.registro.cpais)) {
      this.mostrarMensajeError('PAÍS REQUERIDO');
      return;
    }
    if (this.estaVacio(this.registro.cpprovincia)) {
      this.mostrarMensajeError('PROVINCIA REQUERIDO');
      return;
    }
    if (this.estaVacio(this.registro.ccanton)) {
      this.mostrarMensajeError('CANTÓN REQUERIDO');
      return;
    }
    this.lovParroquias.mfiltros.pk_cpais = this.registro.cpais;
    this.lovParroquias.mfiltros.pk_cpprovincia = this.registro.cpprovincia;
    this.lovParroquias.mfiltros.pk_ccanton = this.registro.ccanton;
    this.lovParroquias.consultar();
    this.lovParroquias.showDialog();
  }

  /**Retorno de lov de parroquias. */
  fijarLovParroquiasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cparroquia = reg.registro.pk.cparroquia;
      this.registro.mdatos.nparroquia = reg.registro.nombre;
    }
  }

  /**Retorno de lov de actividades economicas. */
  fijarLovActEconomica(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.nactividad = reg.registro.nombre;
      this.registro.cactividad = reg.registro.pk.codigo;
      this.evaluarCategoriaDeRiesgo(reg);
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const consultaTipoCredito = super.crearConsulta('TcarTipoCreditoProporcionalida', 'Y', null, null, null);
    consultaTipoCredito.cantidad = 50;
    this.addConsultaCatalogos('TIPOCREDPROPORCIONALIDAD', consultaTipoCredito, null, null);
    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp: any) {
    if (resp.TIPOCREDPROPORCIONALIDAD) {
      this.lporporcionalidad = resp.TIPOCREDPROPORCIONALIDAD;
    }
  }

  evaluarCategoriaDeRiesgo(reg: any) {

    let tipoCredito: any[] = this.lporporcionalidad.filter((src) => src.ctipocredito == this.solicitud.registro.ctipocredito);
    if (tipoCredito && tipoCredito.length > 0) {
      const result = tipoCredito.find((element) => { return this.solicitud.registro.montooriginal >= element.montominimo && this.solicitud.registro.montooriginal <= element.montomaximo });
      this.registro.riesgosaras = Number(reg.registro.mdatos.nclegal) * result.proporcionalidad;
      this.registro.cnivelriesgosaras = reg.registro.mdatos.nsara;
    }

  }
  public cambioRegistroEmprendimiento(event: any): void {

    // Si desmarca
    if (!event.checked) {
      this.registro.condicionmujeremprendedora = null;
      return;
    }

    // Solo para producto 1 y tipo de producto 17
    if (this.solicitud.registro.cproducto !== 1 ||
      this.solicitud.registro.ctipoproducto !== 17) {
      return;
    }
    this.validacionRUCSRI();
  }

  validacionRUCSRI() {
    const identificacion = this.solicitud.registro.mdatos?.identificacion;
    if (this.estaVacio(identificacion)) {
      this.mostrarMensajeError('IDENTIFICACIÓN DE LA PERSONA REQUERIDA');
      return;
    }

    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'VALIDARUC';
    rqConsulta.identificacionValRuc = identificacion;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe({
        next: resp => this.procesarRespuestaRuc(resp),
        error: error => this.appService.dtoServicios.manejoError(this.tabid, error)
      });
  }

  public procesarRespuestaRuc(resp: any): void {

    const existe = resp.existeRuc === true;
    const activo = resp.estadoRuc === 'ACTIVO';

    if (existe && activo) {
      this.lcondicionempr = [
        { label: 'Mujer Emprendedora Formalizada', value: 'MEF' },
        { label: 'Mujer Emprendedora no Formalizada', value: 'MEN' }
      ];

    } else {
      this.lcondicionempr = [
        { label: 'Mujer Emprendedora no Formalizada', value: 'MEN' }
      ];

      // this.datos.registro.condicionmujeremprendedora = 'MEN';
    }
  }
}
