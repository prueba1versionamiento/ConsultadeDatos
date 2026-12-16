import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta, Mantenimiento } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SolicitudRetiroI } from '../interfaces/solicitud-retiro.interface';
import { environment } from 'src/environments/environment';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { LovAgenciasComponent } from '@cima/modulos/generales/lov/oficinas/componentes/lov.agencias.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ToggleButtonModule } from 'primeng/togglebutton';

export interface StateOptionI {
  label: string;
  value: boolean;
}

@Component({
  selector: 'app-directivo-aprobacion-sol-retiro',
  templateUrl: 'aprobacion-sol-retiro.html',
  styles: [],
  standalone: true,
  imports: [
    SharedModule,
    ToggleButtonModule,
    LovPersonasComponent,
    LovAgenciasComponent
  ]
})
export class AprobacionSoliRetiroComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: true })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(LovAgenciasComponent, { static: true })
  public lovAgencias: LovAgenciasComponent;

  rqMantenimientoOriginal = { 'mdatos': {} };

  ccatalogotiporetiro: number = 9200;
  comentariogeneral: string = '';

  ismostrarComentarioEspecifico: boolean = false;
  isExecuteReporteEmail: boolean = false;

  stateOptions: StateOptionI[] = [{ label: 'Aprobado', value: true }, { label: 'No Aprobado', value: false }];
  totalRegistros: number = 0;
  totaldefectoreg: number = 1000;
  rowsPagination: number = 0;
  totalAprobaciones: number = 0;
  public mostrarLovNoProcesados = false;
  public mostrarNoProcesados = false;
  public lstOpeNoAprobadas = [];
  private solicitudesAprobadasEnProceso: SolicitudRetiroI[] = [];
  private isReversingApproval = false;
  private continuarReporteDespuesReversion = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperSolicitudRetiro', 'SOLICITUDRETIRO', true, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros, this.route);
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
    this.totalAprobaciones = 0;
    this.encerarConsulta();
    this.crearDtoConsulta();
    super.consultar();
  }

  private fijarFiltrosConsulta() {
    const finicio = this.fechaToInteger(this.mcampos.finicio as Date);
    const ffin = this.fechaToInteger(this.mcampos.ffin as Date);
    this.mfiltrosesp.fsolicitud = `between ${finicio} and ${ffin}`;
    this.mfiltrosigual.ctiporetiroccatalogo = this.ccatalogotiporetiro;
    this.mfiltrosesp.cestatussolicitud = `IN ('ENV')`;
    this.mfiltros.ctiporetirocdetalle = '1';
    this.filtrosOpcionales();
  }

  private filtrosOpcionales() {
    if (this.mcampos.cpersona) {
      this.mfiltros.cpersona = this.mcampos.cpersona;
    }
    if (this.mcampos.cagencia) {
      this.mfiltros.cagencia = this.mcampos.cagencia;
    }
    if (this.mcampos.csucursal) {
      this.mfiltros.csucursal = this.mcampos.csucursal;
    }
  }

  crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona = t.cpersona');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona');
    consulta.cantidad = this.totaldefectoreg;
    if (consulta.pagina == 0) {
      this.rowsPagination = consulta.cantidad;
    }
    this.addConsulta(consulta);
    return consulta;
  }

  public getConsulta(): Consulta {
    const consulta = super.getConsulta(this.alias);
    return consulta;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    const lsize: number = this.lregistros.length;
    if (lsize == 0) {
      this.totalRegistros = lsize;
    } else if (lsize < this.totaldefectoreg) {
      const resultante: number = this.totaldefectoreg - lsize;
      this.totalRegistros = this.rowsPagination - resultante;
    } else {
      this.totalRegistros = this.rowsPagination;
    }
    this.aprobarTodasSolicitudes();
  }
  // Fin CONSULTA *********************

  // CONSULTA DE CANTALOGO
  consultarCatalogo() {
    this.encerarConsultaCatalogos();
    this.ejecutarConsultaCatalogos();
  }
  // Fin CONSULTA CATALOGO *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.lstOpeNoAprobadas = [];
    this.mostrarLovNoProcesados = false;

    /* if (!this.isBtnValidoPress) {
       this.mostrarMensajeWarn("Debe elegir su aprobacion o anulacion de solicitud".toUpperCase());
       return;
     }*/
    if (this.totalAprobaciones == 0) {
      this.mostrarMensajeError("NO HA SELECCIONADO REGISTROS A PROCESAR");
      return;
    }
    if (this.validarNumeroActa()) {
      return;
    }
    this.validarComentarioGeneral();
    this.solicitudesAprobadasEnProceso = this.seleccionarSolicitudesAprobadas().map(solicitud => this.clone(solicitud));
    this.rqMantenimiento.finiciosolicitud = this.fechaToInteger(this.mcampos.finicio as Date);
    this.rqMantenimiento.ffinsolicitud = this.fechaToInteger(this.mcampos.ffin as Date);
    this.rqMantenimiento.nactaresolucion = this.comentariogeneral;
    this.rqMantenimientoOriginal = { ...this.rqMantenimiento };
    this.contadorSolicitudEnviadas();
    this.crearDtoMantenimiento();
    super.grabar();
  }

  ejecutarReporteEmail() {
    this.rqMantenimiento.isreportesolicitud = true;
    this.isExecuteReporteEmail = true;
    this.lregistros = [];
    this.lregistrosOriginales = [];
    this.lregistroseliminar = [];
    delete this.rqMantenimiento.SOLICITUDRETIRO;

    const mantenimiento = new Mantenimiento();
    mantenimiento.ins = [];
    mantenimiento.upd = [];
    mantenimiento.bean = "TperSolicitudRetiro";
    mantenimiento.del = [];
    this.lmantenimiento = [];
    super.encerarConsulta();

    let datos = super.getMantenimiento(1);
    datos.encerar();
    this.rqMantenimiento.mdatos.MARCHIVOSNG = this.marchivosng;
    this.enproceso = true;
    this.appService.dtoServicios.ejecutarRestMantenimiento(this.getRequestMantenimiento(), {
      tabindex: this.tabindex,
      baseurl: environment.ZIMA_CORE_API
    }).subscribe({
      next: resp => {
        this.enproceso = false;
        this.postCommit(resp);
        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { limpiamsg: this.limpiamsgprevios, muestraexito: false });
      },
      error: error => {
        this.enproceso = false;
        this.appService.dtoServicios.manejoError(this.tabid, error);
        this.isExecuteReporteEmail = false;
        this.rqMantenimiento = { ...this.rqMantenimientoOriginal };
        this.mostrarMensajeError('FALLÓ LA GENERACIÓN DEL REPORTE O EL ENVÍO DEL CORREO; LAS SOLICITUDES APROBADAS NO SE REVIRTIERON');
      }
    });
  }


  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  validaGrabar() {
    return super.validaGrabar();
  }

  validaBtnAprobado(btnAprobado: boolean) {
  }

  private seleccionarSolicitudesAprobadas(): SolicitudRetiroI[] {
    return (this.lregistros as SolicitudRetiroI[]).filter(solicitud =>
      (solicitud.mdatos as SolicitudRetiroI['mdatos'] & { isEnviar?: boolean })?.isEnviar
    );
  }

  public postCommit(resp: any) {
    const operacionesInconsistentes = (resp.loperacionNoAprobadas || []).filter(operacion => operacion.requiereReversion === true);
    if (this.isExecuteReporteEmail) {
      if (resp.cod !== 'OK') {
        this.isExecuteReporteEmail = false;
        this.rqMantenimiento = { ...this.rqMantenimientoOriginal };
        this.mostrarMensajeError(resp.mensaje || 'FALLÓ LA GENERACIÓN DEL REPORTE O EL ENVÍO DEL CORREO; LAS SOLICITUDES APROBADAS NO SE REVIRTIERON');
        return;
      }
      this.agregarOperacionesNoAprobadas(resp.loperacionNoAprobadas);
      if (this.tieneErroresProceso(resp)) {
        if (operacionesInconsistentes.length > 0) {
          this.reversarSolicitudesInconsistentes(operacionesInconsistentes, resp.mensajeemail || resp.mensajeempleado || 'SE REVIRTIERON LAS SOLICITUDES INCONSISTENTES');
          return;
        }
        this.rqMantenimiento = { ...this.rqMantenimientoOriginal };
        this.isExecuteReporteEmail = false;
        this.mostrarMensajeError(resp.mensajeemail || resp.mensajeempleado || 'FALLÓ EL ENVÍO DEL CORREO; LAS SOLICITUDES APROBADAS NO SE REVIRTIERON');
        this.consultar();
        return;
      }
      this.finalizarProcesoAprobacion();
      return;
    }

    if (this.isReversingApproval) {
      this.finalizarReversion(resp);
      return;
    }

    if (resp.cod !== 'OK') {
      this.solicitudesAprobadasEnProceso = [];
      return;
    }

    super.postCommitEntityBean(resp);
    if (resp.cod === 'OK') {
      this.agregarOperacionesNoAprobadas(resp.loperacionNoAprobadas);
      this.rqMantenimientoOriginal = { ...this.rqMantenimiento, lstSucursales: resp.lstSucursales };
      this.rqMantenimiento = { ...this.rqMantenimientoOriginal };
      if (operacionesInconsistentes.length > 0) {
        this.continuarReporteDespuesReversion = true;
        this.reversarSolicitudesInconsistentes(operacionesInconsistentes, 'SE REVIRTIERON LAS SOLICITUDES INCONSISTENTES');
        return;
      }
      if (!this.isExecuteReporteEmail) {
        this.rqMantenimiento["lstSucursales"] = resp.lstSucursales;
        this.rqMantenimientoOriginal = { ...this.rqMantenimiento };
        this.ejecutarReporteEmail();
      }
    }
  }

  private tieneErroresProceso(resp: any): boolean {
    return !!(resp.errorsendemail || resp.errorempleado || resp.loperacionNoAprobadas?.some(operacion => operacion.requiereReversion === true));
  }

  private agregarOperacionesNoAprobadas(operaciones: any[] = []): void {
    if (!operaciones?.length) {
      return;
    }
    this.mostrarLovNoProcesados = true;
    for (const elem of operaciones) {
      if (!this.lstOpeNoAprobadas.some(item => item.csolicitud === elem.csolicitud)) {
        this.lstOpeNoAprobadas.push({
          csolicitud: elem.csolicitud,
          fsolicitud: elem.fsolicitud,
          identificacion: elem.identificacion,
          npersona: elem.npersona,
          operacion: elem.operacion,
          observacion: elem.observacion,
          requiereReversion: elem.requiereReversion
        });
      }
    }
  }

  private reversarSolicitudesInconsistentes(operaciones: any[], mensaje: string): void {
    // Solo el backend determina si una observación requiere reversión.
    const idsInconsistentes = new Set(operaciones.filter(operacion => operacion.requiereReversion === true).map(operacion => String(operacion.csolicitud)));
    const inconsistentes = this.solicitudesAprobadasEnProceso.filter(solicitud =>
      idsInconsistentes.has(String((solicitud as any).pk?.csolicitud ?? solicitud.pk))
    );
    if (inconsistentes.length === 0) {
      this.continuarReporteDespuesReversion = false;
      this.mostrarMensajeError(mensaje);
      return;
    }

    this.rqMantenimiento = { ...this.rqMantenimientoOriginal };
    delete this.rqMantenimiento.isreportesolicitud;
    delete this.rqMantenimiento.lstSucursales;
    this.isExecuteReporteEmail = false;
    this.isReversingApproval = true;

    const originales = inconsistentes.map(solicitud => this.clone(solicitud));
    this.lregistrosOriginales = this.clone(originales);
    this.lregistros = originales.map(solicitud => ({
      ...solicitud,
      cestatussolicitud: 'ENV',
      faprobacion: null,
      nactaresolucion: null,
      cusuarioaprobacion: null,
      mdatos: { ...(solicitud.mdatos || {}), isEnviar: false }
    }));
    this.lregistroseliminar = [];
    this.lmantenimiento = [];
    this.crearDtoMantenimiento();

    const rqMantenimiento = this.getRequestMantenimiento();
    this.enproceso = true;
    this.appService.dtoServicios.ejecutarRestMantenimiento(rqMantenimiento, {
      tabindex: this.tabindex,
      baseurl: environment.ZIMA_CORE_API
    }).subscribe({
      next: resp => {
        this.enproceso = false;
        this.respuestacore = resp;
        this.finalizarReversion(resp);
        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { limpiamsg: false, muestraexito: false });
        if (resp.cod === 'OK') {
          this.mostrarMensajeError(mensaje);
        }
      },
      error: error => {
        this.enproceso = false;
        this.isReversingApproval = false;
        this.appService.dtoServicios.manejoError(this.tabid, error);
        this.mostrarMensajeError('NO SE PUDO REVERSAR AUTOMÁTICAMENTE; VERIFIQUE EL ESTADO DE LAS SOLICITUDES');
      }
    });
  }

  private finalizarReversion(resp: any): void {
    if (resp.cod === 'OK') {
      super.postCommitEntityBean(resp);
      this.solicitudesAprobadasEnProceso = [];
      this.isReversingApproval = false;
      if (this.continuarReporteDespuesReversion) {
        this.continuarReporteDespuesReversion = false;
        this.rqMantenimiento = { ...this.rqMantenimientoOriginal };
        this.rqMantenimiento["lstSucursales"] = (this.rqMantenimientoOriginal as any)["lstSucursales"];
        this.ejecutarReporteEmail();
      } else {
        this.isExecuteReporteEmail = false;
        this.comentariogeneral = null;
        this.consultar();
      }
      return;
    }
    this.isReversingApproval = false;
    this.continuarReporteDespuesReversion = false;
    this.mostrarMensajeError('NO SE PUDO REVERSAR AUTOMÁTICAMENTE; VERIFIQUE EL ESTADO DE LAS SOLICITUDES');
  }

  private finalizarProcesoAprobacion(): void {
    this.rqMantenimiento = { ...this.rqMantenimientoOriginal };
    delete this.rqMantenimiento.isreportesolicitud;
    delete this.rqMantenimiento.lstSucursales;
    this.isExecuteReporteEmail = false;
    this.solicitudesAprobadasEnProceso = [];
    this.comentariogeneral = null;
    this.consultar();
  }

  mostrarDialogComentarioEsp(reg: SolicitudRetiroI) {
    this.selectRegistro(reg);
    this.ismostrarComentarioEspecifico = true;
  }

  confirmarComentarioEspecifico(isValid: boolean) {
    this.registro.nactaresolucion = this.comentariogeneral;
    this.actualizar();
    this.ismostrarComentarioEspecifico = false;
  }

  validarComentarioGeneral() {
    for (const solicitud of this.seleccionarSolicitudesAprobadas()) {
      this.selectRegistro(solicitud);
      this.registro.nactaresolucion = this.comentariogeneral;
      this.actualizar();
    }
  }
  //metodo para requerir numero de acta
  validarNumeroActa() {
    const numeroActa = this.comentariogeneral?.trim() ?? '';
    if (numeroActa.length === 0) {
      this.mostrarMensajeError("NÚMERO DE ACTA REQUERIDO")
      return true;
    }
    if (numeroActa.length > 100) {
      this.mostrarMensajeError("NÚMERO DE ACTA SOLO PERMITE 100 CARACTERES")
      return true;
    }
    return false;
  }

  queryLeft() {
    const rqConsulta = this.getRequestConsulta('A');
    const rq: Consulta = rqConsulta[this.alias];
    if (rq.pagina !== 0) {
      this.rowsPagination -= this.totaldefectoreg;
    } else {
      this.rowsPagination = this.totaldefectoreg;
    }
    this.ejecutarPersonalizado(rqConsulta);
  }
  queryRight() {
    const rqConsulta = this.getRequestConsulta('S');
    const rq: Consulta = rqConsulta[this.alias];
    if (rq.pagina !== 0) {
      this.rowsPagination += this.totaldefectoreg;
    }
    this.ejecutarPersonalizado(rqConsulta);
  }

  ejecutarPersonalizado(rq: any) {
    this.appService.dtoServicios.ejecutarConsultaRest(rq, { tabindex: this.tabindex, loading: true, baseurl: environment.ZIMA_CORE_API }).subscribe(resp => {
      this.enproceso = false;
      if (this.componentehijo.postQuery) {
        try {
          this.componentehijo.postQuery(resp);
        }
        catch (e) {
          console.log(e);
        }
      }
      this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { limpiamsg: this.limpiamsgprevios, muestraexito: false }); // solo presenta errores.
      this.respuestacore = resp;
      this.consulto = true;
    }, error => {
      this.appService.dtoServicios.manejoError(this.tabid, error);
      this.enproceso = false;
      this.consulto = false;
    });
  }
  /**
   * Metodo que permite la actualizacion del estado de solicitud
   * @param reg 
   * @param enviar 
   */
  cambiarEstadoRegistro(reg: any, enviar: boolean) {
    this.selectRegistro(reg);
    this.registro.mdatos = this.registro.mdatos || {};
    this.registro.mdatos.isEnviar = enviar;
    if (enviar) {
      this.registro.nactaresolucion = this.comentariogeneral;
      this.registro.cestatussolicitud = 'APR';
      this.registro.cusuarioaprobacion = this.appService.dtoServicios.mradicacion.cusuario;
      this.registro.faprobacion = this.fechaToInteger(this.fechaactual);
    } else {
      this.registro.cestatussolicitud = 'ENV';
      this.registro.faprobacion = null;
      this.registro.nactaresolucion = null;
      this.registro.cusuarioaprobacion = null;
    }
    this.actualizar();
    this.contadorAprobaciones();
  }

  aprobarTodasSolicitudes() {
    this.lregistros.forEach(element => {
      element.mdatos = element.mdatos || {};
      element.mdatos.isEnviar = true;
      element.nactaresolucion = this.comentariogeneral;
      element.cestatussolicitud = 'APR';
      element.cusuarioaprobacion = this.appService.dtoServicios.mradicacion.cusuario;
      element.faprobacion = this.fechaToInteger(this.fechaactual);
    });
    this.contadorAprobaciones();
  }

  contadorAprobaciones() {
    this.totalAprobaciones = 0;
    this.totalAprobaciones = this.seleccionarSolicitudesAprobadas().length;
  }

  contadorSolicitudEnviadas() {
    const aprobadas = this.seleccionarSolicitudesAprobadas();
    this.mostrarMensajeInfo(`SE ESTA APROBANDO  ${aprobadas.length} SOLICITUDES....`);
  }

  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.identificacion = reg.registro.identificacion;
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      // super.consultar();
    }
  }

  mostrarLovAgencias() {
    this.lovAgencias.showDialog();
  }

  fijarLovAgenciasSelected(reg: any) {
    this.mcampos.cagencia = reg.registro.pk.cagencia;
    this.mcampos.csucursal = reg.registro.pk.csucursal;
    this.mcampos.nsucursal = reg.registro.mdatos.nsucursal;
  }

  mostrarDialogoNoProcesados() {
    this.mostrarNoProcesados = true;
  }

  cerrarDialogoNoProcesados() {
    this.mostrarNoProcesados = false;
  }
}
