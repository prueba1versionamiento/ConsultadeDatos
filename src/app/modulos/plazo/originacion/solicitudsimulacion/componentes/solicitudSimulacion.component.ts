import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';

import { DatosGeneralesComponent } from '../tab/datosgenerales/componentes/_datosGenerales.component';
import { SolicitudComponent } from '../tab/datosgenerales/componentes/_solicitud.component';
import { DebitosComponent } from '../tab/datosgenerales/componentes/_debitos.component';

import { TablaAmortizacionComponent } from '../tab/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { FormaPagoComponent } from '../tab/formapago/componentes/_formaPago.component';
import { PersonasRelacionComponent } from '../tab/personasrelacion/componentes/_personasRelacion.component';
import { FirmantesComponent } from '../tab/firmantes/componentes/_firmantes.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { environment } from '../../../../../../environments/environment.prod';
import { ValidacionListasNegrasComponent } from '@cima/util/shared/componentes/validacionListasNegras.component';
import { Mantenimiento } from '@cima/libreria/servicios/cima-lib-dto.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { ValidadorHuellaTramitesComponent } from '@cima/modulos/biometria/huella/util/validadorhuellatramites/validadorHuellaTramites.component';

@Component({
  selector: 'app-solicitud-simulacion',
  templateUrl: 'solicitudSimulacion.html',
  standalone: true,
  imports: [SharedModule, ValidadorHuellaTramitesComponent, TablaAmortizacionComponent, PersonasRelacionComponent, LovPersonasComponent, JasperModule, FormaPagoComponent, FirmantesComponent,
    SolicitudComponent, DebitosComponent, DatosGeneralesComponent],
})
export class SolicitudSimulacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(DatosGeneralesComponent, { static: true })
  datosGeneralesComponent: DatosGeneralesComponent;

  @ViewChild(SolicitudComponent, { static: true })
  solicitudComponent: SolicitudComponent;

  @ViewChild(DebitosComponent, { static: true })
  debitosComponent: DebitosComponent;

  @ViewChild(TablaAmortizacionComponent, { static: true })
  tablaAmortizacionComponent: TablaAmortizacionComponent;

  @ViewChild(FormaPagoComponent, { static: true })
  formapago: FormaPagoComponent;

  @ViewChild(FirmantesComponent, { static: true })
  firmantes: FirmantesComponent;

  @ViewChild(PersonasRelacionComponent, { static: true })
  personasRelacionComponent: PersonasRelacionComponent;

  @ViewChild(ValidacionListasNegrasComponent, { static: true })
  private validalistasnegras: ValidacionListasNegrasComponent;

  @ViewChild('tblapagos', { static: false })
  public jasper: JasperComponent;

  private csolicitud = 0;

  public iniciosolicitud = false;
  public consultaVinculacionFamiliar = false;

  public listasnegras: any = [];

  public ltiposolicitud: SelectItem[] = [{ label: '...', value: null }];
  public esrenovacion = false;
  private montorenovacion = 0;
  private PERSONA_JURIDICA: string = 'J';
  private esSectorInstitucional: boolean = false;
  private esSectorInstitucionalValido: boolean = false;
  private codigoParametro: string = 'CODIGO_SECTOR_INST_EXCLUIDO';
  private listaDeSectorInstitucionales: any;
  public digitalizarDocumentos: boolean = false;

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'ABSTRACT', 'CREASOLICITUDINGRESO', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.consultarCatalogos();
    this.consultaVinculacionFamiliar = false;
  }

  ngAfterViewInit() {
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

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.fijarFiltrosConsulta();
    // Consulta datos.

    const conSol = this.solicitudComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.solicitudComponent.alias, conSol);

    const conPerRelacion = this.personasRelacionComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.personasRelacionComponent.alias, conPerRelacion);

    const conFormaPago = this.formapago.crearDtoConsulta();
    this.addConsultaPorAlias(this.formapago.alias, conFormaPago);

    const conDebito = this.debitosComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.debitosComponent.alias, conDebito);

    const conCheques = this.datosGeneralesComponent.cheques.crearDtoConsulta();
    this.addConsultaPorAlias(this.datosGeneralesComponent.cheques.alias, conCheques);

    const conFirmantes = this.firmantes.crearDtoConsulta();
    this.addConsultaPorAlias(this.firmantes.alias, conFirmantes);


  }

  private fijarFiltrosConsulta() {

    this.solicitudComponent.mfiltros.pk = this.csolicitud;
    this.solicitudComponent.mfiltros.cpersona = this.registro.cpersona;
    this.solicitudComponent.fijarFiltrosConsulta();

    this.debitosComponent.mfiltros.pk_csolicitud = this.csolicitud;
    this.debitosComponent.fijarFiltrosConsulta();

    this.datosGeneralesComponent.cheques.mfiltros.pk_csolicitud = this.csolicitud;
    this.datosGeneralesComponent.cheques.fijarFiltrosConsulta();

    this.formapago.mfiltros.pk_csolicitud = this.csolicitud;
    this.formapago.fijarFiltrosConsulta();

    this.personasRelacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
    this.personasRelacionComponent.fijarFiltrosConsulta();

    this.tablaAmortizacionComponent.mcampos.csolicitud = this.csolicitud;
    this.tablaAmortizacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
    this.tablaAmortizacionComponent.fijarFiltrosConsulta();
  }

  validarAsesores() {
    if (this.tran === 100 && this.mod === 6) {
      const rqconsulta: any = {};
      rqconsulta.CODIGOCONSULTA = 'DATOSDPF';
      rqconsulta.identificacion = this.lovPersonas.registro.identificacion;
      rqconsulta.tipoPersona = this.lovPersonas.registro.tp;
      this.appService.dtoServicios.ejecutarConsultaRest(rqconsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
        .subscribe(
          resp => {
            this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false });
            if (resp.cod !== 'OK') {
              return;
            }
            this.solicitudComponent.validaAsesor(resp);
          },
          error => {
            this.appService.dtoServicios.manejoError(this.tabid, error);
          });
    }
  }

  consultaSectorInstitucional() {
    this.esSectorInstitucional = false;
    this.esSectorInstitucionalValido = false; // Nueva variable para manejar validaciones específicas
    if ((this.tran === 100 || this.tran === 110) && this.mod === 6) {
      if (this.lovPersonas.registro.tp === this.PERSONA_JURIDICA && !this.estaVacio(this.lovPersonas.registro)) {
        this.lconsulta = [];
        const mfiltrosProd: any = { pk_cpersona: this.lovPersonas.registro.cpersona };
        const consultaProd = super.crearConsulta('TperPersonaDetalle', 'N', 't.nombre', mfiltrosProd, null);
        consultaProd.addSubquery('TplaParametros', 'texto', 'sectorinstitucialexc', `i.pk.codigo = '${this.codigoParametro}'`);
        this.addConsultaPorAlias('DETALLEPERJURID', consultaProd);
        this.appService.dtoServicios.ejecutarConsultaRest(this.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
          .subscribe(
            resp => {
              this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false });
              if (resp.cod !== 'OK') {
                return;
              }
              this.manejarRespuestaSectorInstitucional(resp);
            },
            error => {
              this.appService.dtoServicios.manejoError(this.tabid, error);
            }
          );
      } else if (this.lovPersonas.registro.tp !== this.PERSONA_JURIDICA) {
        if (this.tran === 110) {
          this.esSectorInstitucional = false;
          this.esSectorInstitucionalValido = false;
        }
      }
    }
  }

  manejarRespuestaSectorInstitucional(resp: any) {

    this.esSectorInstitucional = false;
    if (!this.estaVacio(resp)) {
      let sectoresInstitucionales = resp.DETALLEPERJURID.mdatos.sectorinstitucialexc != null ?
        resp.DETALLEPERJURID.mdatos.sectorinstitucialexc : "";
      this.listaDeSectorInstitucionales = sectoresInstitucionales.split(",");
      this.listaDeSectorInstitucionales.forEach(csector => {
        if (csector === resp.DETALLEPERJURID.csectorinstitucional) {
          this.esSectorInstitucional = true;
        }
      });

      if (this.tran === 100 && this.esSectorInstitucional) {
        this.esSectorInstitucionalValido = true;
      } else if (this.tran === 110) {
        this.esSectorInstitucionalValido = this.esSectorInstitucional;
      }
    }
  }
  validaFiltrosConsulta(): boolean {
    return this.solicitudComponent.validaFiltrosRequeridos() && this.debitosComponent.validaFiltrosRequeridos()
      && this.formapago.validaFiltrosRequeridos() && this.firmantes.validaFiltrosRequeridos() && this.personasRelacionComponent.validaFiltrosRequeridos();
  }

  /** Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (!this.consultaVinculacionFamiliar) {
      this.solicitudComponent.postQuery(resp);
      this.debitosComponent.postQuery(resp);
      this.datosGeneralesComponent.cheques.postQuery(resp);
      this.formapago.postQuery(resp);
      this.personasRelacionComponent.postQuery(resp);
      this.firmantes.postQuery(resp);
      if (this.csolicitud !== 0) {
        this.editable = false;
      }

      this.solicitudComponent.mfiltros.cpersona = this.solicitudComponent.registro.cpersona;
      this.personasRelacionComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
    }
    else {
      this.firmantes.mfiltros = {};
      this.consultaVinculacionFamiliar = false;
      this.limpiarMensajes();
      if (resp.cod === 'OK' && resp.TPERVINCULACIONFAMILIAR != null) {
        if (resp.TPERVINCULACIONFAMILIAR.length > 0) {
          let msj = '';
          try {
            const nombreFamiliar = resp.TPERVINCULACIONFAMILIAR[0].mdatos.npersonavinculada;
            const vinculoFamiliar = resp.TPERVINCULACIONFAMILIAR[0].mdatos.ntipovinculacion;
            msj = '(' + nombreFamiliar + ' ES ' + vinculoFamiliar + ')';
          } catch (error) {
            msj = '';
          }
          this.mostrarMensajeError('NO SE PUEDE CREAR UN DPF PARA LOS FAMILIARES DEL ASESOR. ' + msj);
          this.datosGeneralesComponent.deshabilitarEdicion();
        }

        if (resp.PLAZOSPRECANCELADOSINCREMENTOCAPITAL.length > 0) {
          // this.operacionunificada.lregistros= resp.PLAZOSPRECANCELADOSINCREMENTOCAPITAL;
          this.mostrarMensajeWarn('EL SOCIO TIENE OPERACIÓN(ES) PRECANCELADOS POR INCREMENTO DE CAPITAL, TIENE QUE SER REESTRUCTURADO EN UNA NUEVA OPERACIÓN');
        }
        if (resp.TSEGUSUARIODETALLE.length > 0) {
          try {
            const cpersonaUsuarioLogeado = resp.TSEGUSUARIODETALLE[0].cpersona;
            if (cpersonaUsuarioLogeado === this.solicitudComponent.registro.cpersona) {
              this.mostrarMensajeError('NO SE PUEDE CREAR UN DPF PARA EL MISMO ASESOR. ');
              this.datosGeneralesComponent.deshabilitarEdicion();
            }
          } catch (error) { }
        }
      }
    }
  }



  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento

    if (!this.estaVacio(this.mcampos.csolicitud)) {
      this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
    }

    if (this.tran === 100 && this.mod === 6) {
      if (this.esSectorInstitucional) {
        this.mostrarMensajeError('LA PERSONA JURIDICA PERTENECE AL SECTOR INSTITUCIONAL, NO SE PUEDE CREAR LA SOLICITUD DE DPF');
        return;
      }
    }

    if (this.tran === 110 && this.mod === 6) {
      if (!this.esSectorInstitucionalValido) {
        this.mostrarMensajeError('SOLO SE PERMITE CREAR DPF PARA PERSONAS JURIDICAS DEL SECTOR INSTITUCIONAL SOCIEDADES DE DEPOSITO');
        return;
      }
    }

    // si la tasa de la solicitud es mayor a la tasa de la solicitud aprueba el grupo APRO-TASA-EXTRA.
    this.rqMantenimiento.tasamaxima = this.solicitudComponent.regtasa.margennegociacion + this.solicitudComponent.tasaoriginal;

    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    this.rqMantenimiento.tasaoriginal = this.solicitudComponent.tasaoriginal;
    this.rqMantenimiento.cmodulo = 6;
    this.rqMantenimiento.ctransaccion = (this.tran === 100 || this.tran === 110 || this.tran === 101 || this.tran === 102) ? this.tran : 100;
    this.rqMantenimiento.essimulacion = false;
    this.rqMantenimiento.generarreporte = false;
    this.rqMantenimiento.capfreelance = this.datosGeneralesComponent.capfreelance;

    // this.rqMantenimiento.LISTAOPERACIONINCREMENTOCAPITAL= this.operacionunificada.getOperacionSeleccionada();

    if (!this.validaGrabar()) {
      return;
    }

    super.addMantenimientoPorAlias(this.solicitudComponent.alias, this.solicitudComponent.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.debitosComponent.alias, this.debitosComponent.getMantenimiento(2));
    super.addMantenimientoPorAlias(this.datosGeneralesComponent.cheques.alias, this.datosGeneralesComponent.cheques.getMantenimiento(3));
    const frmPago = this.formapago.getMantenimiento(4);
    const ingresos = [];
    frmPago.ins.forEach(ingreso => {
      if (ingreso.pk.csolicitud !== undefined) {
        if (ingreso.pk.csolicitud === 0) {
          delete ingreso.pk['csolicitud'];
        }
      }
      ingresos.push(ingreso);
    });
    frmPago.ins = ingresos;
    super.addMantenimientoPorAlias(this.formapago.alias, frmPago);
    super.addMantenimientoPorAlias(this.personasRelacionComponent.alias, this.personasRelacionComponent.getMantenimiento(5));
    super.addMantenimientoPorAlias(this.firmantes.alias, this.firmantes.getMantenimiento(6));
    const mantenimientoL = this.mantenimientoRenovacion();
    super.addMantenimientoPorAlias('RENOVACION', mantenimientoL);

    super.grabar({ multiplecommit: false, baseurl: environment.ZIMA_TRAMITES_API });
  }

  private mantenimientoRenovacion(): Mantenimiento {
    const mantenimiento = new Mantenimiento();
    mantenimiento.inicializar('TplaSolicitudRenovacion', 8);
    mantenimiento.ins = this.lregistros.filter(o => (o.renovacion === true)).map(o => {
      return {
        'pk.coperacion': o.coperacion,
        'pk.csolicitud': null,
        'impuestorendimiento': o.impRendFinanciero,
        'mensajedesembolso': null,
        'capital': o.capital,
        'interes': o.interes,
        'capitalizainteres': this.estaVacio(o.capitalizainteres) ? false : o.capitalizainteres
      };
    });
    return mantenimiento;
  }

  grabarSimulacion(): void {
    this.rqMantenimiento.generarreporte = false;
    this.ejecutaSimulacion();
  }

  descargarReporteTablaPagos(): void {
    this.llenaReporteParametros();
    this.rqMantenimiento.generarreporte = true;
    this.ejecutaSimulacion();
  }

  ejecutaSimulacion(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento

    if (!this.estaVacio(this.mcampos.csolicitud)) {
      this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
    }

    this.solicitudComponent.formvalidado = true;

    this.solicitudComponent.selectRegistro(this.solicitudComponent.registro);
    this.solicitudComponent.actualizar();

    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    this.rqMantenimiento.cmodulo = 6;
    this.rqMantenimiento.ctransaccion = 104;
    this.rqMantenimiento.essimulacion = true;
    this.rqMantenimiento.cpersona = this.mcampos.cpersona;

    if (!this.validaGrabar()) {
      return;
    }


    super.addMantenimientoPorAlias(this.solicitudComponent.alias, this.solicitudComponent.getMantenimiento(1));
    super.addMantenimientoPorAlias(this.debitosComponent.alias, this.debitosComponent.getMantenimiento(3));
    super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
  }

  registrarVerificacionListasNegras(event: any): void {
    this.lmantenimiento = [];
    super.addMantenimientoPorAlias(this.personasRelacionComponent.alias, this.personasRelacionComponent.getMantenimiento(5));

    this.rqMantenimiento.cmodulo = 6;
    this.rqMantenimiento.ctransaccion = 115;
    this.rqMantenimiento.cpersona = this.mcampos.cpersona;
    this.validalistasnegras.cargarMantenimiento(event, this.rqMantenimiento);
    super.grabar();
  }

  llenaReporteParametros(): void {
    this.jasper.nombreReporteJasper = '6/sim_tablaamortizacion.jasper';
    this.jasper.nombreArchivo = 'TABLA_PAGOS_SIM';

    // Agregar parametros
    this.jasper.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    this.jasper.parametros.oficina = this.appService.dtoServicios.mradicacion.nagencia;
    this.jasper.parametros.moneda = this.solicitudComponent.registro.mdatos.nmoneda;
    this.jasper.parametros.cuotas = this.solicitudComponent.registro.numerocuotas;
    this.jasper.parametros.monto = Number(this.solicitudComponent.registro.monto.toFixed(2));
    this.jasper.parametros.tasa = this.solicitudComponent.registro.tasa;
    this.jasper.parametros.frecuencia = this.solicitudComponent.registro.mdatos.nfrecuencia;

    this.jasper.agregarparametrosgenerales();
    this.jasper.agregarParametrosCore();
    this.rqMantenimiento.mdatos.parametros = this.jasper.parametros;
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  validaGrabar() {
    if (this.tran === 102) {
      if (this.lregistros.length == 0) {
        this.mostrarMensajeError('NO HAY OPERACIONES DISPONIBLES PARA REALIZAR LA RENOVACIÓN');
        return false;
      }
    }

    if (this.solicitudComponent.registro.monto === undefined || this.solicitudComponent.registro.monto <= 0) {
      this.mostrarMensajeError('INGRESE MONTO A INVERTIR');
      return false;
    }

    if (this.rqMantenimiento.ctransaccion !== 104 && !this.formapago.ingresoFormaPago()) {
      this.mostrarMensajeError('INGRESE FORMA DE PAGO');
      return false;
    }

    if (this.rqMantenimiento.ctransaccion !== 104 && !this.formapago.verificarCuentaPagoIntereses()) {
      this.mostrarMensajeError('SELECCIONE UNA CUENTA PARA LA ACREDITACION DEL CAPITAL');
      return false;
    }

    if ((this.solicitudComponent.registro.plazo !== '' && this.solicitudComponent.registro.plazo !== null) && this.solicitudComponent.registro.plazo < this.solicitudComponent.registro.mdatos.plazominimo) {
      this.mostrarMensajeError('EL PLAZO DE LA SOLICITUD NO PUEDE SER MENOR A ' + this.solicitudComponent.registro.mdatos.plazominimo);
      return false;
    }
    if ((this.solicitudComponent.registro.plazo !== '' && this.solicitudComponent.registro.plazo !== null) && this.solicitudComponent.registro.plazo > this.solicitudComponent.registro.mdatos.plazomaximo) {
      this.mostrarMensajeError('EL PLAZO DE LA SOLICITUD NO PUEDE SER MAYOR A ' + this.solicitudComponent.registro.mdatos.plazomaximo);
      return false;
    }
    // permite solicitudes con tasa menor
    // if (this.solicitudComponent.registro.tasa !== undefined && this.solicitudComponent.registro.tasa < this.solicitudComponent.tasaoriginal) {
    //  this.mostrarMensajeError('LA TASA DE LA SOLICITUD NO PUEDE SER MENOR A ' + this.solicitudComponent.tasaoriginal);
    //  return false;
    // }

    if (this.estaVacio(this.solicitudComponent.registro.tasa) && this.solicitudComponent.regtasa.margentasamaxima > 0 && this.solicitudComponent.registro.tasa > this.solicitudComponent.regtasa.margentasamaxima) {
      this.mostrarMensajeError('LA TASA DE LA SOLICITUD NO PUEDE SER MAYOR A ' + this.solicitudComponent.regtasa.margentasamaxima);
      return false;
    }
    // firmante
    return this.solicitudComponent.validaGrabar() && this.debitosComponent.validaGrabar()
      && this.formapago.validaGrabar() && this.personasRelacionComponent.validaGrabar();
  }

  public postCommit(resp: any) {
    if (this.rqMantenimiento.ctransaccion === 100 || this.rqMantenimiento.ctransaccion === 110 || this.rqMantenimiento.ctransaccion === 101 || this.rqMantenimiento.ctransaccion === 102) {
      if (resp.cod === 'OK') {
        this.iniciosolicitud = true;
        this.datosGeneralesComponent.deshabilitarEdicion();
      }
    }
    if (this.rqMantenimiento.ctransaccion === 104) {
      this.tablaAmortizacionComponent.postQuery(resp);
      this.solicitudComponent.mcampos.tasa = resp.tasa;
      this.solicitudComponent.mcampos.plazo = resp.plazo;
      this.solicitudComponent.mcampos.gastosliquidacion = resp.gastosLiquidacion;
      this.solicitudComponent.mcampos.gastosfinanciar = resp.gastosFinanciar;
      this.grabo = false;
    }

    const bytes = resp.reportebyte;
    if (resp.cod === 'OK' && bytes) {
      this.jasper.bytesPdf = bytes;
      if (this.jasper.formatoexportar == 'pdf') {
        this.jasper.mostrarDialogoGenerico = true;
      } else {
        this.descargarBytes(this.jasper.bytesPdf, 'xlsx', this.jasper.nombreArchivo);
      }
    }

    this.listasnegras = [];
    if (!this.estaVacio(resp.LISTASNEGRAS)) {
      this.listasnegras = resp.LISTASNEGRAS;
      this.validalistasnegras.validarlistas(resp);
    }
  }

  /** Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.consultaAlertasFatca = true;
    this.lovPersonas.showDialog();
  }

  /** Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.consultarVinculacion(reg.registro.cpersona);
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.identificacion = reg.registro.identificacion;

      this.solicitudComponent.registro.cpersona = reg.registro.cpersona;
      this.solicitudComponent.mfiltros.cpersona = reg.registro.cpersona;

      if (reg.registro.tp === 'N') {
        this.solicitudComponent.registro.firmadigital = this.digitalizarDocumentos ? reg.registro.firmadigital : false;
      } else {
        this.solicitudComponent.registro.firmadigital = false
      }

      this.debitosComponent.mcampos.cpersona = reg.registro.cpersona;
      this.formapago.tipopersona = reg.registro.tp;
      this.datosGeneralesComponent.tipopersona = reg.registro.tp;

      this.formapago.mcampos.cpersona = reg.registro.cpersona;
      this.personasRelacionComponent.mcampos.cpersona = reg.registro.cpersona;

      this.mcampos.nombre = reg.registro.nombre;
      this.csolicitud = 0;
      this.mcampos.csolicitud = null;

      this.datosGeneralesComponent.habilitarEdicion();
      this.solicitudComponent.selectRegistro(this.solicitudComponent.registro);

      this.consultarSaldosRenovacion();

      this.validarAsesores();

      this.consultaSectorInstitucional();
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const filtroespeccialproducto = { pk_ctipoproducto: 'in (select i.pk.ctipoproducto from TplaProducto i where t.pk.cmodulo = i.pk.cmodulo and i.permitesolicitud = 1)' };
    const mfiltrosProd: any = { pk_cmodulo: 6, activo: 1 };
    const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, {});
    consultaProd.cantidad = 100;
    this.addConsultaCatalogos('PRODUCTO', consultaProd, this.solicitudComponent.lproducto, super.llenaListaCatalogo, 'pk.cproducto');

    const mfiltrosTipoProd: any = { pk_cmodulo: 6, activo: 1 };
    const consultaTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.nombre', mfiltrosTipoProd, filtroespeccialproducto);
    consultaTipoProd.cantidad = 100;
    this.addConsultaCatalogos('TIPOPRODUCTO', consultaTipoProd, this.solicitudComponent.lproducto, this.llenarTipoProducto, '', this.componentehijo);

    const consultaFrec = super.crearConsulta('TgenFrecuencia', 'Y', 't.nombre', {}, {});
    consultaFrec.cantidad = 100;
    this.addConsultaCatalogos('FRECUENCIAS', consultaFrec, this.solicitudComponent.lfrecuenciainteres, super.llenaListaCatalogo, 'pk');

    const consultaTipoTamortizacion = super.crearConsulta('TplaTipoTablaAmortizacion', 'Y', 't.nombre', {}, {});
    consultaTipoTamortizacion.cantidad = 100;
    this.addConsultaCatalogos('TIPOTABLAAMORTIZACION', consultaTipoTamortizacion, this.solicitudComponent.ltablaamortizacion, super.llenaListaCatalogo, 'pk');

    const consultaBaseCalculo = super.crearConsulta('TgenBaseCalculo', 'Y', 't.nombre', {}, {});
    consultaBaseCalculo.cantidad = 100;
    this.addConsultaCatalogos('BASECALCULO', consultaBaseCalculo, this.solicitudComponent.lbasecalculo, super.llenaListaCatalogo, 'pk');

    const consultaRel = super.crearConsulta('TplaRelacionPersona', 'Y', 't.nombre', {}, {});
    consultaRel.cantidad = 100;
    this.addConsultaCatalogos('PERSONASRELACION', consultaRel, this.personasRelacionComponent.lrelacion, super.llenaListaCatalogo, 'pk');

    const consultaTiposolicitud = super.crearConsulta('TplaTipoSolicitud', 'Y', 't.nombre', {}, {});
    consultaTiposolicitud.cantidad = 50;
    this.addConsultaCatalogos('TIPOSOLICITUD', consultaTiposolicitud, this.ltiposolicitud, super.llenaListaCatalogo, 'pk');

    //PARAMETRIZACION DIGITALIZACION DE DOCUMENTOS
    const mfiltroparametros = {
      "pk_codigo": "DIGITALIZAR_DOCUMENTOS"
    };
    const consultaDigDocumentos = super.crearConsulta('TplaParametros', 'Y', 't.nombre', mfiltroparametros, null, null);
    this.addConsultaCatalogos('TPLAPARAMETROS', consultaDigDocumentos, null, null);

    this.ejecutarConsultaCatalogos();
  }

  public llenarTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    this.componentehijo.solicitudComponent.ltipoproductototal = pListaResp;
  }

  postQueryCatalogos(resp) {
    let ldigdocumentos = resp.TPLAPARAMETROS;
    if (ldigdocumentos && ldigdocumentos.length > 0) {
      this.digitalizarDocumentos = ldigdocumentos[0].texto === 'true' ? true : false;
    } else {
      this.digitalizarDocumentos = false;
    }

    if (resp.FRECUENCIAS) {
      this.solicitudComponent.lfrecuencias = resp.FRECUENCIAS;
    }
    if (resp.TIPOSOLICITUD) {
      this.mcampos.ctiposolicitud = (resp.TIPOSOLICITUD.length === 0) ? null : resp.TIPOSOLICITUD[0].pk;
      this.solicitudComponent.registro.ctiposolicitud = this.mcampos.ctiposolicitud;
      this.solicitudComponent.registro.renovacionconincremento = false;
      this.solicitudComponent.registro.renovacioncondisminucion = false;
      if (this.tran === 101 || this.tran === 102) {
        this.mcampos.ctiposolicitud = '2';
        this.actualizarTipoSolicitud();
      }
    }
  }

  consultarVinculacion(cpersonaVinculada) {
    this.consultaVinculacionFamiliar = true;
    const cusuarioLogeado = this.appService.dtoServicios.mradicacion.cusuario;
    this.fijarFiltrosConsulta();
    // this.firmantes.fijarFiltrosConsulta(this.csolicitud)
    this.firmantes.mfiltros.pk_csolicitud = this.csolicitud;
    let mfiltroparametros = {};
    // mfiltroparametros['pk_cpersona'] =  24387;
    mfiltroparametros['pk_cpersonavinculada'] = cpersonaVinculada;
    const consultaVinculacionFamiliar = super.crearConsulta('TperVinculacionFamiliar', 'Y', 't.pk.cpersona', mfiltroparametros, null);
    consultaVinculacionFamiliar.addFiltroEspecial('cpersona= (select  ud.cpersona  from TsegUsuarioDetalle ud where ud.pk_cusuario = \'' + cusuarioLogeado + '\')', '');
    consultaVinculacionFamiliar.addSubquery('TperPersonaDetalle', 'nombre', 'npersonavinculada', 'i.pk.cpersona = t.pk.cpersonavinculada');
    consultaVinculacionFamiliar.addSubquery('TperTipoVinculacion', 'nombre', 'ntipovinculacion', 'i.pk = t.ctipovinculacion');
    this.addConsultaPorAlias('TPERVINCULACIONFAMILIAR', consultaVinculacionFamiliar);


    const mfiltroparametrosPersona = {};
    /*mfiltroparametrosPersona['i.cpersona'] =  cpersonaVinculada;
    mfiltroparametrosPersona['t.copcionprecancelacion'] =  1;*/
    //  this.mfiltrosesp.cpersona = 'not in (select pu.pk from TplaUnificacionPlazos  pu  where po.cpersona=' + cpersonaVinculada + '  )';

    const mfiltrosespa = {
      'j.cpersona = ': cpersonaVinculada,
      't.pk = ': 'j.pk',
      't.copcionprecancelacion = ': 1,
      't.pk not in ': '(select pu.pk.coperacion from TplaUnificacionPlazos  pu where pu.aplicado=true and pu.pk.coperacion=t.pk)'
    };
    //   this.mfiltrosesp.cpersona = cpersonaVinculada ;


    const consultaOpereacionIncrementoCapital = super.crearConsulta('TplaOperacion j , TplaOperacionPrecancelacion ', 'Y', 't.pk', null, mfiltrosespa);
    consultaOpereacionIncrementoCapital.addSubquery('TplaOperacion', 'monto', 'monto', 'i.pk = t.pk ');
    consultaOpereacionIncrementoCapital.addSubquery('TplaOperacion', 'plazo', 'plazo', 'i.pk = t.pk ');
    consultaOpereacionIncrementoCapital.addSubquery('TplaOperacion', 'fcancelacion', 'fcancelacion', 'i.pk = t.pk ');
    consultaOpereacionIncrementoCapital.addSubquery('TplaPrecancelacionTasa', 'nombre', 'nprecancelacion', 'i.pk = t.copcionprecancelacion');


    // consultaOpereacionIncrementoCapital.addSubqueryPorSentencia('select td.nombre from TcajTipoDenominacion td, TcajDenominacion d where td.pk = d.ctipodenominacion and d.pk.cdenominacion = t.pk.cdenominacion', 'ndenominacion');
    // consultaOpereacionIncrementoCapital.addSubqueryPorSentencia('select po.pk from TplaOperacion po ,TplaUnificacionPlazos  pu  where t.pk=po.pk  and po.cpersona = '+ cpersonaVinculada, 'ndenominacion');

    this.addConsultaPorAlias('PLAZOSPRECANCELADOSINCREMENTOCAPITAL', consultaOpereacionIncrementoCapital);



    const mfiltroparametrosPersonaUsuario = {};
    mfiltroparametrosPersonaUsuario['pk_cusuario'] = cusuarioLogeado;
    const consultaPersonaUsuario = super.crearConsulta('TsegUsuarioDetalle', 'Y', null, mfiltroparametrosPersonaUsuario, null);
    this.addConsultaPorAlias('TSEGUSUARIODETALLE', consultaPersonaUsuario);

    super.consultar();
  }

  public consultarSaldosRenovacion(params?: { esincremento?: boolean; plazoSolicitud?: number; control: number; actualizarMonto?: boolean }): boolean {
    if (!this.esrenovacion) return;
    if (this.estaVacio(this.mcampos.cpersona)) return;

    if (this.tran == 101) {
      return this.consultarSaldosRenovacionCancelados();
    }
    if (this.tran == 102) {
      return this.consultarSaldosRenovacionEndosadas();
    }

    let penalizartasa = true;
    // let continuaConsulta = true;
    // let ldpfrenovados: any[] = [...this.lregistros];

    // if (!this.estaVacio(params)) {
    //   switch (params.control) {
    //     case 1:
    //       if (!this.estaVacio(params.esincremento) && params.esincremento) {
    //         penalizartasa = false;
    //       }
    //       break;
    //     case 2:
    //       if (!this.estaVacio(params.plazoSolicitud)) {
    //         const lplazos: any[] = this.lregistros.filter(o => { return params.plazoSolicitud > o.plazo && o.renovacion == true });
    //         ldpfrenovados = this.lregistros.filter(o => { return o.renovacion == true });
    //         if (ldpfrenovados.length > 0 && ldpfrenovados.length == lplazos.length) {
    //           penalizartasa = false;
    //         } else {
    //           continuaConsulta = false;
    //           const ldpf: any[] = this.lregistros.filter(o => { return o.capital == o.capitalConPenalizacion });
    //           if (ldpf.length > 0) {
    //             continuaConsulta = true;
    //           }
    //         }
    //       } else {
    //         continuaConsulta = false;
    //       }
    //       break;

    //     default:
    //       break;
    //   }
    // }

    // if (!continuaConsulta) return continuaConsulta;

    // this.lregistros = [];

    const rqConsulta: any = {};
    rqConsulta.CODIGOCONSULTA = "SALDORENOVACION";
    rqConsulta.cpersona = this.mcampos.cpersona;
    rqConsulta.penalizartasa = penalizartasa;
    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API, loading: true })
      .subscribe((resp) => {
        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
        if (resp.cod !== "OK") return;

        // if (ldpfrenovados.length > 0) {
        //   resp.LOPER.forEach(o => {
        //     let [operacionPlazo] = ldpfrenovados.filter(r => { return r.coperacion == o.coperacion });
        //     if (this.estaVacio(operacionPlazo)) return;
        //     o.renovacion = operacionPlazo.renovacion;
        //     o.capitalizainteres = operacionPlazo.capitalizainteres;
        //   });
        // }
        this.lregistros = resp.LOPER;

        // if (!this.estaVacio(params) && params.actualizarMonto) {
        //   this.actualizarMontoRenovacion();
        // }

      },
        (error) => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        }
      );
    return true;
  }

  public consultarSaldosRenovacionCancelados(): boolean {
    if (!this.esrenovacion) return;
    if (this.estaVacio(this.mcampos.cpersona)) return;

    const rqConsulta: any = {};
    rqConsulta.CODIGOCONSULTA = "SALDORENOVACIONCANCELADO";
    rqConsulta.cpersona = this.mcampos.cpersona;
    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API, loading: true })
      .subscribe((resp) => {
        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
        if (resp.cod !== "OK") return;

        this.lregistros = resp.LOPER;

      },
        (error) => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        }
      );
    return true;
  }

  public consultarSaldosRenovacionEndosadas(): boolean {
    if (!this.esrenovacion) return;
    if (this.estaVacio(this.mcampos.cpersona)) return;

    const rqConsulta: any = {};
    rqConsulta.CODIGOCONSULTA = "SALDORENOVACIONENDOSADO";
    rqConsulta.cpersona = this.mcampos.cpersona;
    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API, loading: true })
      .subscribe((resp) => {
        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
        if (resp.cod !== "OK") return;

        this.lregistros = resp.LOPER;

      },
        (error) => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        }
      );
    return true;
  }

  public actualizarPorVerificacionPlazo() {
    this.actualizarMontoRenovacion();
    // let plazo: number = this.estaVacio(this.datosGeneralesComponent.solicitud.registro.plazo) ? null : parseInt(this.datosGeneralesComponent.solicitud.registro.plazo);
    // this.consultarSaldosRenovacion({ plazoSolicitud: plazo, control: 2, actualizarMonto: true });
  }

  public actualizarMontoRenovacion() {

    let tomaCapital: boolean = false;
    let tomaSinCapital: boolean = false;
    const plazo: number = this.estaVacio(this.solicitudComponent.registro.plazo) ? null : parseInt(this.solicitudComponent.registro.plazo);

    if (this.solicitudComponent.registro.renovacionconincremento === true) {
      const lplazos: any[] = this.lregistros.filter(o => { return plazo > o.plazo && o.renovacion == true });
      const ldpfrenovados = this.lregistros.filter(o => { return o.renovacion == true });
      if (ldpfrenovados.length > 0 && ldpfrenovados.length == lplazos.length) {
        tomaCapital = true;
      }
    }
    if (this.solicitudComponent.registro.renovacioncondisminucion === true) {
      const lplazos: any[] = this.lregistros.filter(o => { return plazo < o.plazo && o.renovacion == true });
      const ldpfrenovados = this.lregistros.filter(o => { return o.renovacion == true });
      if (ldpfrenovados.length > 0 && ldpfrenovados.length == lplazos.length) {
        tomaSinCapital = true;
      }
    }

    this.montorenovacion = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const r: any = this.lregistros[i];
        let capital = r.capital;

        if (this.solicitudComponent.registro.renovacioncondisminucion === true || r.capitalizainteres || tomaSinCapital) {
          capital = r.capitalConPenalizacion;
        }

        if (this.solicitudComponent.registro.renovacionconincremento === true || tomaCapital) {
          capital = r.capital;
        }


        if (r.renovacion) {
          this.montorenovacion = this.montorenovacion + capital;
        } else {
          r.capitalizainteres = false;
        }
        if (r.capitalizainteres) {
          const interes: number = this.estaVacio(r.interes) ? 0 : r.interes;
          const imprendfinanciero: number = this.estaVacio(r.impRendFinanciero) ? 0 : r.impRendFinanciero;
          this.montorenovacion = this.montorenovacion + interes - imprendfinanciero;
        }
      }
    }
    if (this.tran == 101) {
      this.solicitudComponent.registro.debito = this.montorenovacion;
    } else {
      this.solicitudComponent.registro.renovacion = this.montorenovacion;
    }
    this.solicitudComponent.registro.monto = this.montorenovacion;
    this.solicitudComponent.mcampos.montorenovacion = this.montorenovacion;
    this.solicitudComponent.sumarMontos();
  }

  public actualizarTipoSolicitud() {
    this.solicitudComponent.registro.ctiposolicitud = this.mcampos.ctiposolicitud;
    if (this.mcampos.ctiposolicitud == '2') { // renovacion
      this.esrenovacion = true;
      this.consultarSaldosRenovacion();
    } else {
      this.esrenovacion = false;
      this.solicitudComponent.registro.renovacionconincremento = false;
      this.solicitudComponent.registro.renovacioncondisminucion = false;
      this.lregistros = [];
    }
    this.datosGeneralesComponent.esrenovacion = this.esrenovacion;
    this.actualizarMontoRenovacion();
  }

  public limpiarRenovaciones() {
    if (this.estaVacio(this.solicitudComponent.registro.monto)) {
      // this.lregistros.forEach(o => {
      //   o.renovacion = false;
      //   o.capitalizainteres = false;
      // });
      this.actualizarMontoRenovacion();
    }
  }

}
