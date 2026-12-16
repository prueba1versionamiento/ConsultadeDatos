import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { EmpleadoCargoComponent } from './_empleadoCargo.component';
import { LovOperVistaComponent } from '../../../../../../vista/lov/oper/componentes/lov.operVista.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
  selector: 'app-empleado-contrato',
  templateUrl: '_empleadoContrato.html',
  standalone: true,
  imports: [SharedModule, LovOperVistaComponent, JasperModule, EmpleadoCargoComponent],
})
export class EmpleadoContratoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(EmpleadoCargoComponent, { static: true })
  cargos: EmpleadoCargoComponent;

  @ViewChild('lovpersona', { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(LovOperVistaComponent, { static: false })
  private lovOperacionVista: LovOperVistaComponent;

  @ViewChild('cambiofunciones', { static: false })
  private jasperComponent: JasperComponent;

  public ltiposcontrato: SelectItem[] = [{ label: '...', value: null }];

  public ltiporegimen: SelectItem[] = [{ label: '...', value: null }];

  public ljornada: SelectItem[] = [{ label: '...', value: null }];

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  public lcargos: any[] = []; //lista de cargos auxiliares

  public detallepersonaaux: any = {} //auxiliar para el detalle de la persona (parametrizar el jasper)

  public empleadoaux: any = {}; //auxiliar para conseguir el codigo de la sucursal

  public secuencia: any;

  public fechaModificacionLugar: any;

  public fechaInicioCambioLugar: number;

  public fechaModificacionCargo: any;

  public fechaInicioCargo: number;

  public numeroCedula: String;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuEmpleadoContrato', 'TTHUEMPLEADOCONTRATO', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.llenarAgencias();
  }

  ngAfterViewInit() {
    this.mcampos.camposfecha.fseleccion = null;
    this.mcampos.camposfecha.freclutamiento = null;
    this.mcampos.camposfecha.finiciocontrato = null;
    this.mcampos.camposfecha.ffincontrato = null;
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  actualizar() {
    this.registro.fseleccion = this.fechaToInteger(this.registro.mdatos.fseleccion);
    this.registro.freclutamiento = this.fechaToInteger(this.registro.mdatos.freclutamiento);
    this.registro.finiciocontrato = this.fechaToInteger(this.registro.mdatos.finiciocontrato);
    this.registro.ffincontrato = this.fechaToInteger(this.registro.mdatos.ffincontrato);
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

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.finiciocontrato desc', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TthuTipoContrato', 'nombre', 'ntipocontrato', 't.ctipocontrato=i.pk.ctipocontrato and t.pk.ccompania=i.pk.ccompania');
    consulta.addSubquery('TthuJornada', 'nombre', 'njornada', 't.cjornada=i.pk.cjornada and t.pk.ccompania=i.pk.ccompania');
    consulta.addSubquery('TthuTipoRegimen', 'nombre', 'nregimen', 't.ctiporegimen=i.pk');
    consulta.addSubquery('TthuEmpleadoContrato', 'activo', 'activo', 't.pk = i.pk');
    consulta.addSubqueryPorSentencia(`select e.fsalida from TthuEmpleadoEntradaSalida e where e.pk.cpersona = t.pk.cpersona and e.pk.fentrada = (select max(x.pk.fentrada) from TthuEmpleadoEntradaSalida x where x.pk.cpersona = t.pk.cpersona)`, 'fsalidaUltimoContrato');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if ("DETALLE" in resp) {
      this.detallepersonaaux = resp.DETALLE;
    }
    this.numeroCedula = resp.DETALLE.identificacion;
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
    super.consultar();
  }

  public crearDtoMantenimiento() {
    this.rqMantenimiento.mdatos.esCambioFuncionCargo = this.componentehijo.EmpleadoCargoComponent.esCambioFuncionCargo;
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
    if (resp.cod == 'OK') {
      this.consultar();
    }
  }

  fijarLovPersonaSelec(reg: any): void {
    if (!this.estaVacio(reg.registro)) {
      this.mfiltros.pk_cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.consultar();
    }
  }

  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  mostrarListaCargos(regContrato) {
    this.selectRegistro(regContrato);
    this.mostrarDialogoGenerico = false;
    this.cargos.mostrarDialogoLista = true;
  }

  /**Retorno de lov de operacion de vista. */
  fijarLovOperacionVistaSelec(reg: any): void {

    if (this.lovCreditos) {
      this.registro.coperacioncredito = reg.registro.coperacion;
      this.mcampos.nombrecredito = reg.registro.nombre;
      this.mcampos.cmodenacredito = reg.registro.cmoneda;
    } else {
      this.registro.coperacioncreditodecimos = reg.registro.coperacion;
      this.mcampos.nombrecreditodecimo = reg.registro.nombre;
      this.mcampos.cmodenacreditodecimo = reg.registro.cmoneda;
    }

  }

  /** Es para buscar directamente la consulta de p-dialog */
  fijarValorBusquedaOperacion(coperacion, value: boolean) {
    this.fijarTipo(value);
    this.lovOperacionVista.lconsulta = [];
    this.lovOperacionVista.mfiltros.pk = coperacion;
    this.lovOperacionVista.mfiltros.cestatus = 'ACT';
    this.lovOperacionVista.mfiltros.cpersona = 0;

    this.lovOperacionVista.consultarOperacionDirecto() // especial para este caso de consulta
  }

  private lovCreditos: boolean = true;
  private lovCreditosDecimos: boolean = false;
  private fijarTipo(esfondos: boolean) {
    if (esfondos) {
      this.lovCreditos = true;
      this.lovCreditosDecimos = false;
    } else {
      this.lovCreditos = false;
      this.lovCreditosDecimos = true;
    }
  }

  /**Muestra lov de operaciones a la vista para creditos a cuenta. */
  mostrarLovOperacionVistaCredito(): void {
    this.fijarTipo(true);
    this.lovOperacionVista.lconsulta = [];
    this.lovOperacionVista.mfiltros.cestatus = 'ACT';
    this.lovOperacionVista.mfiltros.cpersona = this.mfiltros.pk_cpersona;
    this.lovOperacionVista.mostrarDialogoPerona = false;
    this.lovOperacionVista.consultar();
    this.lovOperacionVista.showDialog();
  }

  /**Muestra lov de operaciones a la vista para creditos a cuenta. */
  mostrarLovOperacionVistaCreditoDecimos(): void {
    this.fijarTipo(false);
    this.lovOperacionVista.lconsulta = [];
    this.lovOperacionVista.mfiltros.cestatus = 'ACT';
    this.lovOperacionVista.mfiltros.cpersona = this.mfiltros.pk_cpersona;
    this.lovOperacionVista.mostrarDialogoPerona = false;
    this.lovOperacionVista.consultar();
    this.lovOperacionVista.showDialog();
  }

  cambiarvalor(valor) {
    if (valor.checked === false) {
      this.registro.coperacioncreditodecimos = null;
      this.mcampos.nombrecreditodecimo = '';
      this.mcampos.cmodenacreditodecimo = '';
    }
  }

  public descargarReporte(): void {

    this.jasperComponent.nombreReporteJasper = '14/cambiofunciones.jasper';
    this.jasperComponent.nombreArchivo = 'ACUERDO CAMBIO FUNCIONES ' + this.numeroCedula + '_' + this.fechaactualinteger;

    this.jasperComponent.parametros.ncompania = this.appService.dtoServicios.mradicacion.ncompania;
    this.jasperComponent.parametros.nempleado = this.detallepersonaaux.nombre;
    this.jasperComponent.parametros.identificacionempleado = this.detallepersonaaux.identificacion;
    this.jasperComponent.parametros.cpersonaempleado = this.registro.pk.cpersona;
    this.jasperComponent.generaReporteCore();

  }

  public descargarReporteProvisional(): void {

    this.jasperComponent.nombreReporteJasper = '14/acuerdoaceptacionprovisional.jasper';
    this.jasperComponent.nombreArchivo = 'ACUERDO ACEPTACION PROVISIONAL ' + this.numeroCedula + '_' + this.fechaactualinteger;

    this.jasperComponent.parametros.ncompania = this.appService.dtoServicios.mradicacion.ncompania;
    this.jasperComponent.parametros.nempleado = this.detallepersonaaux.nombre;
    this.jasperComponent.parametros.identificacionempleado = this.detallepersonaaux.identificacion;
    this.jasperComponent.parametros.cpersonaempleado = this.registro.pk.cpersona;
    this.jasperComponent.generaReporteCore();

  }

  llenarAgencias() {
    this.lagencias = [];
    this.lregistros = [];
    this.lagencias.push({ label: 'PRINCIPAL', value: '1' });
  }

  validarDatosFinalizacionContrato() {
    if (!this.estaVacio(this.registro.mdatos.ffincontrato)) {
      let fsalida = this.fechaToInteger(this.registro.mdatos.ffincontrato);
      if (this.estaVacio(this.registro.mdatos.fsalidaUltimoContrato)) {
        this.mostrarMensajeError('EL EMPLEADO NO TIENE REGISTRADA UNA FECHA DE SALIDA');
        return;
      }
      if (fsalida !== this.registro.mdatos.fsalidaUltimoContrato && (this.registro.mdatos.activo && !this.registro.activo)) {
        this.mostrarMensajeError('LA FECHA DE FINALIZACIÓN DE CONTRATO DEBE SER LA MISMA QUE LA DE SALIDA DEL EMPLEADO');
        return;
      }
    }
    this.actualizarFormulario();
    this.mostrarDialogoGenerico = false;
  }
}
