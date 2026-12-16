import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovOperPlazoComponent } from '@cima/modulos/plazo/lov/oper/componentes/lov.operPlazo.component';
import { DocsTramitesComponent } from '@cima/modulos/documentos/util/docstramites/componentes/docsTramites.component';
import { ValidadorHuellaTramitesComponent } from '@cima/modulos/biometria/huella/util/validadorhuellatramites/validadorHuellaTramites.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';
import { CuestionarioSegDesgravamentModule } from '@cima/modulos/tarjetacredito/mantenimiento/preguntassegurodesgravamen/cuestionarioSegDesgravamenTarjeta.module';

@Component({
  selector: 'app-reemision-docs-plazo',
  templateUrl: 'reemisionDocsPlazo.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, JasperModule, LovOperPlazoComponent, DocsTramitesModule, ValidadorHuellaTramitesComponent, CuestionarioSegDesgravamentModule],
})
export class ReemisionDocsPlazoComponent extends BaseComponent implements OnInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;


  @ViewChild(LovOperPlazoComponent, { static: false })
  private lovOperacion: LovOperPlazoComponent;

  @ViewChild('tblapagos', { static: false })
  public jasper: JasperComponent;

  @ViewChild(JasperComponent, { static: false })
  public licitudfondos: JasperComponent;

  @ViewChild('certdep', { static: false })
  public jasperpagare: JasperComponent;

  @ViewChild('transferencia', { static: false })
  public jaspertransferencia: JasperComponent;

  @ViewChild('boletos', { static: false })
  public jasperboleto: JasperComponent;

  @ViewChild(JasperComponent, { static: false })
  public fiscal: JasperComponent;

  //Para manejar los nuevos reportes
  @ViewChild('reporteCRS', { static: false })
  public reporteCRS: DocsTramitesComponent;

  @ViewChild('tablapagos', { static: false })
  public tablapagos: DocsTramitesComponent;

  @ViewChild('certdeposito', { static: false })
  public certdeposito: DocsTramitesComponent;

  @ViewChild('especieFiscal', { static: false })
  public especieFiscal: DocsTramitesComponent;

  @ViewChild('licitudComponente', { static: false })
  public licitudComponente: DocsTramitesComponent;

  @ViewChild('boletosComponente', { static: false })
  public boletosComponente: DocsTramitesComponent;

  @ViewChild('ordenPagoComponente', { static: false })
  public ordenPagoComponente: DocsTramitesComponent;

  @ViewChild(ValidadorHuellaTramitesComponent, { static: true })
  validaHuellaTramiteComponent: ValidadorHuellaTramitesComponent;

  mostrarLicitudFondos = false;
  operacionTienePremio = false;
  controlSolicitudPerdida = false;
  mostrarOperacionRenovable = false;
  montomaximoPermitidoLavadoActivos = 0;
  controlEspecies = false;
  esPersonaNatural = false;
  esPersonaJuridica = false;
  existePlazo = false;
  grabadolicitudFondos = false
  tieneboletos = false;
  private tplaoperacion = null;
  private secuenciaDocumentoLicitud = 0;
  public fechaReporteLicitudActualizado = 0;
  public fechaReporteLicitudActualizado_v2 = 0;

  public lnivel: SelectItem[] = [{ label: '...', value: null }];

  //Seccion para la impresion de reportes
  cdocumentotareaTablaP: number = 1;
  cdocumentotareaLicitud: number = 2;
  cdocumentotareaCRS: number = 3;
  cdocumentotareaTransfe: number = 4;
  cdocumentotareaPoliza: number = 5;
  cdocumentotareaEspecie: number = 6;
  cdocumentotareaBoleto: number = 7;
  cdocumentotareaOrdenPago: number = 8;
  esplazo: boolean = true;
  nproducto: string = null;
  reemision: boolean = true;

  //control de especie
  especieControl: any;

  //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
  porcentajeCompresion: string = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'CARTERAVENCIDA', false, false);
    this.componentehijo = this;
    this.mostrarLicitudFondos = false;
  }

  ngOnInit() {
    super.init(this.formFiltros);

    this.mfiltros.ffin = this.fechaactual;
    this.consultarparametros();
    this.consultarCatalogos();
  }

  crearNuevo() {
  }

  actualizar() {
  }

  eliminar() {
  }

  cancelar() {
  }

  // Inicia CONSULTA *********************
  consultar() {
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  consultarparametros() {
    const mfiltroparametros = {};
    mfiltroparametros['pk.codigo'] = 'MONTOMAXIMOLAVADOACTIOS';
    const consultaParamMontoMaximo = super.crearConsulta('TgenParametros', 'N', 't.pk', null, null, mfiltroparametros);
    this.addConsultaPorAlias('TGENPARAMETROS', consultaParamMontoMaximo);

    const mfiltrop = {};
    mfiltrop['pk.codigo'] = 'PORCENTAJE_COMPRESION_PDF';
    const consultaParam = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrop, null);
    this.addConsultaPorAlias('PORCENCOMPRESION', consultaParam);

    super.consultar();
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const valorParametro = { 'pk.codigo': 'FECHA_LICITUD_ACTUALIZACION' };
    const consultaParamFecha = super.crearConsulta('TgenParametros', 'N', 't.pk', null, null, valorParametro);
    this.addConsultaCatalogos('FECHAREPORTESLICITUD', consultaParamFecha, null, null);

    const valorParam = { 'pk.codigo': 'FECHA_LICITUD_ACTUALIZACION_V2' };
    const consultaParamFecha_v2 = super.crearConsulta('TgenParametros', 'N', 't.pk', null, null, valorParam);
    this.addConsultaCatalogos('FECHAREPORTESLICITUD_V2', consultaParamFecha_v2, null, null);

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    if (resp.FECHAREPORTESLICITUD) {
      this.fechaReporteLicitudActualizado = resp.FECHAREPORTESLICITUD?.numero;
    }
    if (resp.FECHAREPORTESLICITUD_V2) {
      this.fechaReporteLicitudActualizado_v2 = resp.FECHAREPORTESLICITUD_V2?.numero;
    }
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.especieControl = null;
    this.controlEspecies = false;
    this.operacionTienePremio = false;
    this.tieneboletos = false;
    this.controlSolicitudPerdida = false;
    if (resp.cod === 'OK') {
      this.existePlazo = true;
      if (typeof (resp.TGENPARAMETROS) != "undefined") {
        this.montomaximoPermitidoLavadoActivos = resp.TGENPARAMETROS.numero;
      }
      if (typeof (resp.PREMIO) != "undefined") {
        if (resp.PREMIO != null) {
          this.operacionTienePremio = true;
        }
      }
      if (typeof (resp.ESPECIECONTROL) != "undefined") {
        if (resp.ESPECIECONTROL != null) {
          if (resp.ESPECIECONTROL.numespecie == null || resp.ESPECIECONTROL.numespecie == "") {
            this.controlEspecies = true;
          } else {
            this.especieControl = resp.ESPECIECONTROL;
          }
        } else {
          this.controlEspecies = true;
        }
      }

      if (typeof (resp.SOLICITUDPERDIDA) != "undefined") {
        if (resp.SOLICITUDPERDIDA != null) {
          this.controlSolicitudPerdida = true;
        } else {
          this.controlSolicitudPerdida = false;
        }
      }

      if (typeof (resp.LICITUDFONDO) != "undefined") {
        if (resp.LICITUDFONDO.length > 0) {
          this.grabadolicitudFondos = true; //no se graba la licitud de fondos ya existe anteriormente
          this.secuenciaDocumentoLicitud = resp.LICITUDFONDO[0].secuenciadocumentolicitud;
        }
      }

      if (typeof (resp.BOLETOS) != "undefined") {
        if (resp.BOLETOS.length > 0) {
          this.tieneboletos = true;
        }
      }

      if (resp.PORCENCOMPRESION) {
        this.porcentajeCompresion = resp.PORCENCOMPRESION?.texto;
      }

      if (resp.FECHAREPORTESLICITUD) {
        this.fechaReporteLicitudActualizado = resp.FECHAREPORTESLICITUD?.numero;
      }
    }

  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public postCommit(resp: any) {
  }
  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacionPlazo(): void {
    this.lovOperacion.showDialogPersona();
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacion(): void {
    if (this.estaVacio(this.mfiltros.cpersona)) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    this.mostrarOperacionRenovable = false;
    this.mostrarLicitudFondos = false;
    this.lovOperacion.mfiltros.cpersona = this.mfiltros.cpersona;
    this.lovOperacion.showDialog();

  }


  consultarPersona(cpersona) {
    this.lovPersonas.mfiltros.pk_cpersona = cpersona;
    this.lovPersonas.consultar();
  }


  fijarlovpersona(event: any) {
    if (this.mcampos.firmadigital) {
      this.validaHuellaTramiteComponent.fijarDatosPersona(event[0], false, 'consultarPremio', false);
      setTimeout(() => {
        this.validaHuellaTramiteComponent.cambioEstadoHuella(this.mcampos.firmadigital);
        if (!this.validaHuellaTramiteComponent.pasaValidaciones()) return;
      }, 200);
    }
  }

  public manejarDatosLovOperacionPlazo(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.consultarPersona(resp.OPERACION[0].cpersona)
    this.limpiarMensajes();
    this.mostrarLicitudFondos = false;
    this.existePlazo = false;
    this.tplaoperacion = resp.TPLAOPERACION[0];

    this.mfiltros.cpersona = resp.OPERACION[0].cpersona;
    this.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
    this.mcampos.nmoneda = resp.OPERACION[0].nmoneda;
    this.mcampos.coperacionrenovable = resp.TPLAOPERACION[0].coperacionrenovacion;
    this.mcampos.numeroRenovacion = resp.TPLAOPERACION[0].numerorenovacion;
    this.mcampos.cagencia = resp.TPLAOPERACION[0].cagencia;
    this.mcampos.csucursal = resp.TPLAOPERACION[0].csucursal;
    this.mcampos.firmadigital = resp.TPLAOPERACION[0].firmadigital;

    //DATOS DE VENTANILLA EXTENSION
    this.mcampos.cventanillaext = resp.TPLAOPERACION[0].cventanillaext;
    if (resp.TPLAOPERACION[0].monto >= this.montomaximoPermitidoLavadoActivos) {
      if (this.tplaoperacion.coperacionrenovacion != null) {
        this.mostrarMensajeInfo("OPERACIÓN RENOVADA NO SE IMPRIME LICITUD DE FONDOS")
      } else {
        this.mostrarLicitudFondos = true;
      }
    }
    if (resp.TPLAOPERACION[0].coperacionrenovacion != null) {
      this.mostrarOperacionRenovable = true;
    }
    if (resp.OPERACION[0].tipoidentificacion == 'C' || resp.OPERACION[0].tipoidentificacion == 'P' || resp.OPERACION[0].tipoidentificacion == 'F')
      this.esPersonaNatural = true;
    if (resp.OPERACION[0].tipoidentificacion == 'R')
      this.esPersonaJuridica = true;
    this.nproducto = resp.TPLAOPERACION[0].n_producto;
  }


  /**Retorno de lov de operacion. */
  fijarLovOperacionPlazoSelec(reg: any): void {
    this.validaHuellaTramiteComponent.fijarDatosPersona(reg.registro.mcampos.regpersona, false, 'consultarPremio', false);
    this.limpiarMensajes();
    this.mostrarLicitudFondos = false;
    this.existePlazo = false;
    this.tplaoperacion = reg.registro;
    this.mcampos.tipopersona = reg.registro.mcampos.tipopersona;
    this.mfiltros.cpersona = reg.registro.mcampos.cpersona;
    this.mcampos.cpersona = reg.registro.mcampos.cpersona;
    this.mcampos.coperacion = reg.registro.coperacion;
    this.mcampos.cmoneda = reg.registro.cmoneda;
    this.mcampos.nmoneda = reg.registro.nmoneda;
    this.mcampos.coperacionrenovable = reg.registro.coperacionrenovable;
    this.mcampos.numeroRenovacion = reg.registro.numeroRenovacion;
    this.mcampos.cagencia = reg.registro.cagencia;
    this.mcampos.csucursal = reg.registro.csucursal;
    this.mcampos.identificacion = reg.registro.mcampos.identificacion;
    if (reg.registro.monto >= this.montomaximoPermitidoLavadoActivos) {
      if (this.tplaoperacion.coperacionrenovable != null) {
        this.mostrarMensajeInfo("OPERACIÓN RENOVADA NO SE IMPRIME LICITUD DE FONDOS")
      } else {
        this.mostrarLicitudFondos = true;
      }
    }
    if (reg.registro.coperacionrenovable != null) {
      this.mostrarOperacionRenovable = true;
    }
    if (this.mcampos.tipopersona == 'N')
      this.esPersonaNatural = true;
    if (this.mcampos.tipopersona == 'J')
      this.esPersonaJuridica = true;
    this.nproducto = this.tplaoperacion.nproducto;
    this.mcampos.firmadigital = this.tplaoperacion.firmadigital;

    //DATOS DE VENTANILLA EXTENSION
    this.mcampos.cventanillaext = this.tplaoperacion.cventanillaext;

    setTimeout(() => {
      this.validaHuellaTramiteComponent.cambioEstadoHuella(reg.registro.firmadigital);
      if (!this.validaHuellaTramiteComponent.pasaValidaciones()) return;
    }, 200);
  }

  consultarPremio() {
    const mfiltroparametros = {};
    mfiltroparametros['pk.coperacion'] = this.mcampos.coperacion;;
    const consultaPremio = super.crearConsulta('TplaPremio', 'N', 't.pk', null, null, mfiltroparametros);
    this.addConsultaPorAlias('PREMIO', consultaPremio);

    const mfiltroparametrosEspecie = { 'vigente': true };
    mfiltroparametrosEspecie['coperacion'] = this.mcampos.coperacion;;
    const consultaEspecie = super.crearConsulta('TgenEspecieControl', 'N', 't.coperacion', null, null, mfiltroparametrosEspecie);
    this.addConsultaPorAlias('ESPECIECONTROL', consultaEspecie);

    const mfiltrosolicitudparametros = {};
    mfiltrosolicitudparametros['pk'] = this.mcampos.coperacion;;
    const consultaSolicitudPerdida = super.crearConsulta('TplaSolicitudPerdida', 'N', 't.pk', null, null, mfiltrosolicitudparametros);
    this.addConsultaPorAlias('SOLICITUDPERDIDA', consultaSolicitudPerdida);

    const mfiltrosoperacionLicitud = {
      "t.numerolicitud =": "tp.pk",
      "tp.pk = ": "'" + this.mcampos.coperacion + "'"
    };
    const consultaLicitud = super.crearConsulta('TplaOperacion tp, TgenLicitudFondos ', 'Y', 't.numerolicitud', null, mfiltrosoperacionLicitud);
    this.addConsultaPorAlias('LICITUDFONDO', consultaLicitud);

    const mfiltrosBoletos = {
      "t.coperacionexterno = ": "'" + this.mcampos.coperacion + "'"
    };
    const consultaboletos = super.crearConsulta('TvisSorteoBoleto', 'Y', 't.coperacionexterno', null, mfiltrosBoletos);
    this.addConsultaPorAlias('BOLETOS', consultaboletos);
    super.consultar();
  }

  descargarReporteCertificado(): void {
    this.jasperpagare.nombreReporteJasper = '6/certificadoDepositoPlazoFijoEspecie.jasper';
    this.jasperpagare.nombreArchivo = 'CERTIFICADO_DEPOSITO_PLAZO_FIJO_ESPECIE' + this.mcampos.coperacion;
    // Agregar parametros
    this.jasperpagare.parametros.coperacion = this.mcampos.coperacion;
    this.jasperpagare.generaReporteCoreEspecie(this.appService.dtoServicios.mradicacion.csucursal, this.appService.dtoServicios.mradicacion.cagencia, 'DPFCERT', this.mcampos.coperacion);
  }

  descargarReportePremio(): void {
    this.jasper.encerar();
    this.jasper.nombreReporteJasper = '6/ActaEntregaPremio.jasper';
    this.jasper.nombreArchivo = 'ACTA_PREMIO';
    this.jasper.parametros.coperacion = this.mcampos.coperacion;
    this.jasper.generaReporteCore();
  }

  descargarOrdenPago(): void {
    this.fiscal.encerar();
    this.fiscal.rqMantenimiento.coperacion = this.mcampos.coperacion
    this.fiscal.nombreReporteJasper = '6/orden_pago.jasper';
    this.fiscal.nombreArchivo = 'ORDER_PAGO' + this.mcampos.coperacion;
    // Agregar parametros
    this.fiscal.parametros.coperacion = this.mcampos.coperacion;
    this.fiscal.generaReporteCore(6, 600);
  }

  generarSolicitudPerdida() {
    this.jasper.encerar();
    this.jasper.nombreReporteJasper = '6/Solicitud_Perdida_DPF.jasper';
    this.jasper.nombreArchivo = 'SOLICITUD PERDIDA ' + this.mcampos.coperacion;
    this.jasper.parametros.coperacion = this.mcampos.coperacion;
    this.jasper.generaReporteCore();
  }

  descargarReporteTransferencia(): void {
    this.jaspertransferencia.nombreReporteJasper = '5/solicitud_transferencia_sorteo.jasper';
    this.jaspertransferencia.nombreArchivo = 'TRANSFERENCIA SORTEO' + this.mcampos.coperacion;
    // Agregar parametros
    this.jaspertransferencia.parametros.coperacionexterno = this.mcampos.coperacion;
    this.jaspertransferencia.generaReporteCore();
  }

  descargarNuevoReporteCRS() {

    this.reporteCRS.mcampos.idrelacionado = String(this.mcampos.coperacion);
    this.reporteCRS.mcampos.csolicitud = String(this.tplaoperacion.csolicitud);

    if (this.esPersonaNatural) {
      this.reporteCRS.mcampos.nombreReporteJasper = '3/residenciafiscalPersonasNaturales.jasper';
      this.reporteCRS.mcampos.nombreArchivo = 'RESIDENCIA_FISCAL_NATURALES_' + this.mfiltros.cpersona;
    }
    if (this.esPersonaJuridica) {
      this.reporteCRS.mcampos.nombreReporteJasper = '3/residenciafiscalSociedades.jasper';
      this.reporteCRS.mcampos.nombreArchivo = 'RESIDENCIA_FISCAL_SOCIEDADES_' + this.mfiltros.cpersona;
    }
    if (this.reporteCRS.mcampos.nombreReporteJasper != undefined && this.reporteCRS.mcampos.nombreReporteJasper != "") {
      //Enceramos los parametros
      this.reporteCRS.mcampos.parametros = {};
      this.reporteCRS.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
      this.reporteCRS.mcampos.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
      this.reporteCRS.mcampos.parametros.cpersona = this.mfiltros.cpersona + '|long';
      this.reporteCRS.mcampos.parametros.nproducto = this.nproducto;
      //Puntos para la firma del documento
      this.reporteCRS.mcampos.posx = 400;
      this.reporteCRS.mcampos.posy = 150;
      this.reporteCRS.mcampos.pagina = 2;

      this.reporteCRS.mcampos.cventanillaext = this.mcampos.cventanillaext;

      //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
      this.reporteCRS.mcampos.rutas = this.inicializarRutas();

      //Variable para que firme el jefe de agencia
      this.reporteCRS.mcampos.jefeAgencia = true;

      //Se desabilitar firma del asesor
      this.reporteCRS.mcampos.asesor = 'false';

      this.reporteCRS.ejecutarFirma();
    } else {
      this.mostrarMensajeError("PERSONA NO POSEE DEFINITO EL TIPO DE PERSONA")
    }
  }

  descargarNuevoReporteTablaPagos(): void {

    this.tablapagos.mcampos.idrelacionado = String(this.mcampos.coperacion);
    this.tablapagos.mcampos.csolicitud = String(this.tplaoperacion.csolicitud);

    this.tablapagos.mcampos.nombreReporteJasper = '6/tablaamortizacion.jasper';
    this.tablapagos.mcampos.nombreArchivo = 'TABLA_PAGOS_' + this.mcampos.coperacion;

    //Enceramos los parametros
    this.tablapagos.mcampos.parametros = {};
    this.tablapagos.mcampos.parametros.coperacion = this.mcampos.coperacion;
    this.tablapagos.mcampos.parametros.sucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    this.tablapagos.mcampos.parametros.oficina = this.appService.dtoServicios.mradicacion.nagencia;
    this.tablapagos.mcampos.parametros.nproducto = this.nproducto;
    this.tablapagos.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    this.tablapagos.mcampos.parametros.cpersona = this.mfiltros.cpersona + '|long';
    this.tablapagos.mcampos.firmaoculta = true;

    //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
    this.tablapagos.mcampos.rutas = this.inicializarRutas();
    this.tablapagos.ejecutarFirma();
  }

  descargarNuevoReporteEspecie(): void {
    // Esta es la poliza debido a que en el reporte dice POLIZA, NO TIENE CAMBIOS
    this.especieFiscal.mcampos.idrelacionado = String(this.mcampos.coperacion);
    this.especieFiscal.mcampos.csolicitud = String(this.tplaoperacion.csolicitud);

    this.especieFiscal.mcampos.nombreReporteJasper = '6/certificado_dep.jasper';
    this.especieFiscal.mcampos.nombreArchivo = 'CERTIFICADO_' + this.mcampos.coperacion;

    //Enceramos los parametros
    this.especieFiscal.mcampos.parametros = {};
    this.especieFiscal.mcampos.parametros.coperacion = this.mcampos.coperacion;

    //Parametro para no ejecutar firma de documento
    this.especieFiscal.mcampos.firma = 'false';

    //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
    this.especieFiscal.mcampos.rutas = this.inicializarRutas();

    this.especieFiscal.ejecutarFirma();
  }

  descargarNuevoReporteCertificado(event: any): void {
    // Esta es la poliza debido a que en el reporte dice POLIZA, NO TIENE CAMBIOS
    this.certdeposito.mcampos.idrelacionado = String(this.mcampos.coperacion);
    this.certdeposito.mcampos.csolicitud = String(this.tplaoperacion.csolicitud);

    this.certdeposito.jasperDocs.nombreReporteJasper = '6/certificadoDepositoPlazoFijoEspecie.jasper';
    this.certdeposito.jasperDocs.nombreArchivo = 'CERTIFICADO_DEPOSITO_PLAZO_FIJO_ESPECIE' + this.mcampos.coperacion;

    //Enceramos los parametros
    this.certdeposito.jasperDocs.parametros.coperacion = this.mcampos.coperacion;

    //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
    this.certdeposito.mcampos.rutas = this.inicializarRutas();

    if (event === true) {
      if (this.especieControl) {
        this.certdeposito.jasperDocs.parametros.coperacion
        this.certdeposito.jasperDocs.parametros.csucursalespecie = this.especieControl.csucursal;
        this.certdeposito.jasperDocs.parametros.cagenciaespecie = this.especieControl.cagencia;
        this.certdeposito.jasperDocs.parametros.ctipoespecie = this.especieControl.ctipoespecie;
        this.certdeposito.jasperDocs.parametros.coperacionespecie = this.especieControl.coperacionespecie;
        this.certdeposito.jasperDocs.parametros.numespecie = this.especieControl.numespecie;
        this.certdeposito.jasperDocs.generaReporteCore();
      } else {
        this.certdeposito.jasperDocs.generaReporteCoreEspecie(this.appService.dtoServicios.mradicacion.csucursal, this.appService.dtoServicios.mradicacion.cagencia, 'DPFCERT', this.mcampos.coperacion);
      }
    }

  }

  validarLicitudFondos(event: any) {
  }

  descargarNuevoReporteLicitudFondos(): void {
    let posicionY = 0;
    let posicionX = 400;
    let posicionPagina = 0;
    this.licitudComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);
    this.licitudComponente.mcampos.csolicitud = String(this.tplaoperacion.csolicitud);

    let fapertura = this.tplaoperacion.fapertura;
    if (fapertura < this.fechaReporteLicitudActualizado) {
      this.licitudComponente.mcampos.nombreReporteJasper = '6/licitudFondosDPF.jasper';
      posicionY = 125;
      posicionPagina = 1;
    } else if (fapertura < this.fechaReporteLicitudActualizado_v2) {
      this.licitudComponente.mcampos.nombreReporteJasper = '6/licitudFondosDPF_v2.jasper';
      posicionY = 400;
      posicionPagina = 2;
    } else {
      this.licitudComponente.mcampos.nombreReporteJasper = '6/licitudFondosDPF_v3.jasper';
      posicionX = 390;
      posicionY = 115;
      posicionPagina = 1;
    }

    this.licitudComponente.mcampos.nombreArchivo = 'LICITUD_FONDOS_DPF_' + this.mcampos.coperacion;

    //Enceramos los parametros
    this.licitudComponente.mcampos.parametros = {};
    this.licitudComponente.mcampos.parametros.coperacion = this.mcampos.coperacion;
    this.licitudComponente.mcampos.parametros.cpersona = this.mfiltros.cpersona + '|long';
    this.licitudComponente.mcampos.parametros.nproducto = this.nproducto;
    this.licitudComponente.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    this.licitudComponente.mcampos.parametros.secdocumento = this.secuenciaDocumentoLicitud ?? 0;

    //Puntos para la firma del documento
    this.licitudComponente.mcampos.posx = posicionX;
    this.licitudComponente.mcampos.posy = posicionY;
    this.licitudComponente.mcampos.pagina = posicionPagina;

    //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
    this.licitudComponente.mcampos.rutas = this.inicializarRutas();

    if (!this.licitudComponente.grabadolicitudFondos)
      this.licitudComponente.grabadolicitudFondos = this.grabadolicitudFondos;

    // Agregar parametros
    let observacion = "";
    if (this.tplaoperacion.coperacionrenovacion != null) {
      this.tplaoperacion.origenfondos = "RENOVACION DE POLIZA " + this.tplaoperacion.coperacionrenovacion;
      observacion = "OPERACION RENOVADA, OPERACION ANTERIOR: " + this.tplaoperacion.coperacionrenovacion + ", NUMERO REVOVACION: " + this.tplaoperacion.numerorenovacion + ", ESTADO: " + this.tplaoperacion.n_estatus;
    } else {
      //observacion = "OPERACION ANTERIORMENTE NO CONTABA CON EL REGISTRO DE LICITUD DE FONDOS ";
      //this.licitudComponente.grabadolicitudFondos = true;
    }

    this.licitudComponente.generaReporteCoreLicitud(this.mfiltros.cpersona, this.lovOperacion.mcampos.coperacionplazo, this.tplaoperacion.monto.toString(), "0", 3, this.tplaoperacion.origenfondos, "DEPOSITOS A PLAZO FIJO", observacion);
  }

  descargarNuevoReporteBoletos(event: any): void {
    this.boletosComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);
    this.boletosComponente.mcampos.csolicitud = String(this.tplaoperacion.csolicitud);

    this.boletosComponente.jasperDocs.nombreReporteJasper = '5/documentocupon.jasper';
    this.boletosComponente.jasperDocs.nombreArchivo = 'CUPON SORTEO' + this.mcampos.coperacion;
    // Agregar parametros
    this.boletosComponente.jasperDocs.parametros.coperacionexterno = this.mcampos.coperacion;
    this.boletosComponente.jasperDocs.parametros.cmoduloorigen = this.mod;

    //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
    this.boletosComponente.mcampos.rutas = this.inicializarRutas();

    if (event === true) {
      this.boletosComponente.jasperDocs.generaReporteCore();
    }

  }

  descargarNuevoOrdenPago(event: any): void {

    this.ordenPagoComponente.mcampos.idrelacionado = String(this.mcampos.coperacion);
    this.ordenPagoComponente.mcampos.csolicitud = String(this.tplaoperacion.csolicitud);

    //this.ordenPagoCompoenente.rqMantenimiento.coperacion = this.mcampos.coperacion
    this.ordenPagoComponente.jasperDocs.nombreReporteJasper = '6/orden_pago.jasper';
    this.ordenPagoComponente.jasperDocs.nombreArchivo = 'ORDER_PAGO' + this.mcampos.coperacion;

    // Agregar parametros
    this.ordenPagoComponente.jasperDocs.parametros.coperacion = this.mcampos.coperacion;

    //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
    this.ordenPagoComponente.mcampos.rutas = this.inicializarRutas();


    if (event === true) {
      this.ordenPagoComponente.jasperDocs.generaReporteCore(6, 600);
    }
  }

  inicializarRutas() {
    return {
      anio: String(this.anioactual),
      mes: String(this.mesactual),
      dia: String(this.diaactual),
      sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
      identificacion: String(this.mcampos.identificacion),
      solicitud: String(this.tplaoperacion.csolicitud),
      coperacion: String(this.mcampos.coperacion)
    };
  }

}
