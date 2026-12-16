import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { DocsTramitesComponent, ParametrosConfig } from '@cima/modulos/documentos/util/docstramites/componentes/docsTramites.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTramitesModule } from '@cima/modulos/documentos/util/docstramites/docsTramites.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-impresion_documentos',
  templateUrl: '_impresiondocumentos.html',
  standalone: true,
  imports: [SharedModule, DocsTramitesModule, JasperModule],
})
export class ImpresionDocumentosComponent extends BaseComponent implements OnInit {

  @ViewChild('tratdatos', { static: false })
  public tratdatos: JasperComponent;

  @Input()
  solicitud: BaseComponent;

  //Para manejar los nuevos reportes
  @ViewChild('aperturaAComponent', { static: false })
  public aperturaAComponent: DocsTramitesComponent;

  @ViewChild('documentCRSComponent', { static: false })
  public documentCRSComponent: DocsTramitesComponent;

  @ViewChild('documentTraDatComponent', { static: false })
  public documentTraDatComponent: DocsTramitesComponent;

  @ViewChild('documentContratoComponent', { static: false })
  public documentContratoComponent: DocsTramitesComponent;

  @ViewChild('documentSoliAdmiComponent', { static: false })
  public documentSoliAdmiComponent: DocsTramitesComponent;

  ctarea: number = 2;
  ctareaCDP: number = 0;

  public coperacion: any;

  public enlaceCms = '';
  public enlaceBancaVirtual = '';
  public tipopersona = 'N';
  public nombreUsuarioEjecutivoSeleccionado: string = '';

  public esPersonaNatural = false;
  public tieneCertificado = false;
  public mostrarContrato: boolean = false;
  public mostrarSolicitudConsejoAdmi = false;
  public mostrarDialogoReporte = false;
  public mostrarDocumentoCRS = false;

  public cdocumentotareaApertura: number = 1;
  public cdocumentotareaCRS: number = 2;
  public cdocumentotareaContrato: number = 4;
  public cdocumentotareaSolAdm: number = 12;
  public cdocumentotareaCDP: number = 14;


  public tvisProductoDocumento: any[] = [];
  public ltratamientoDatos: any[] = [];
  public ltratamientoDatosFiltrado: any[] = [];

  fversionreportes: Date = new Date();
  fversionreportesV2: Date = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'IMPRESION DOCUMENTOS', false, true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    this.consultarCatalogosInit();
  }

  initAperturaNatural(): ParametrosConfig {
    return {
      metododescargar: 'descargarAperturaAprobacion',
      label: 'Apertura de Cuentas Persona',
      cdocumentotarea: this.cdocumentotareaApertura,
      tareaid: this.solicitud.mcampos.idtarea,
      ctarea: this.ctarea,
      validacionAdional: this.solicitud.registro.firmadigital
    };
  }

  initAperturaJuridica(): ParametrosConfig {
    return {
      metododescargarJasper: 'descargarAperturaAprobacion',
      label: 'Apertura de Cuentas Persona',
      firma: false,
      cdocumentotarea: this.cdocumentotareaApertura,
      tareaid: this.solicitud.mcampos.idtarea,
      ctarea: this.ctarea,
      validacionAdional: this.solicitud.registro.firmadigital
    };
  }

  initParametrosCRSNatural(): ParametrosConfig {
    return {
      metododescargar: 'descargarNuevoReporteCRS',
      cdocumentotarea: this.cdocumentotareaCRS,
      tareaid: this.solicitud.mcampos.idtarea,
      ctarea: this.ctarea,
      label: 'Documento CRS',
      validacionAdional: this.solicitud.registro.firmadigital
    };
  }

  initParametrosCRSJuridica(): ParametrosConfig {
    return {
      metododescargarJasper: 'descargarNuevoReporteCRS',
      firma: false,
      cdocumentotarea: this.cdocumentotareaCRS,
      tareaid: this.solicitud.mcampos.idtarea,
      ctarea: this.ctarea,
      label: 'Documento CRS',
      validacionAdional: this.solicitud.registro.firmadigital
    };
  }

  initParametrosTratamientoDeDatosNatural(): ParametrosConfig {
    return {
      metododescargar: 'descargarNuwevoReporteTratamientoDeDatos',
      cdocumentotarea: this.cdocumentotareaCDP,
      cpersona: this.solicitud.registro.cpersona,
      ctarea: this.ctareaCDP,
      label: 'Tratamiento De Datos',
      validacionAdional: this.solicitud.registro.firmadigital
    };
  }

  initParametrosTratamientoDeDatosJuridica(): ParametrosConfig {
    return {
      metododescargar: 'descargarNuwevoReporteTratamientoDeDatos',
      firma: false,
      cdocumentotarea: this.cdocumentotareaCDP,
      cpersona: this.solicitud.registro.cpersona,
      ctarea: this.ctareaCDP,
      label: 'Tratamiento De Datos',
      validacionAdional: this.solicitud.registro.firmadigital
    };
  }

  initParametrosContratoNatural(): ParametrosConfig {
    return {
      metododescargar: 'procesoDescargarGenericaContratos',
      cdocumentotarea: this.cdocumentotareaContrato,
      tareaid: this.solicitud.mcampos.idtarea,
      ctarea: this.ctarea,
      label: 'Contrato',
      validacionAdional: this.solicitud.registro.firmadigital
    };
  }


  initParametrosContratoJuridica(): ParametrosConfig {
    return {
      metododescargarJasper: 'procesoDescargarGenericaContratos',
      firma: false,
      cdocumentotarea: this.cdocumentotareaContrato,
      tareaid: this.solicitud.mcampos.idtarea,
      ctarea: this.ctarea,
      label: 'Contrato',
      validacionAdional: this.solicitud.registro.firmadigital
    };
  }


  initParametrosCertificadoAporNatural(): ParametrosConfig {
    return {
      metododescargar: 'descargarNuevoReporteCertificadoAportacion',
      cdocumentotarea: this.cdocumentotareaSolAdm,
      tareaid: this.solicitud.mcampos.idtarea,
      ctarea: this.ctarea,
      label: 'Solicitud Consejo Administración',
      validacionAdional: this.solicitud.registro.firmadigital
    };
  }

  initParametrosCertificadoAporJuridica(): ParametrosConfig {
    return {
      metododescargarJasper: 'descargarNuevoReporteCertificadoAportacion',
      firma: false,
      cdocumentotarea: this.cdocumentotareaSolAdm,
      tareaid: this.solicitud.mcampos.idtarea,
      ctarea: this.ctarea,
      label: 'Solicitud Consejo Administración',
      validacionAdional: this.solicitud.registro.firmadigital
    };
  }


  descargarNuevoReporteCertificadoAportacion(event: any): void {
    this.documentSoliAdmiComponent.mcampos.idrelacionado = String(this.solicitud.registro.pk);
    //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
    this.documentSoliAdmiComponent.mcampos.rutas = this.inicializarRutas();

    if (this.esPersonaNatural) {
      this.documentSoliAdmiComponent.mcampos.nombreReporteJasper = '5/solicitudconsejoadministracion.jasper';
      this.documentSoliAdmiComponent.mcampos.nombreArchivo = 'SOLICITUD_CONSEJO_ADMINISTRACION';

      this.documentSoliAdmiComponent.mcampos.parametros = {};
      this.documentSoliAdmiComponent.mcampos.parametros.csolicitud = this.solicitud.registro.pk + "|long";
      this.documentSoliAdmiComponent.mcampos.parametros.cpersona = this.solicitud.registro.cpersona + '|long';
      this.documentSoliAdmiComponent.mcampos.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
      this.documentSoliAdmiComponent.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
      this.documentSoliAdmiComponent.mcampos.parametros.nproducto = this.solicitud.registro.mdatos.nvisproducto;

      //Parametro para no ejecutar firma de documento
      this.documentSoliAdmiComponent.mcampos.firma = 'false';
      this.documentSoliAdmiComponent.ejecutarFirma();
    }
    else {
      this.documentSoliAdmiComponent.jasperDocs.nombreReporteJasper = '5/solicitudconsejojuridico.jasper';
      this.documentSoliAdmiComponent.jasperDocs.nombreArchivo = 'SOLICITUD_CONSEJO_ADMINISTRACION_JURIDICO';
      this.documentSoliAdmiComponent.jasperDocs.parametros.csolicitud = this.solicitud.registro.pk + "|long";
      this.documentSoliAdmiComponent.jasperDocs.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
      this.documentSoliAdmiComponent.jasperDocs.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
      this.documentSoliAdmiComponent.jasperDocs.parametros.nproducto = this.solicitud.registro.mdatos.nvisproducto;

      if (event === true) {
        this.documentSoliAdmiComponent.jasperDocs.generaReporteCore();
      }
    }
  }


  descargarAperturaAprobacion(event: any) {
    let faperturasolicitud = this.integerToDate(this.solicitud.registro.fingreso);
    this.aperturaAComponent.mcampos.idrelacionado = String(this.solicitud.registro.pk);

    //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
    this.aperturaAComponent.mcampos.rutas = this.inicializarRutas();

    if (this.tipopersona == 'N') {

      if (this.vefiricarfechaV2(faperturasolicitud)) {
        this.aperturaAComponent.mcampos.nombreReporteJasper = '5/solicitudaperturacuenta_v2.jasper';
        this.aperturaAComponent.mcampos.firmaoculta = true;
      } else if (this.vefiricarfecha(faperturasolicitud)) {
        this.aperturaAComponent.mcampos.nombreReporteJasper = '5/solicitudaperturacuenta.jasper';
        this.aperturaAComponent.mcampos.firmaoculta = true;
      } else {
        this.aperturaAComponent.mcampos.nombreReporteJasper = '5/solicitudaperturacuentahanex2.jasper';
      }

      this.aperturaAComponent.mcampos.nombreArchivo = 'APERTURA_CUENTAS';
      this.aperturaAComponent.mcampos.posx = 400;
      this.aperturaAComponent.mcampos.posy = 580;
      this.aperturaAComponent.mcampos.pagina = 3;

      if (!(this.mod == 5 && this.tran == 402 && this.solicitud?.registro?.firmadigital)) {
        //Reporte posee un GESTOR OPERATIVO
        this.aperturaAComponent.mcampos.gestorOperativo = true;
        this.aperturaAComponent.mcampos.posxg = 50;
        this.aperturaAComponent.mcampos.posyg = 580;
        this.aperturaAComponent.mcampos.paginag = 3;
      }


      this.aperturaAComponent.mcampos.cventanillaext = this.solicitud.registro.cventanillaextension;

      //Enceramos los parametros
      this.aperturaAComponent.mcampos.parametros = {};
      this.aperturaAComponent.mcampos.parametros.csolicitud = this.solicitud.registro.pk + '|long';
      this.aperturaAComponent.mcampos.parametros.coperacion = this.coperacion;
      this.aperturaAComponent.mcampos.parametros.cpersona = this.solicitud.registro.cpersona + '|long';
      this.aperturaAComponent.mcampos.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
      this.aperturaAComponent.mcampos.parametros.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
      this.aperturaAComponent.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
      this.aperturaAComponent.mcampos.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
      this.aperturaAComponent.mcampos.parametros.nproducto = this.solicitud.registro.mdatos.nvisproducto;
      this.aperturaAComponent.mcampos.parametros.firmaGestorCondicional = !this.solicitud.registro.firmadigital;

      this.aperturaAComponent.ejecutarFirma();
    } else {

      if (this.vefiricarfechaV2(faperturasolicitud)) {
        this.aperturaAComponent.jasperDocs.nombreReporteJasper = '5/solicitudaperturacuentajuridica_v2.jasper';
      } else if (this.vefiricarfecha(faperturasolicitud)) {
        this.aperturaAComponent.jasperDocs.nombreReporteJasper = '5/solicitudaperturacuentajuridica.jasper';
      } else {
        this.aperturaAComponent.jasperDocs.nombreReporteJasper = '5/solicitudaperturactahpjurianx3.jasper';
      }
      this.aperturaAComponent.jasperDocs.nombreArchivo = 'APERTURA_CUENTAS';

      //Enceramos los parametros
      this.aperturaAComponent.jasperDocs.parametros.csolicitud = this.solicitud.registro.pk + '|long';
      this.aperturaAComponent.jasperDocs.parametros.coperacion = this.coperacion;
      this.aperturaAComponent.jasperDocs.parametros.cpersona = this.solicitud.registro.cpersona + '|long';
      this.aperturaAComponent.jasperDocs.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
      this.aperturaAComponent.jasperDocs.parametros.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
      this.aperturaAComponent.jasperDocs.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
      this.aperturaAComponent.jasperDocs.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
      this.aperturaAComponent.jasperDocs.parametros.nproducto = this.solicitud.registro.mdatos.nvisproducto;

      if (event === true) {
        this.aperturaAComponent.jasperDocs.generaReporteCore();
      }
    }
  }

  descargarNuevoReporteCRS(event: any): void {
    this.documentCRSComponent.mcampos.idrelacionado = String(this.solicitud.registro.pk);

    //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
    this.documentCRSComponent.mcampos.rutas = this.inicializarRutas();

    if (this.esPersonaNatural) {
      this.documentCRSComponent.mcampos.nombreReporteJasper = '3/residenciafiscalPersonasNaturalesSoli.jasper';
      this.documentCRSComponent.mcampos.nombreArchivo = 'RESIDENCIA_FISCAL_NATURALES_' + this.solicitud.registro.cpersona;
      this.documentCRSComponent.mcampos.posx = 400;
      this.documentCRSComponent.mcampos.posy = 150;
      this.documentCRSComponent.mcampos.pagina = 2;

      this.documentCRSComponent.mcampos.cventanillaext = this.solicitud.registro.cventanillaextension;

      //Enceramos los parametros
      this.documentCRSComponent.mcampos.parametros = {};
      this.documentCRSComponent.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
      this.documentCRSComponent.mcampos.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
      this.documentCRSComponent.mcampos.parametros.cpersona = this.solicitud.registro.cpersona + '|long';
      this.documentCRSComponent.mcampos.parametros.nproducto = this.solicitud.registro.mdatos.nvisproducto;
      this.documentCRSComponent.mcampos.parametros.firmaJuridica = true;
      this.documentCRSComponent.mcampos.parametros.csolicitud = this.solicitud.registro.pk; // parametro de csolicitud

      //Variable para que firme el jefe de agencia
      this.documentCRSComponent.mcampos.jefeAgencia = true;

      //Se desabilitar firma del asesor
      this.documentCRSComponent.mcampos.asesor = 'false';
      this.documentCRSComponent.ejecutarFirma();

    } else {
      this.documentCRSComponent.jasperDocs.nombreReporteJasper = '3/residenciafiscalSociedades.jasper';
      this.documentCRSComponent.jasperDocs.nombreArchivo = 'RESIDENCIA_FISCAL_SOCIEDADES_' + this.solicitud.registro.cpersona;

      this.documentCRSComponent.jasperDocs.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
      this.documentCRSComponent.jasperDocs.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
      this.documentCRSComponent.jasperDocs.parametros.cpersona = this.solicitud.registro.cpersona + '|long';
      //this.documentCRSComponent.jasperDocs.parametros.nproducto = this.solicitud.registro.mdatos.nvisproducto;

      if (event === true) {
        this.documentCRSComponent.jasperDocs.generaReporteCore();
      }
    }
  }

  descargarNuwevoReporteTratamientoDeDatos(event: any) {
    this.documentTraDatComponent.mcampos.idrelacionado = String(this.solicitud.registro.pk);

    //Se debe enviar vampos para armar la ruta dinamica para guardar en el AWS
    this.documentTraDatComponent.mcampos.rutas = this.inicializarRutas();

    if (this.esPersonaNatural) {
      this.documentTraDatComponent.mcampos.nombreReporteJasper = '3/consentimiento_proteccion_datospersonales.jasper';
      this.documentTraDatComponent.mcampos.nombreArchivo = 'CONSENTIMIENTO_PROTECCION_DATOS_PERSONALES_' + this.solicitud.registro.cpersona;

      //Enceramos los parametros
      this.documentTraDatComponent.mcampos.parametros = {};
      this.documentTraDatComponent.mcampos.parametros.cpersona = this.solicitud.registro.cpersona + '|long';
      this.documentTraDatComponent.mcampos.parametros.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
      this.documentTraDatComponent.mcampos.parametros.nproducto = this.solicitud.registro.mdatos.nvisproducto;
      this.documentTraDatComponent.mcampos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

      this.documentTraDatComponent.mcampos.posx = 450;
      this.documentTraDatComponent.mcampos.posy = 120;
      this.documentTraDatComponent.mcampos.pagina = 1;

      //Parametro para no ejecutar firma de documento
      this.documentTraDatComponent.mcampos.firma = 'false';
      //Para presemtar la firma en docuemtnos compartidos por naturales y juridicos
      this.documentTraDatComponent.mcampos.parametros.firmaJuridica = true;

      this.documentTraDatComponent.ejecutarFirma();
    } else {
      this.documentTraDatComponent.jasperDocs.nombreReporteJasper = '3/consentimiento_proteccion_datospersonales.jasper';
      this.documentTraDatComponent.jasperDocs.nombreArchivo = 'CONSENTIMIENTO_PROTECCION_DATOS_PERSONALES_' + this.solicitud.registro.cpersona;

      //Enceramos los parametros
      this.documentTraDatComponent.jasperDocs.parametros.cpersona = this.solicitud.registro.cpersona + '|long';
      this.documentTraDatComponent.jasperDocs.parametros.ccompania = this.appService.dtoServicios.mradicacion.ccompania;

      if (event === true) {
        this.documentTraDatComponent.jasperDocs.generaReporteCore();
      }
    }
  }


  descargarNuevoGenericaContratos(nombreReporteJasper: string, nombreArchivo: string, x: number, y: number, pagina: number, event: any, esManual: boolean = false): void {
    this.documentContratoComponent.mcampos.idrelacionado = String(this.solicitud.registro.pk);
    this.documentContratoComponent.mcampos.rutas = this.inicializarRutas();

    if (esManual) {
      this.configurarReporteManual(nombreReporteJasper, nombreArchivo);

      if (event === true) {
        this.documentContratoComponent.jasperDocs.generaReporteCore();
      }
      return;
    }
    this.configurarReporteFirma(nombreReporteJasper, nombreArchivo, x, y, pagina);
    this.documentContratoComponent.ejecutarFirma();
  }

  private obtenerParametrosReporte(incluirNproducto: boolean = true): any {
    const radicacion = this.appService.dtoServicios.mradicacion;
    const parametros: any = {
      csolicitud: this.solicitud.registro.pk + '|long',
      cpersona: this.solicitud.registro.cpersona + '|long',
      coperacion: this.coperacion,
      cagencia: radicacion.cagencia,
      nagencia: radicacion.nagencia,
      csucursal: radicacion.csucursal,
      cusuario: radicacion.cusuario
    };

    if (incluirNproducto) {
      parametros.nproducto = this.solicitud.registro.mdatos.nvisproducto;
    }

    return parametros;
  }

  private configurarReporteManual(nombreReporteJasper: string, nombreArchivo: string): void {
    this.documentContratoComponent.jasperDocs.nombreReporteJasper = nombreReporteJasper;
    this.documentContratoComponent.jasperDocs.nombreArchivo = nombreArchivo;
    this.documentContratoComponent.jasperDocs.parametros = this.obtenerParametrosReporte(false);
  }

  private configurarReporteFirma(nombreReporteJasper: string, nombreArchivo: string, x: number, y: number, pagina: number): void {
    const mcampos = this.documentContratoComponent.mcampos;
    mcampos.nombreReporteJasper = nombreReporteJasper;
    mcampos.nombreArchivo = nombreArchivo;
    mcampos.parametros = this.obtenerParametrosReporte(true);
    mcampos.posx = x;
    mcampos.posy = y;
    mcampos.pagina = pagina;
    mcampos.cventanillaext = this.solicitud.registro.cventanillaextension;
    mcampos.parametros.firmaJuridica = true;
    this.aplicarReglasEspecialesReporte(nombreReporteJasper, x, y, pagina);
  }


  private aplicarReglasEspecialesReporte(nombreReporteJasper: string, x: number, y: number, pagina: number): void {
    const mcampos = this.documentContratoComponent.mcampos;

    if (nombreReporteJasper === '5/contratoahorrocooperativo.jasper' || nombreReporteJasper === '5/contratoahorrocorporativo.jasper') {
      mcampos.firma = 'false';
    }

    if (nombreReporteJasper === '5/contrato_apertura_cta_ah_clien.jasper' || nombreReporteJasper === '5/contrato_apertura_cta_ah_soc.jasper') {
      this.configurarGestorOperativo(x, 125, pagina);
    }

    if (nombreReporteJasper === '5/contrato_apertura_cta_basica.jasper') {
      this.configurarGestorOperativo(235, 170, pagina);
    }

    if (nombreReporteJasper === '5/ahorroprogramadovista.jasper') {
      this.configurarGestorOperativo(x, y, pagina);
      mcampos.asesor = 'false';
    }
  }

  private configurarGestorOperativo(x: number, y: number, pagina: number): void {
    const mcampos = this.documentContratoComponent.mcampos;
    mcampos.gestorOperativo = true;
    mcampos.posxg = x;
    mcampos.posyg = y;
    mcampos.paginag = pagina;
  }

  procesoDescargarGenericaContratos(event: any): void {
    const usaSolicitud = this.tieneCertificado || this.mostrarSolicitudConsejoAdmi;
    const ctipo = this.esPersonaNatural ? (usaSolicitud ? 'NS' : 'N') : (usaSolicitud ? 'JS' : 'J');
    const reporte = this.tvisProductoDocumento.find(reg => reg.pk.ctipo === ctipo);

    if (!reporte) {
      this.mostrarMensajeError('PARAMETRIZACIÓN FALTANTE DEL REPORTE DE TVISPRODUCTODOCUMENTO');
      return;
    }
    this.descargarNuevoGenericaContratos(reporte.creporte, reporte.nombrereporte, reporte.posx, reporte.poxy, reporte.pagina, event, !this.esPersonaNatural);
  }

  mostrarDialogoReportes() {
    this.crearDtoConsultaTratamientoDatos();
    super.consultar();
    this.mostrarDialogoReporte = true;
  }

  cerrarDialogoReportes() {
    this.mostrarDialogoReporte = false;
  }

  /**
   * DTO PARA CONSULTA EN LA TABLA TPERTRATAMIENTODATOS
   */
  crearDtoConsultaTratamientoDatos() {
    this.fijarFiltrosConsultaTratamientoDatos();
    const consulta = super.crearConsulta('TperTratamientoDatos', 'Y', 't.pk.cpersona', null, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nombre', 'i.pk.cpersona = t.pk.cpersona');
    this.addConsultaPorAlias('TRATAMIENTODATOS', consulta);
  }

  /**
  * FILTRO PARA BUSCAR VARIOS CPERSONA EN LA TABLA TPERTRATAMIENTODATOS
  */
  public fijarFiltrosConsultaTratamientoDatos() {
    const cpersonasArray = this.ltratamientoDatos.map(registro => registro.cpersona);
    const cpersonasString = cpersonasArray.join(", ");
    this.mfiltrosesp.pk_cpersona = `IN (${cpersonasString})`;
  }




  public postQuery(resp: any) {
    //UNICAMENTE INGRESA CUANDO SE HABRE EL DIALOGO DEL REPORTE DE TRATAMIENTO DATOS
    if (resp.cod === 'OK' && !this.estaVacio(resp.TRATAMIENTODATOS) && resp.TRATAMIENTODATOS != null) {
      this.filtrarTratamientoDatos(resp.TRATAMIENTODATOS);
      return;
    }
    if (!resp.TRATAMIENTODATOS) {
      this.consultarCatalogos();

      if (resp.cod === 'OK' && this.solicitud.registro !== undefined && this.solicitud.registro.cpersona !== undefined) {
        this.enlaceCms = (!this.estaVacio(resp.ENLACEPAGINACMS)) ? resp.ENLACEPAGINACMS.texto : '';
        this.enlaceBancaVirtual = (!this.estaVacio(resp.ENLACEBANCAVIRTUAL)) ? resp.ENLACEBANCAVIRTUAL.texto : '';

        this.mcampos.cpersona = this.solicitud.registro.cpersona;
        this.mcampos.nombre = this.solicitud.registro.mdatos.npersona;
        this.nombreUsuarioEjecutivoSeleccionado = this.solicitud.registro.mdatos.nejecutivo;

        if (!this.estaVacio(resp.TVISSOLICITUD.mdatos.tipodepersona)) {
          this.tipopersona = resp.TVISSOLICITUD.mdatos.tipodepersona; // N => natural | J => juridica
          this.esPersonaNatural = (this.tipopersona == 'N') ? true : false;
        }

        if (!this.estaVacio(resp.FIRMANTES)) {
          this.ltratamientoDatos = resp.FIRMANTES;
        }

        let faperturasolicitud = this.integerToDate(this.solicitud.registro.fingreso);
        this.mostrarDocumentoCRS = this.vefiricarfecha(faperturasolicitud);
      }
    }
  }

  public fijarFiltrosConsulta(csolicitud: any) {
    this.mfiltros.pk = csolicitud;
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    let mfiltrosesp = {
      pk_cmodulo: `in (select i.cmodulo from TvisSolicitud i where i.pk = ${this.mfiltros.pk})`,
      pk_cproducto: `in (select i.cproducto from TvisSolicitud i where i.pk = ${this.mfiltros.pk})`,
      pk_ctipoproducto: `in (select i.ctipoproducto from TvisSolicitud i where i.pk = ${this.mfiltros.pk})`
    };

    const consultaSucursal = super.crearConsulta('TvisProductoDocumento', "Y", "t.pk", {}, mfiltrosesp);
    consultaSucursal.cantidad = 100;
    this.addConsultaCatalogos("TVISPRODUCTODOCUMENTO", consultaSucursal, null, null, null);

    this.ejecutarConsultaCatalogos();
  }


  consultarCatalogosInit(): any {
    this.encerarConsultaCatalogos();
    const mfiltroFecha = {};
    mfiltroFecha['pk.codigo'] = 'FECHA_REPORTES_APER_CUENTA';
    const consultaParamFecha = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltroFecha, null);
    this.addConsultaCatalogos('FECHAREPORTES', consultaParamFecha, null, null);
    this.ejecutarConsultaCatalogos();
  }




  public postQueryCatalogos(resp) {
    if (resp.cod !== 'OK') return;

    if (resp.FECHAREPORTES) {
      const fechas = resp.FECHAREPORTES?.texto ? String(resp.FECHAREPORTES.texto).split(',') : [];
      this.fversionreportes = fechas[0] ? new Date(fechas[0].trim()) : new Date();
      this.fversionreportesV2 = fechas[1] ? new Date(fechas[1].trim()) : null;
    }
    if (!this.estaVacio(resp.TVISPRODUCTODOCUMENTO) && resp.TVISPRODUCTODOCUMENTO != null) {
      this.mostrarContrato = true;
      this.tvisProductoDocumento = resp.TVISPRODUCTODOCUMENTO;
    }
  }

  inicializarRutas() {
    return {
      anio: String(this.anioactual),
      mes: String(this.mesactual),
      dia: String(this.diaactual),
      sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
      identificacion: String(this.solicitud.registro.mdatos.identificacion),
      solicitud: String(this.solicitud.registro.pk),
      coperacion: String(this.coperacion),
      cpersona: String(this.solicitud.registro.cpersona),
    };
  }

  /**
 * METODO PARA FILTRAR LOS FIRMANTES QUE REALIZARON
 * EL TRATAMIENTO DE DATOS EN EL MISMO PROCESO DE APERTURA CUENTAS
 * @param resp
 */
  public filtrarTratamientoDatos(resp: any) {
    const fechaHoy = new Date();
    this.ltratamientoDatosFiltrado = resp.filter(registro => {
      const itemDate = new Date(+registro.fingreso);
      return itemDate.getFullYear() === fechaHoy.getFullYear() &&
        itemDate.getMonth() === fechaHoy.getMonth() &&
        itemDate.getDate() === fechaHoy.getDate();
    });
  }


  descargarReporteTratamientoDeDatos(reg: any) {
    this.tratdatos.nombreReporteJasper = '3/consentimiento_proteccion_datospersonales.jasper';
    this.tratdatos.nombreArchivo = 'CONSENTIMIENTO_PROTECCION_DATOS_PERSONALES_' + reg.pk.cpersona;
    this.tratdatos.parametros.cpersona = reg.pk.cpersona + '|long';
    this.tratdatos.parametros.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.tratdatos.parametros.nproducto = this.solicitud.registro.mdatos.nvisproducto;
    this.tratdatos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;

    this.tratdatos.generaReporteCore();
  }


  vefiricarfecha(fechaapertura: Date): boolean {
    if (!fechaapertura || !this.fversionreportes) return false;
    const f1 = new Date(this.fversionreportes.getFullYear(), this.fversionreportes.getMonth(), this.fversionreportes.getDate());
    const f2 = new Date(fechaapertura.getFullYear(), fechaapertura.getMonth(), fechaapertura.getDate());
    return f2.getTime() > f1.getTime();
  }

  vefiricarfechaV2(fechaapertura: Date): boolean {
    if (!fechaapertura || !this.fversionreportesV2) return false;
    const f1 = new Date(this.fversionreportesV2.getFullYear(), this.fversionreportesV2.getMonth(), this.fversionreportesV2.getDate());
    const f2 = new Date(fechaapertura.getFullYear(), fechaapertura.getMonth(), fechaapertura.getDate());
    return f2.getTime() > f1.getTime();
  }

}
